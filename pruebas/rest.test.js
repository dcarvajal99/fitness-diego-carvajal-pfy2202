// Casos R (API REST de entrenamientos) y E (errores de red y HTTP): el cliente pedirJSON contra
// los mismos handlers de MSW que usa el navegador, levantados en Node (pruebas/servidor.js).
// Ver pruebas/matriz-de-casos.md.
import { http, HttpResponse } from 'msw';
import { peticionesEnCurso, suscribirActividad } from '../src/api/actividad.js';
import { ErrorApi, esperarServidor, pedirJSON } from '../src/api/cliente.js';
import { cambiarSimulacion } from '../src/herramientas/simulacion.js';
import { registrarPeticiones, servidor } from './servidor.js';

// Ejecuta la petición y devuelve el error que lanza (o falla si no lanza ninguno).
async function errorDe(promesa) {
    try {
        await promesa;
    } catch (error) {
        return error;
    }
    throw new Error('La petición no falló');
}

describe('API REST de entrenamientos', () => {
    test('R1 GET /api/entrenamientos lista los 10 entrenamientos con título, duración, categoría y nivel', async () => {
        const entrenamientos = await pedirJSON('entrenamientos');
        expect(entrenamientos).toHaveLength(10);
        expect(entrenamientos[0]).toEqual({ id: 'trote-suave', titulo: 'Trote suave continuo', duracion: 30, categoria: 'cardio', nivel: 'inicial' });
        const categorias = new Set(entrenamientos.map((entrenamiento) => entrenamiento.categoria));
        expect([...categorias].sort()).toEqual(['cardio', 'flexibilidad', 'fuerza', 'hiit']);
    });

    test('R2 GET /api/entrenamientos/:id entrega la ficha completa', async () => {
        const ficha = await pedirJSON('entrenamientos/tabata');
        expect(ficha).toMatchObject({ titulo: 'Tabata de 20 minutos', duracion: 20, categoria: 'hiit', entrenador: 'Ignacio Paredes' });
        expect(ficha.equipamiento).toEqual(['Colchoneta', 'Cronómetro']);
        expect(ficha.descripcion).toBeTruthy();
    });

    test('R3 las consultas esperan a que el servidor simulado esté listo', async () => {
        const peticiones = registrarPeticiones();
        let marcarListo;
        esperarServidor(new Promise((resolver) => (marcarListo = resolver)));
        const consulta = pedirJSON('entrenamientos');
        // Mientras el servidor no está listo, ninguna petición sale, por mucho que se espere.
        await Promise.resolve();
        expect(peticionesEnCurso()).toBe(0);
        expect(peticiones).toEqual([]);
        marcarListo();
        expect(await consulta).toHaveLength(10);
        expect(peticiones).toEqual(['GET /api/entrenamientos']);
    });

    test('R4 cada petición suma al indicador de actividad al empezar y resta al terminar', async () => {
        // Se anota el contador cada vez que avisa un cambio, sin depender de cuánto tarde la respuesta.
        const valores = [];
        const dejar = suscribirActividad(() => valores.push(peticionesEnCurso()));
        await pedirJSON('entrenamientos');
        dejar();
        expect(valores).toEqual([1, 0]);
    });
});

describe('Errores de las peticiones REST', () => {
    test('E1 un entrenamiento inexistente responde 404 con un mensaje', async () => {
        const error = await errorDe(pedirJSON('entrenamientos/maraton-lunar'));
        expect(error).toBeInstanceOf(ErrorApi);
        expect(error).toMatchObject({ tipo: 'no-encontrado', estado: 404, message: 'No existe el entrenamiento «maraton-lunar».' });
    });

    test('E2 con el servidor en error, la petición termina en un error 500', async () => {
        cambiarSimulacion('error');
        expect(await errorDe(pedirJSON('entrenamientos'))).toMatchObject({ tipo: 'servidor', estado: 500 });
    });

    test('E3 sin conexión, el error es de red (distinto de un error HTTP)', async () => {
        cambiarSimulacion('sin-conexion');
        expect(await errorDe(pedirJSON('entrenamientos'))).toMatchObject({ tipo: 'red', estado: null });
    });

    test('E4 si el servidor no responde, el cliente se rinde al tiempo máximo', async () => {
        cambiarSimulacion('sin-respuesta');
        expect(await errorDe(pedirJSON('entrenamientos', { tiempoMaximo: 50 }))).toMatchObject({ tipo: 'tiempo' });
        expect(peticionesEnCurso()).toBe(0);
    });

    test('E5 una respuesta que no es JSON es un error de respuesta', async () => {
        servidor.use(http.get('*/api/entrenamientos', () => new HttpResponse('<html>caído</html>', { headers: { 'Content-Type': 'text/html' } })));
        expect(await errorDe(pedirJSON('entrenamientos'))).toMatchObject({ tipo: 'respuesta' });
    });

    test('E6 un 400 es un rechazo de la petición, distinto de un error del servidor', async () => {
        servidor.use(http.get('*/api/entrenamientos', () => new HttpResponse(null, { status: 400 })));
        expect(await errorDe(pedirJSON('entrenamientos'))).toMatchObject({ tipo: 'respuesta', estado: 400 });
    });

    test('E7 cancelar desde afuera no se confunde con un error del servidor', async () => {
        const controlador = new AbortController();
        const promesa = pedirJSON('entrenamientos', { signal: controlador.signal });
        controlador.abort();
        const error = await errorDe(promesa);
        expect(error).not.toBeInstanceOf(ErrorApi);
        expect(error.name).toBe('AbortError');
    });

    test('E8 si el servidor simulado no arranca, la consulta falla como error de red', async () => {
        const fallido = Promise.reject(new Error('Sin Service Worker'));
        fallido.catch(() => {});
        esperarServidor(fallido);
        expect(await errorDe(pedirJSON('entrenamientos'))).toMatchObject({ tipo: 'red' });
    });

    test('E9 si el servidor simulado no termina de iniciar, la consulta se rinde con un aviso', async () => {
        esperarServidor(new Promise(() => {}));
        expect(await errorDe(pedirJSON('entrenamientos', { tiempoMaximo: 20 }))).toMatchObject({ tipo: 'tiempo', message: expect.stringMatching(/Recarga la página/) });
    });
});

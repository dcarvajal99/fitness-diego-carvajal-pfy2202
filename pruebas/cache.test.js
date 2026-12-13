// Casos O: optimización de las consultas REST (src/api/cache.js). Ver pruebas/matriz-de-casos.md.
// La cancelación espera un instante (setTimeout 0) por si la misma clave se vuelve a pedir: las
// pruebas usan temporizadores simulados y adelantan ese instante a mano, sin esperar al reloj.
import {
    VIGENCIA, leerUltimo, leerVigente, pedirCompartido, suscribir, vaciar, vencer,
} from '../src/api/cache.js';

// Una carga controlable desde la prueba: resolver(datos) entrega la respuesta.
function cargaManual() {
    const control = {};
    control.cargar = jest.fn((signal) => {
        control.signal = signal;
        return new Promise((resolver, rechazar) => {
            control.resolver = resolver;
            signal.addEventListener('abort', () => rechazar(new DOMException('Cancelada', 'AbortError')));
        });
    });
    return control;
}

// Cada prueba pide por medio de pedir(): al terminar se sueltan todas sus peticiones, para que
// una petición pendiente no se cuele en la prueba siguiente.
let pendientes = [];
function pedir(clave, cargar) {
    const pedido = pedirCompartido(clave, cargar);
    pedido.promesa.catch(() => {}); // Las canceladas a propósito no cuentan como error sin atender
    pendientes.push(pedido.soltar);
    return pedido;
}

const instante = () => jest.runAllTimersAsync();

beforeEach(() => {
    jest.useFakeTimers();
    vaciar();
});
afterEach(async () => {
    pendientes.forEach((soltar) => soltar());
    pendientes = [];
    await instante();
    jest.useRealTimers();
});

describe('Caché de consultas', () => {
    test('O1 una respuesta se usa sin volver a pedirla mientras está vigente', async () => {
        const carga = cargaManual();
        const { promesa } = pedir('entrenamientos', carga.cargar);
        carga.resolver(['tabata']);
        await promesa;
        const ahora = Date.now();
        expect(leerVigente('entrenamientos', VIGENCIA, ahora)).toEqual(['tabata']);
        expect(leerVigente('entrenamientos', VIGENCIA, ahora + VIGENCIA + 1)).toBeUndefined();
    });

    test('O2 dos componentes que piden lo mismo a la vez comparten una sola petición', async () => {
        const carga = cargaManual();
        const primero = pedir('entrenamientos/tabata', carga.cargar);
        const segundo = pedir('entrenamientos/tabata', carga.cargar);
        expect(carga.cargar).toHaveBeenCalledTimes(1);
        carga.resolver({ titulo: 'Tabata de 20 minutos' });
        expect(await primero.promesa).toEqual(await segundo.promesa);
    });

    test('O3 si todos dejan de necesitar la respuesta, la petición se cancela', async () => {
        const carga = cargaManual();
        const { promesa, soltar } = pedir('entrenamientos', carga.cargar);
        soltar();
        await instante();
        expect(carga.signal.aborted).toBe(true);
        await expect(promesa).rejects.toMatchObject({ name: 'AbortError' });
        // Una consulta nueva después de cancelar hace una petición nueva.
        const otra = cargaManual();
        pedir('entrenamientos', otra.cargar);
        expect(otra.cargar).toHaveBeenCalledTimes(1);
    });

    test('O4 si queda un interesado, la petición sigue', async () => {
        const carga = cargaManual();
        const primero = pedir('entrenamientos', carga.cargar);
        pedir('entrenamientos', carga.cargar);
        primero.soltar();
        await instante();
        expect(carga.signal.aborted).toBe(false);
    });

    test('O5 vencer obliga a consultar de nuevo, pero conserva el respaldo', async () => {
        const carga = cargaManual();
        const { promesa } = pedir('entrenamientos', carga.cargar);
        carga.resolver(['tabata']);
        await promesa;
        vencer('entrenamientos');
        expect(leerVigente('entrenamientos')).toBeUndefined();
        expect(leerUltimo('entrenamientos')).toEqual(['tabata']);
    });

    test('O6 la caché avisa a sus suscriptores al empezar una petición y al guardar la respuesta', async () => {
        const avisos = jest.fn();
        const dejar = suscribir(avisos);
        const carga = cargaManual();
        const { promesa } = pedir('entrenamientos', carga.cargar);
        expect(avisos).toHaveBeenCalledTimes(1);
        carga.resolver([]);
        await promesa;
        expect(avisos).toHaveBeenCalledTimes(2);
        dejar();
    });

    test('O7 soltar y volver a pedir enseguida reutiliza la petición (modo estricto de React)', async () => {
        const carga = cargaManual();
        pedir('entrenamientos', carga.cargar).soltar(); // React monta y desmonta...
        pedir('entrenamientos', carga.cargar); // ...y vuelve a montar en el mismo instante
        await instante();
        expect(carga.cargar).toHaveBeenCalledTimes(1);
        expect(carga.signal.aborted).toBe(false);
    });
});

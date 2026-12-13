// Casos D: la página de un entrenamiento, que junta la ficha (API REST) con los ejercicios (API
// GraphQL), y el registro de sesiones desde ella. Se dibuja el sitio completo con React Testing
// Library; MSW responde las dos APIs y registra qué peticiones llegaron, para comprobar también
// las que no deben hacerse. Ver pruebas/matriz-de-casos.md.
import { screen, within } from '@testing-library/react';
import { graphql, http, HttpResponse } from 'msw';
import { cambiarSimulacion } from '../src/herramientas/simulacion.js';
import { TABATA, sesion } from './datos-de-prueba.js';
import { registrarPeticiones, servidor } from './servidor.js';
import { dibujarSitio, planGuardado } from './sitio.jsx';

const errorGraphQL500 = () => graphql.operation(() => new HttpResponse('Error interno del servidor.', { status: 500, headers: { 'Content-Type': 'text/plain' } }));

async function abrirTabata(opciones) {
    const resultado = dibujarSitio('/entrenamientos/tabata', opciones);
    await screen.findByRole('list', { name: 'Ejercicios' });
    return resultado;
}

describe('Página de un entrenamiento', () => {
    test('D1 junta la ficha REST con los ejercicios y las calorías de GraphQL', async () => {
        const peticiones = registrarPeticiones();
        dibujarSitio('/entrenamientos/tren-superior');
        expect(await screen.findByRole('heading', { level: 1, name: 'Fuerza: tren superior' })).toBeInTheDocument();
        expect(screen.getByText('Fuerza · 45 min · Nivel intermedio')).toBeInTheDocument();
        expect(screen.getByText('Javiera Soto')).toBeInTheDocument();
        expect(within(screen.getByRole('list', { name: 'Equipamiento' })).getAllByRole('listitem')).toHaveLength(3);

        const ejercicios = await screen.findByRole('list', { name: 'Ejercicios' });
        expect(within(ejercicios).getAllByRole('listitem')).toHaveLength(5);
        expect(within(ejercicios).getAllByRole('listitem')[0]).toHaveTextContent('Press de banca con mancuernasPecho4 × 10 repeticionesPausa de 1 min 30 s');
        expect(screen.getByText('5 ejercicios · ≈ 310 kcal por sesión · Intensidad media')).toBeInTheDocument();
        expect(document.title).toBe('Fuerza: tren superior | Pulso Austral');
        // La consulta GraphQL sale después de que la ficha confirma que el entrenamiento existe.
        expect(peticiones).toEqual(['GET /api/entrenamientos/tren-superior', 'POST /graphql DetalleEntrenamiento']);
    });

    test('D2 un entrenamiento inexistente muestra el 404 sin consultar la API GraphQL', async () => {
        const peticiones = registrarPeticiones();
        const { usuario } = dibujarSitio('/entrenamientos/maraton-lunar');
        expect(await screen.findByRole('heading', { level: 1, name: 'Entrenamiento no encontrado' })).toBeInTheDocument();
        expect(screen.getByText(/No existe el entrenamiento «maraton-lunar»\./)).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument();
        expect(screen.queryByRole('heading', { name: 'Ejercicios' })).not.toBeInTheDocument();
        expect(peticiones).toEqual(['GET /api/entrenamientos/maraton-lunar']);

        await usuario.click(screen.getByRole('link', { name: 'Ver todos los entrenamientos' }));
        expect(await screen.findByText('10 entrenamientos')).toBeInTheDocument();
    });

    test('D3 si solo falla GraphQL, la ficha se ve y los ejercicios se recuperan con su propio «Reintentar»', async () => {
        servidor.use(errorGraphQL500());
        const { usuario } = dibujarSitio('/entrenamientos/tabata');
        const alerta = await screen.findByRole('alert');
        expect(alerta).toHaveTextContent('Ejercicios · API GraphQL');
        expect(alerta).toHaveTextContent('(500)');
        expect(screen.getByRole('heading', { level: 1, name: 'Tabata de 20 minutos' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Agregar a mi plan' })).toHaveAttribute('aria-disabled', 'true');

        servidor.resetHandlers();
        await usuario.click(within(alerta).getByRole('button', { name: 'Reintentar' }));
        expect(await screen.findByRole('list', { name: 'Ejercicios' })).toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Agregar a mi plan' })).toHaveAttribute('aria-disabled', 'false');
    });

    test('D4 si falla la ficha REST no se pide GraphQL; al reintentar llegan las dos', async () => {
        const peticiones = registrarPeticiones();
        cambiarSimulacion('error');
        const { usuario } = dibujarSitio('/entrenamientos/tabata');
        const alerta = await screen.findByRole('alert');
        expect(alerta).toHaveTextContent('Ficha del entrenamiento · API REST');
        expect(peticiones).toEqual(['GET /api/entrenamientos/tabata']);

        cambiarSimulacion('normal');
        await usuario.click(within(alerta).getByRole('button', { name: 'Reintentar' }));
        expect(await screen.findByRole('list', { name: 'Ejercicios' })).toBeInTheDocument();
        expect(peticiones).toEqual(['GET /api/entrenamientos/tabata', 'GET /api/entrenamientos/tabata', 'POST /graphql DetalleEntrenamiento']);
    });

    test('D5 «Actualizar» vuelve a pedir la ficha y los ejercicios', async () => {
        const { usuario } = await abrirTabata();
        const peticiones = registrarPeticiones();
        await usuario.click(screen.getByRole('button', { name: 'Actualizar' }));
        expect(await screen.findByRole('button', { name: 'Actualizar' })).toBeInTheDocument();
        expect([...peticiones].sort()).toEqual(['GET /api/entrenamientos/tabata', 'POST /graphql DetalleEntrenamiento']);
    });

    test('D6 mientras cargan los datos, «Agregar a mi plan» está desactivado y no hace nada', async () => {
        // La ficha queda retenida hasta que la prueba la libera: así se observa el estado de carga
        // sin depender de cuánto tarde el servidor. Al liberarla, responde el handler normal.
        let liberar;
        servidor.use(http.get('*/api/entrenamientos/:id', () => new Promise((resolver) => (liberar = resolver))));
        const { usuario } = dibujarSitio('/entrenamientos/tabata');
        const boton = await screen.findByRole('button', { name: 'Agregar a mi plan' });
        expect(boton).toHaveAttribute('aria-disabled', 'true');
        expect(screen.getByText('Podrás agregarlo a tu plan cuando carguen la ficha y los ejercicios.')).toBeInTheDocument();
        await usuario.click(boton);
        expect(planGuardado()).toBeNull();

        liberar();
        expect(await screen.findByRole('list', { name: 'Ejercicios' })).toBeInTheDocument();
        expect(boton).toHaveAttribute('aria-disabled', 'false');
    });
});

describe('Plan desde la página de un entrenamiento', () => {
    test('D7 agregar al plan lo guarda, avisa y actualiza el menú', async () => {
        const { usuario } = await abrirTabata();
        await usuario.click(screen.getByRole('button', { name: 'Agregar a mi plan' }));
        expect(screen.getByText('Agregaste «Tabata de 20 minutos» a tu plan.')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Mi plan 1 entrenamiento' })).toBeInTheDocument();
        expect(planGuardado().entrenamientos).toEqual([TABATA]);
        expect(screen.getByText(/Está en tu plan · 0 sesiones registradas/)).toBeInTheDocument();
    });

    test('D8 registrar una sesión válida suma calorías proporcionales a los minutos', async () => {
        const { usuario } = await abrirTabata({ plan: { entrenamientos: [TABATA] } });
        const campo = screen.getByLabelText('Minutos entrenados');
        expect(campo).toHaveValue('20');
        await usuario.clear(campo);
        await usuario.type(campo, '10');
        await usuario.click(screen.getByRole('button', { name: 'Registrar sesión' }));
        expect(screen.getByText('Registraste 10 min de «Tabata de 20 minutos» (≈ 150 kcal).')).toBeInTheDocument();
        expect(screen.getByText(/Está en tu plan · 1 sesión registrada/)).toBeInTheDocument();
        expect(planGuardado().sesiones[0]).toMatchObject({ entrenamientoId: 'tabata', minutos: 10, calorias: 150 });
    });

    test.each([
        ['treinta', 'Escribe los minutos con números enteros, por ejemplo 30.'],
        ['300', 'Una sesión dura entre 5 y 240 minutos.'],
    ])('D9 con «%s» explica el error junto al campo y le devuelve el foco', async (texto, mensaje) => {
        const { usuario } = await abrirTabata({ plan: { entrenamientos: [TABATA] } });
        const campo = screen.getByLabelText('Minutos entrenados');
        await usuario.clear(campo);
        await usuario.type(campo, texto);
        await usuario.click(screen.getByRole('button', { name: 'Registrar sesión' }));
        expect(campo).toHaveAttribute('aria-invalid', 'true');
        expect(campo).toHaveAccessibleDescription(mensaje);
        expect(campo).toHaveFocus();
        expect(planGuardado().sesiones).toEqual([]);
    });

    test('D10 quitar del plan conserva las sesiones y vuelve a ofrecer «Agregar a mi plan»', async () => {
        const { usuario } = await abrirTabata({ plan: { entrenamientos: [TABATA], sesiones: [sesion(TABATA, 20)] } });
        await usuario.click(screen.getByRole('button', { name: 'Quitar de mi plan' }));
        expect(screen.getByText('Quitaste «Tabata de 20 minutos» de tu plan. Sus sesiones siguen en el historial.')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Agregar a mi plan' })).toBeInTheDocument();
        expect(planGuardado()).toMatchObject({ entrenamientos: [], sesiones: [expect.objectContaining({ entrenamientoId: 'tabata' })] });
    });
});

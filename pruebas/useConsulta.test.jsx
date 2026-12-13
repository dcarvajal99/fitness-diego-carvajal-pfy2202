// Casos C: los estados de una consulta REST vistos desde un componente (hooks/useConsulta.js).
// renderHook de React Testing Library monta el hook dentro de un componente (en modo estricto,
// como la aplicación). Las peticiones llegan al servidor MSW de las pruebas, como en el resto de
// la suite; aquí un handler las retiene y la prueba decide cuándo y cómo responde cada una
// (datos, error 500 o falla de red). Nada depende del reloj: las pruebas esperan con waitFor a
// que la petición llegue al servidor y a que el hook muestre el estado esperado.
// Ver pruebas/matriz-de-casos.md.
import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { StrictMode } from 'react';
import { peticionesEnCurso } from '../src/api/actividad.js';
import { vaciar } from '../src/api/cache.js';
import { useConsulta } from '../src/hooks/useConsulta.js';
import { servidor } from './servidor.js';

// Peticiones que esperan respuesta, en el orden en que llegaron, y todas las que se recibieron.
let pendientes = [];
let recibidas = [];

beforeEach(() => {
    pendientes = [];
    recibidas = [];
    servidor.use(http.get('*/api/*', ({ request }) => new Promise((resolver) => {
        const ruta = new URL(request.url).pathname.split('/api/')[1];
        recibidas.push(ruta);
        pendientes.push({ ruta, resolver });
    })));
});

// Al terminar, ninguna petición queda colgada en la caché para la prueba siguiente.
afterEach(async () => {
    await act(async () => pendientes.splice(0).forEach((pendiente) => pendiente.resolver(HttpResponse.error())));
    await waitFor(() => {
        if (peticionesEnCurso() > 0) throw new Error('Quedan peticiones en curso');
    });
});

const consultar = (clave) => renderHook(() => useConsulta(clave), { wrapper: StrictMode });

// Espera a que la siguiente petición llegue al servidor y la responde.
async function responder(respuesta) {
    await waitFor(() => expect(pendientes.length).toBeGreaterThan(0));
    act(() => pendientes.shift().resolver(respuesta));
}
const datos = (cuerpo) => HttpResponse.json(cuerpo);
const error500 = () => new HttpResponse('Error interno', { status: 500 });
const sinRed = () => HttpResponse.error();

describe('Estados de una consulta REST', () => {
    test('C1 primera consulta: cargando sin datos y luego los datos, con una sola petición', async () => {
        const { result } = consultar('entrenamientos');
        expect(result.current).toMatchObject({ datos: null, cargando: true, error: null });
        await responder(datos(['tabata']));
        await waitFor(() => expect(result.current).toMatchObject({ datos: ['tabata'], cargando: false, error: null, respaldo: false }));
        expect(recibidas).toEqual(['entrenamientos']); // Aunque el modo estricto monte dos veces
    });

    test('C2 error sin datos anteriores: aviso sin respaldo; reintentar vuelve a cargar', async () => {
        const { result } = consultar('entrenamientos');
        await responder(error500());
        await waitFor(() => expect(result.current.error?.tipo).toBe('servidor'));
        expect(result.current).toMatchObject({ datos: null, cargando: false, respaldo: false });

        await act(async () => result.current.recargar());
        expect(result.current).toMatchObject({ datos: null, cargando: true, error: null });
        await responder(datos(['tabata']));
        await waitFor(() => expect(result.current).toMatchObject({ datos: ['tabata'], cargando: false, error: null }));
    });

    test('C3 actualizar: los datos siguen a la vista mientras llegan los nuevos', async () => {
        const { result } = consultar('entrenamientos');
        await responder(datos(['tabata']));
        await waitFor(() => expect(result.current.cargando).toBe(false));
        await act(async () => result.current.recargar());
        expect(result.current).toMatchObject({ datos: ['tabata'], cargando: true, error: null });
        await responder(datos(['tabata', 'circuito-hiit']));
        await waitFor(() => expect(result.current).toMatchObject({ datos: ['tabata', 'circuito-hiit'], cargando: false }));
    });

    test('C4 error al actualizar: el aviso aparece junto a los datos anteriores', async () => {
        const { result } = consultar('entrenamientos');
        await responder(datos(['tabata']));
        await waitFor(() => expect(result.current.cargando).toBe(false));
        await act(async () => result.current.recargar());
        await responder(sinRed());
        await waitFor(() => expect(result.current.error?.tipo).toBe('red'));
        expect(result.current).toMatchObject({ datos: ['tabata'], cargando: false, respaldo: true });
    });

    test('C5 otro componente con la misma consulta usa la respuesta guardada, sin pedirla', async () => {
        const { result: anterior } = consultar('entrenamientos');
        await responder(datos(['tabata']));
        await waitFor(() => expect(anterior.current.cargando).toBe(false));
        const { result } = consultar('entrenamientos');
        expect(result.current).toMatchObject({ datos: ['tabata'], cargando: false });
        expect(recibidas).toHaveLength(1);
    });

    test('C6 vaciar la caché con la página abierta: vuelve a pedir y no queda cargando', async () => {
        const { result } = consultar('entrenamientos');
        await responder(datos(['tabata']));
        await waitFor(() => expect(result.current.cargando).toBe(false));
        act(() => vaciar());
        expect(result.current).toMatchObject({ datos: null, cargando: true });
        await responder(datos(['tabata']));
        await waitFor(() => expect(result.current).toMatchObject({ datos: ['tabata'], cargando: false }));
        expect(recibidas).toHaveLength(2);
    });

    test('C7 dos consultas en una página: tras vaciar la caché y actualizar una, ambas terminan con sus datos', async () => {
        // Dos consultas REST en la misma página: la lista de entrenamientos y la ficha de uno.
        const { result } = renderHook(() => ({ lista: useConsulta('entrenamientos'), detalle: useConsulta('entrenamientos/tabata') }), { wrapper: StrictMode });
        const responderJuntas = async () => {
            await waitFor(() => expect(pendientes).toHaveLength(2));
            act(() => pendientes.splice(0).forEach((pendiente) => pendiente.resolver(datos([pendiente.ruta]))));
        };
        await responderJuntas();
        await waitFor(() => expect(result.current.detalle.cargando).toBe(false));
        act(() => vaciar());
        await act(async () => result.current.detalle.recargar());
        await responderJuntas(); // Las dos respuestas llegan juntas
        await waitFor(() => {
            expect(result.current.lista).toMatchObject({ datos: ['entrenamientos'], cargando: false });
            expect(result.current.detalle).toMatchObject({ datos: ['entrenamientos/tabata'], cargando: false });
        });
    });

    test('C8 sin ruta no consulta nada', async () => {
        // Junto a una consulta con ruta: cuando esa llega al servidor, es la única que llegó.
        const { result } = renderHook(() => ({ sinRuta: useConsulta(null), conRuta: useConsulta('entrenamientos') }), { wrapper: StrictMode });
        expect(result.current.sinRuta).toMatchObject({ datos: null, cargando: false, error: null });
        await responder(datos(['tabata']));
        await waitFor(() => expect(result.current.conRuta.cargando).toBe(false));
        expect(recibidas).toEqual(['entrenamientos']);
        expect(result.current.sinRuta).toMatchObject({ datos: null, cargando: false, error: null });
    });
});

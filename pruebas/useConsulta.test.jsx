// Casos C: los estados de una consulta REST vistos desde un componente (hooks/useConsulta.js).
// renderHook de React Testing Library monta el hook dentro de un componente (en modo estricto,
// como la aplicación) y la prueba decide cuándo y cómo responde el servidor: pedirJSON se
// reemplaza por una versión manual con jest.mock. La caché cancela una petición abandonada después
// de un instante (setTimeout 0): las pruebas usan temporizadores simulados y adelantan ese instante
// al terminar, sin esperar al reloj. Ver pruebas/matriz-de-casos.md.
import { act, renderHook } from '@testing-library/react';
import { StrictMode } from 'react';
import { vaciar } from '../src/api/cache.js';
import { ErrorApi, pedirJSON } from '../src/api/cliente.js';
import { useConsulta } from '../src/hooks/useConsulta.js';

// La función pedirJSON se reemplaza por una simulada de Jest; ErrorApi sigue siendo la real.
jest.mock('../src/api/cliente.js', () => ({ ...jest.requireActual('../src/api/cliente.js'), pedirJSON: jest.fn() }));

// Peticiones que esperan respuesta, en el orden en que se hicieron.
let pendientes = [];
const responder = (datos) => act(async () => pendientes.shift().resolver(datos));
const fallar = (error) => act(async () => pendientes.shift().rechazar(error));
const consultar = (clave) => renderHook(() => useConsulta(clave), { wrapper: StrictMode });

beforeEach(() => {
    jest.useFakeTimers();
    pendientes = [];
    pedirJSON.mockReset();
    pedirJSON.mockImplementation((ruta, { signal }) => new Promise((resolver, rechazar) => {
        pendientes.push({ ruta, resolver, rechazar });
        signal.addEventListener('abort', () => rechazar(new DOMException('Cancelada', 'AbortError')));
    }));
});
afterEach(async () => {
    await act(() => jest.runAllTimersAsync()); // Deja correr las cancelaciones pendientes
    jest.useRealTimers();
});

describe('Estados de una consulta REST', () => {
    test('C1 primera consulta: cargando sin datos y luego los datos, con una sola petición', async () => {
        const { result } = consultar('entrenamientos');
        expect(result.current).toMatchObject({ datos: null, cargando: true, error: null });
        expect(pedirJSON).toHaveBeenCalledTimes(1); // Aunque el modo estricto monte dos veces
        await responder(['tabata']);
        expect(result.current).toMatchObject({ datos: ['tabata'], cargando: false, error: null, respaldo: false });
    });

    test('C2 error sin datos anteriores: aviso sin respaldo; reintentar vuelve a cargar', async () => {
        const { result } = consultar('entrenamientos');
        await fallar(new ErrorApi('servidor', 'El servidor respondió con un error (500).', 500));
        expect(result.current).toMatchObject({ datos: null, cargando: false, respaldo: false });
        expect(result.current.error.tipo).toBe('servidor');

        await act(async () => result.current.recargar());
        expect(result.current).toMatchObject({ datos: null, cargando: true, error: null });
        await responder(['tabata']);
        expect(result.current).toMatchObject({ datos: ['tabata'], cargando: false, error: null });
    });

    test('C3 actualizar: los datos siguen a la vista mientras llegan los nuevos', async () => {
        const { result } = consultar('entrenamientos');
        await responder(['tabata']);
        await act(async () => result.current.recargar());
        expect(result.current).toMatchObject({ datos: ['tabata'], cargando: true, error: null });
        await responder(['tabata', 'circuito-hiit']);
        expect(result.current).toMatchObject({ datos: ['tabata', 'circuito-hiit'], cargando: false });
    });

    test('C4 error al actualizar: el aviso aparece junto a los datos anteriores', async () => {
        const { result } = consultar('entrenamientos');
        await responder(['tabata']);
        await act(async () => result.current.recargar());
        await fallar(new ErrorApi('red', 'No se pudo conectar con el servidor.'));
        expect(result.current).toMatchObject({ datos: ['tabata'], cargando: false, respaldo: true });
        expect(result.current.error.tipo).toBe('red');
    });

    test('C5 otro componente con la misma consulta usa la respuesta guardada, sin pedirla', async () => {
        consultar('entrenamientos');
        await responder(['tabata']);
        const { result } = consultar('entrenamientos');
        expect(result.current).toMatchObject({ datos: ['tabata'], cargando: false });
        expect(pedirJSON).toHaveBeenCalledTimes(1);
    });

    test('C6 vaciar la caché con la página abierta: vuelve a pedir y no queda cargando', async () => {
        const { result } = consultar('entrenamientos');
        await responder(['tabata']);
        act(() => vaciar());
        expect(result.current).toMatchObject({ datos: null, cargando: true });
        expect(pedirJSON).toHaveBeenCalledTimes(2);
        await responder(['tabata']);
        expect(result.current).toMatchObject({ datos: ['tabata'], cargando: false });
    });

    test('C7 dos consultas en una página: tras vaciar la caché y actualizar una, ambas terminan con sus datos', async () => {
        // Dos consultas REST en la misma página: la lista de entrenamientos y la ficha de uno.
        const { result } = renderHook(() => ({ lista: useConsulta('entrenamientos'), detalle: useConsulta('entrenamientos/tabata') }), { wrapper: StrictMode });
        await act(async () => pendientes.splice(0).forEach((pendiente) => pendiente.resolver([pendiente.ruta])));
        act(() => vaciar());
        await act(async () => result.current.detalle.recargar());
        // Las dos respuestas llegan juntas.
        await act(async () => pendientes.splice(0).forEach((pendiente) => pendiente.resolver([pendiente.ruta])));
        expect(result.current.lista).toMatchObject({ datos: ['entrenamientos'], cargando: false });
        expect(result.current.detalle).toMatchObject({ datos: ['entrenamientos/tabata'], cargando: false });
    });

    test('C8 sin ruta no consulta nada', () => {
        const { result } = consultar(null);
        expect(result.current).toMatchObject({ datos: null, cargando: false, error: null });
        expect(pedirJSON).not.toHaveBeenCalled();
    });
});

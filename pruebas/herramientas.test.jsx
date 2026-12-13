// Casos H: las herramientas de prueba (src/herramientas): la simulación de fallas del servidor y
// su panel. Solo existen en desarrollo y en Cypress; aquí se prueban conectadas al servidor MSW de
// Node, como el panel se conecta al Service Worker en el navegador. Ver pruebas/matriz-de-casos.md.
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { leerVigente, pedirCompartido } from '../src/api/cache.js';
import { pedirJSON } from '../src/api/cliente.js';
import { crearClienteGraphQL } from '../src/graphql/cliente.js';
import PanelPruebas from '../src/herramientas/PanelPruebas.jsx';
import {
    CLAVE, RETARDO_LENTO, cambiarSimulacion, conectarSimulacion, handlersDelModo, obtenerSimulacion,
} from '../src/herramientas/simulacion.js';
import { servidor } from './servidor.js';
import { dibujarSitio } from './sitio.jsx';

describe('Simulación de fallas del servidor', () => {
    test('H1 el modo normal no agrega handlers; cada falla agrega uno para REST y otro para GraphQL', () => {
        expect(handlersDelModo('normal')).toEqual([]);
        ['lento', 'error', 'sin-conexion', 'sin-respuesta'].forEach((modo) => expect(handlersDelModo(modo)).toHaveLength(2));
    });

    test('H2 cambiar de modo se recuerda en la sesión y un modo desconocido se ignora', () => {
        cambiarSimulacion('error');
        expect(sessionStorage.getItem(CLAVE)).toBe('error');
        cambiarSimulacion('apagado');
        expect(obtenerSimulacion()).toBe('error');
    });

    test('H3 al conectarse aplica el modo guardado, como al recargar la página', async () => {
        sessionStorage.setItem(CLAVE, 'sin-conexion');
        conectarSimulacion(servidor);
        expect(obtenerSimulacion()).toBe('sin-conexion');
        await expect(pedirJSON('entrenamientos')).rejects.toMatchObject({ tipo: 'red' });
    });

    test('H4 el modo guardado se conoce apenas se carga el módulo, antes de conectarlo al servidor', () => {
        // En el navegador, el panel puede dibujarse antes de que main.jsx conecte la simulación al
        // Service Worker: igual debe partir con el modo que quedó guardado al recargar.
        sessionStorage.setItem(CLAVE, 'error');
        jest.isolateModules(() => {
            const { obtenerSimulacion: obtenerRecienCargado } = require('../src/herramientas/simulacion.js');
            expect(obtenerRecienCargado()).toBe('error');
        });
    });

    test('H5 con el almacenamiento bloqueado el modo funciona igual, hasta recargar', () => {
        const original = Object.getOwnPropertyDescriptor(window, 'sessionStorage');
        Object.defineProperty(window, 'sessionStorage', { configurable: true, get: () => { throw new Error('SecurityError'); } });
        conectarSimulacion(servidor);
        expect(obtenerSimulacion()).toBe('normal');
        cambiarSimulacion('lento');
        expect(obtenerSimulacion()).toBe('lento');
        Object.defineProperty(window, 'sessionStorage', original);
    });

    test('H6 con la red lenta la respuesta llega igual, pero solo después del retardo (temporizadores simulados)', async () => {
        jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'] });
        cambiarSimulacion('lento');
        let datos = null;
        const consulta = pedirJSON('entrenamientos').then((respuesta) => (datos = respuesta));
        await jest.advanceTimersByTimeAsync(RETARDO_LENTO - 100);
        expect(datos).toBeNull();
        await jest.advanceTimersByTimeAsync(200);
        await consulta;
        expect(datos).toHaveLength(10);
        jest.useRealTimers();
    });
});

describe('Panel de pruebas', () => {
    test('H7 elegir «Error del servidor» lo muestra en el resumen y la página abierta falla al actualizar', async () => {
        const clienteGraphQL = crearClienteGraphQL();
        const { usuario } = dibujarSitio('/', { herramientas: <PanelPruebas clienteGraphQL={clienteGraphQL} /> });
        await screen.findByText('10 entrenamientos');
        expect(screen.getByRole('radio', { name: /Error del servidor/ })).not.toBeVisible(); // El panel parte cerrado
        await usuario.click(screen.getByText('Probar el servidor simulado'));
        await usuario.click(screen.getByRole('radio', { name: /Error del servidor/ }));
        expect(screen.getByText('Probar el servidor simulado: Error del servidor')).toBeInTheDocument();

        await usuario.click(screen.getByRole('button', { name: 'Actualizar' }));
        expect(await screen.findByRole('alert')).toHaveTextContent('(500)');
        await usuario.click(screen.getByRole('radio', { name: /Normal/ }));
        await usuario.click(within(screen.getByRole('alert')).getByRole('button', { name: 'Reintentar' }));
        expect(await screen.findByText('10 entrenamientos')).toBeInTheDocument();
    });

    test('H8 si quedó un modo de falla guardado, el panel parte abierto', () => {
        cambiarSimulacion('sin-respuesta');
        render(<PanelPruebas clienteGraphQL={crearClienteGraphQL()} />);
        expect(screen.getByText('Probar el servidor simulado: Sin respuesta')).toBeInTheDocument();
        // Con el panel abierto, las opciones se ven sin tener que abrirlo.
        expect(screen.getByRole('radio', { name: /Sin respuesta/ })).toBeVisible();
        act(() => cambiarSimulacion('normal'));
        expect(screen.getByText('Probar el servidor simulado')).toBeInTheDocument();
    });

    test('H9 «Vaciar caché» olvida las respuestas REST y GraphQL y lo avisa', async () => {
        const clienteGraphQL = crearClienteGraphQL();
        const reinicio = jest.spyOn(clienteGraphQL, 'resetStore');
        const usuario = userEvent.setup();
        render(<PanelPruebas clienteGraphQL={clienteGraphQL} />);
        await act(() => pedirCompartido('entrenamientos', (signal) => pedirJSON('entrenamientos', { signal })).promesa.then(() => {}));
        expect(leerVigente('entrenamientos')).toHaveLength(10);
        await usuario.click(screen.getByRole('button', { name: 'Vaciar caché' }));
        expect(await screen.findByText('Caché vaciada: la página vuelve a consultar al servidor.')).toBeInTheDocument();
        expect(leerVigente('entrenamientos')).toBeUndefined();
        expect(reinicio).toHaveBeenCalledTimes(1);
    });
});

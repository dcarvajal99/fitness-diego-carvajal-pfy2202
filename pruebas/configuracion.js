// Se ejecuta antes de cada archivo de pruebas (setupFilesAfterEnv en jest.config.js).
import '@testing-library/jest-dom';
import { vaciar } from '../src/api/cache.js';
import { esperarServidor } from '../src/api/cliente.js';
import { conectarSimulacion } from '../src/herramientas/simulacion.js';
import { servidor } from './servidor.js';

// La implementación de jsdom no desplaza la ventana (la plantilla vuelve arriba al cambiar de
// página): se reemplaza por una función simulada.
window.scrollTo = jest.fn();

// Una petición que ningún handler atiende es un error: así ninguna prueba llega a la red real.
beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }));
afterAll(() => servidor.close());

// Cada prueba parte igual: almacenamiento del navegador vacío, servidor en modo normal (la
// simulación de fallas queda conectada al servidor de Node, como el panel al Service Worker),
// caché REST vacía y servidor simulado listo.
beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    conectarSimulacion(servidor);
    vaciar();
    esperarServidor(Promise.resolve());
});
afterEach(() => {
    servidor.resetHandlers();
    servidor.events.removeAllListeners();
});

// Service Worker de MSW para el navegador: intercepta las peticiones a /api y /graphql y las
// responde con los handlers. main.jsx lo inicia junto con la aplicación.
import { setupWorker } from 'msw/browser';
import { handlers } from './handlers.js';

export const worker = setupWorker(...handlers);

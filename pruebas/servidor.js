// Servidor MSW de las pruebas: los mismos handlers que usa el navegador (src/mocks/handlers.js),
// levantados en Node. Responde todas las integraciones con el backend: la API REST de
// entrenamientos y la API GraphQL de su detalle. Una prueba puede cambiar una respuesta con
// servidor.use(...); se restablece al terminar cada prueba (pruebas/configuracion.js).
import { setupServer } from 'msw/node';
import { handlers } from '../src/mocks/handlers.js';

export const servidor = setupServer(...handlers);

// Registra las peticiones que recibe el servidor desde ahora: «GET /api/entrenamientos»,
// «POST /graphql DetalleEntrenamiento»... Sirve para comprobar qué se pidió y qué no.
export function registrarPeticiones() {
    const peticiones = [];
    servidor.events.on('request:start', async ({ request }) => {
        const ruta = new URL(request.url).pathname.replace('/fitness-diego-carvajal-pfy2202', '');
        const operacion = ruta === '/graphql' ? ' ' + (await request.clone().json()).operationName : '';
        peticiones.push(request.method + ' ' + ruta + operacion);
    });
    return peticiones;
}

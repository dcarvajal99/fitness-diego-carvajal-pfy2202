// Handlers de MSW: el backend simulado de Pulso Austral, con dos APIs.
//
// REST (entrenamientos):
//   GET  /api/entrenamientos      → 200 [{ id, titulo, duracion, categoria, nivel }]
//   GET  /api/entrenamientos/:id  → 200 { ...entrenamiento, descripcion, entrenador, equipamiento } · 404 si no existe
//
// GraphQL (detalle de cada entrenamiento), en una sola dirección:
//   POST /graphql                 → query DetalleEntrenamiento { ejercicios, calorias, intensidad }
//
// Las rutas empiezan con * porque el sitio vive en una subcarpeta (GitHub Pages). Cada respuesta
// espera un tiempo realista con delay(): entre 100 y 400 ms en el navegador y 5 ms en las pruebas
// de Jest. Los handlers solo responden el caso normal: las fallas del servidor (error 500, sin
// conexión, red lenta) son una herramienta de prueba aparte (src/herramientas/simulacion.js) que
// no forma parte de la versión publicada.
import { delay, graphql, http, HttpResponse } from 'msw';
import { ENTRENAMIENTOS } from './datos.js';
import { ejecutar } from './esquema.js';

export const handlers = [
    http.get('*/api/entrenamientos', async () => {
        await delay();
        // El listado lleva lo que muestra cada tarjeta; la ficha completa está en /api/entrenamientos/:id.
        return HttpResponse.json(ENTRENAMIENTOS.map(({ id, titulo, duracion, categoria, nivel }) => ({ id, titulo, duracion, categoria, nivel })));
    }),

    http.get('*/api/entrenamientos/:id', async ({ params }) => {
        await delay();
        const entrenamiento = ENTRENAMIENTOS.find((item) => item.id === params.id);
        if (!entrenamiento) return HttpResponse.json({ mensaje: 'No existe el entrenamiento «' + params.id + '».' }, { status: 404 });
        return HttpResponse.json(entrenamiento);
    }),

    // Cualquier operación GraphQL: el esquema la valida y la resuelve (mocks/esquema.js).
    graphql.link('*/graphql').operation(async ({ query, variables }) => {
        await delay();
        return HttpResponse.json(await ejecutar(query, variables));
    }),
];

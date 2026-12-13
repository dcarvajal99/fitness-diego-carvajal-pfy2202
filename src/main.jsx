// Punto de entrada. Se inicia el servidor simulado (MSW) y, al mismo tiempo, se dibuja la
// aplicación: la cabecera y el esqueleto aparecen sin esperar al mock, y solo las consultas
// REST y GraphQL esperan a que esté listo (esperarServidor en api/cliente.js).
//
// El mock queda activo también en la versión publicada en GitHub Pages, porque el sitio no tiene
// un backend real. Las herramientas de prueba (el panel que simula fallas del servidor) solo se
// cargan si VITE_HERRAMIENTAS vale 'activas': en `npm run dev` y en la compilación de Cypress.
// En `npm run build` la condición es falsa al compilar y Vite deja fuera todo ese código.
import { StrictMode, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import App from './App.jsx';
import { esperarServidor } from './api/cliente.js';
import { crearClienteGraphQL } from './graphql/cliente.js';
import { rutas } from './rutas/rutas.jsx';
import '@fontsource-variable/inter';
import './estilos.css';

const HERRAMIENTAS = import.meta.env.VITE_HERRAMIENTAS === 'activas';

async function iniciarServidorSimulado() {
    const { worker } = await import('./mocks/browser.js');
    if (HERRAMIENTAS) {
        const { conectarSimulacion } = await import('./herramientas/simulacion.js');
        conectarSimulacion(worker);
    }
    return worker.start({
        // El Service Worker vive junto al sitio, dentro de su subcarpeta.
        serviceWorker: { url: import.meta.env.BASE_URL + 'mockServiceWorker.js' },
        // Lo que no es /api ni /graphql (fuentes, imágenes) pasa sin tocar.
        onUnhandledRequest: 'bypass',
        // En la versión publicada no se anota cada petición en la consola.
        quiet: import.meta.env.PROD,
    });
}

const PanelPruebas = HERRAMIENTAS ? lazy(() => import('./herramientas/PanelPruebas.jsx')) : null;

const raiz = createRoot(document.getElementById('raiz'));
const servidor = iniciarServidorSimulado();
esperarServidor(servidor);

const clienteGraphQL = crearClienteGraphQL();
const enrutador = createBrowserRouter(rutas, { basename: import.meta.env.BASE_URL });

raiz.render(
    <StrictMode>
        <App enrutador={enrutador} clienteGraphQL={clienteGraphQL} herramientas={PanelPruebas && <PanelPruebas clienteGraphQL={clienteGraphQL} />} />
    </StrictMode>
);

servidor.catch(() => {
    // Sin Service Worker (por ejemplo, en navegación privada de algunos navegadores) no hay API.
    raiz.render(
        <p className="m-8 max-w-xl">
            No se pudo iniciar el servidor simulado de Pulso Austral. Este sitio necesita un navegador con
            Service Workers activos: prueba en una ventana normal de Chrome, Edge, Firefox o Safari.
        </p>
    );
});

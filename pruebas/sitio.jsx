// Ayudante de las pruebas de componentes: dibuja el sitio completo (App con el árbol de rutas,
// Apollo y el plan) en la dirección pedida, con React Testing Library y en modo estricto, como
// main.jsx. createMemoryRouter reemplaza al enrutador del navegador: la dirección vive en memoria
// y cada prueba elige dónde parte. Las APIs REST y GraphQL las responde MSW (pruebas/servidor.js).
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { createMemoryRouter } from 'react-router';
import App from '../src/App.jsx';
import { crearClienteGraphQL } from '../src/graphql/cliente.js';
import { CLAVE } from '../src/plan/persistencia.js';
import { PLAN_VACIO } from '../src/plan/plan.js';
import { rutas } from '../src/rutas/rutas.jsx';

// `ruta` puede ser una lista: el historial del navegador, que termina en la página abierta.
// `plan`: un plan guardado en el navegador antes de abrir el sitio (como si viniera de otra visita).
// `herramientas`: lo que main.jsx entrega para el pie en desarrollo (el panel de pruebas).
export function dibujarSitio(ruta = '/', { plan, herramientas } = {}) {
    const historial = Array.isArray(ruta) ? ruta : [ruta];
    if (plan) localStorage.setItem(CLAVE, JSON.stringify({ ...PLAN_VACIO, ...plan }));
    const enrutador = createMemoryRouter(rutas, { initialEntries: historial, initialIndex: historial.length - 1 });
    const clienteGraphQL = crearClienteGraphQL();
    const usuario = userEvent.setup();
    const resultado = render(
        <StrictMode>
            <App enrutador={enrutador} clienteGraphQL={clienteGraphQL} herramientas={herramientas} />
        </StrictMode>,
    );
    return { usuario, enrutador, clienteGraphQL, ...resultado };
}

// El plan que quedó guardado en el navegador.
export const planGuardado = () => JSON.parse(localStorage.getItem(CLAVE) ?? 'null');

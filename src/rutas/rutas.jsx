// Árbol de rutas del sitio, como datos: un arreglo de objetos que React Router recibe en
// createBrowserRouter (main.jsx) o createMemoryRouter (pruebas). Al ser datos exportados, las
// pruebas comprueban qué ruta atiende cada dirección con matchRoutes, sin depender de cómo se
// dibujan las páginas. Cada página se carga bajo demanda con lazy(): su código se descarga la
// primera vez que se visita. El Suspense que muestra «Cargando…» está en la Plantilla.
import { lazy } from 'react';
import Plantilla from '../componentes/Plantilla.jsx';

const Entrenamientos = lazy(() => import('../paginas/Entrenamientos.jsx'));
const Entrenamiento = lazy(() => import('../paginas/Entrenamiento.jsx'));
const MiPlan = lazy(() => import('../paginas/MiPlan.jsx'));
const NoEncontrada = lazy(() => import('../paginas/NoEncontrada.jsx'));

export const rutas = [
    {
        // Ruta de diseño: no agrega nada a la URL, solo envuelve a sus hijas con la Plantilla.
        element: <Plantilla />,
        children: [
            { index: true, element: <Entrenamientos /> },
            // Ruta dinámica: :id toma el identificador del entrenamiento desde la URL.
            { path: 'entrenamientos/:id', element: <Entrenamiento /> },
            { path: 'mi-plan', element: <MiPlan /> },
            // Cualquier otra dirección. React Router prefiere siempre la ruta más específica.
            { path: '*', element: <NoEncontrada /> },
        ],
    },
];

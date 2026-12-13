// Componente raíz: arma los proveedores que usa toda la aplicación.
//   - ApolloProvider: entrega el cliente de la API GraphQL a useQuery.
//   - PlanProvider: el plan de entrenamiento (meta, entrenamientos y sesiones).
//   - EspacioHerramientas: el panel de pruebas, si main.jsx lo entrega (solo en desarrollo).
//   - RouterProvider: el enrutador con el árbol de rutas. main.jsx crea uno del navegador
//     (createBrowserRouter) y las pruebas uno en memoria (createMemoryRouter).
import { ApolloProvider } from '@apollo/client/react';
import { RouterProvider } from 'react-router/dom';
import { EspacioHerramientas } from './componentes/EspacioHerramientas.js';
import PlanProvider from './plan/PlanProvider.jsx';

function App({ enrutador, clienteGraphQL, herramientas = null }) {
    return (
        <ApolloProvider client={clienteGraphQL}>
            <PlanProvider>
                <EspacioHerramientas value={herramientas}>
                    <RouterProvider router={enrutador} />
                </EspacioHerramientas>
            </PlanProvider>
        </ApolloProvider>
    );
}

export default App;

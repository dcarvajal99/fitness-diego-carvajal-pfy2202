// Panel para probar cómo reacciona el sitio ante distintas condiciones del servidor simulado.
// Elegir un modo cambia las respuestas de MSW; «Vaciar caché» olvida las respuestas guardadas
// (REST y GraphQL) y la página abierta vuelve a consultar al servidor. Es una herramienta de
// desarrollo: main.jsx lo entrega a la plantilla solo si VITE_HERRAMIENTAS vale 'activas'.
import { useState } from 'react';
import Boton from '../componentes/Boton.jsx';
import { vaciar } from '../api/cache.js';
import { MODOS, cambiarSimulacion, obtenerSimulacion } from './simulacion.js';
import { useSimulacion } from './useSimulacion.js';

function PanelPruebas({ clienteGraphQL }) {
    const modo = useSimulacion();
    const [mensaje, setMensaje] = useState('');
    // Si al cargar el sitio quedó guardado un modo distinto de «Normal», el panel parte abierto
    // para que se note. Después se abre y se cierra solo a mano.
    const [abiertoAlInicio] = useState(() => obtenerSimulacion() !== 'normal');

    async function vaciarCache() {
        vaciar();
        await clienteGraphQL.resetStore();
        setMensaje('Caché vaciada: la página vuelve a consultar al servidor.');
    }

    return (
        <details className="rounded-lg border border-borde bg-blanco p-4" open={abiertoAlInicio}>
            <summary className="cursor-pointer font-medium">
                Probar el servidor simulado{modo !== 'normal' && ': ' + MODOS.find((item) => item.id === modo).nombre}
            </summary>
            <p className="mt-2 text-sm text-suave">
                Herramienta de desarrollo: no aparece en la versión publicada. Las APIs REST y GraphQL de este sitio
                son simuladas con Mock Service Worker; elige cómo deben responder.
            </p>
            <fieldset className="mt-3">
                <legend className="sr-only">Condición del servidor</legend>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {MODOS.map((opcion) => (
                        <label key={opcion.id} className="flex cursor-pointer gap-2 rounded-md border border-borde p-3 text-sm has-checked:border-acento">
                            <input
                                type="radio"
                                name="simulacion"
                                value={opcion.id}
                                className="mt-0.5 accent-acento"
                                checked={modo === opcion.id}
                                onChange={() => cambiarSimulacion(opcion.id)}
                            />
                            <span>
                                <span className="block font-medium">{opcion.nombre}</span>
                                <span className="text-suave">{opcion.detalle}</span>
                            </span>
                        </label>
                    ))}
                </div>
            </fieldset>
            <div className="mt-3 flex flex-wrap items-center gap-3">
                <Boton tamano="chico" onClick={vaciarCache}>Vaciar caché</Boton>
                <span className="text-sm text-suave" role="status">{mensaje}</span>
            </div>
        </details>
    );
}

export default PanelPruebas;

// Historial de sesiones registradas, de la más nueva a la más antigua. Cada una se puede
// eliminar; después, el foco vuelve al título de la sección.
import { useRef, useState } from 'react';
import Aviso from './Aviso.jsx';
import Boton from './Boton.jsx';
import { usePlan } from '../plan/PlanContext.js';
import { SUBTITULO } from '../utilidades/estilos.js';
import { formatoFecha } from '../utilidades/entrenamientos.js';

function HistorialSesiones() {
    const { plan, eliminarSesion } = usePlan();
    const [aviso, setAviso] = useState('');
    const titulo = useRef(null);

    function eliminar(sesion) {
        eliminarSesion(sesion.id);
        setAviso('Eliminaste la sesión de «' + sesion.titulo + '».');
        titulo.current.focus();
    }

    return (
        <section aria-labelledby="titulo-historial">
            <h2 id="titulo-historial" ref={titulo} tabIndex={-1} className={SUBTITULO + ' mb-3'}>Historial de sesiones</h2>
            <Aviso className="mb-3">{aviso}</Aviso>
            {plan.sesiones.length === 0 ? (
                <p className="text-suave">Todavía no registras sesiones.</p>
            ) : (
                <ol className="divide-y divide-borde rounded-lg border border-borde bg-blanco" aria-label="Sesiones registradas">
                    {plan.sesiones.map((sesion) => (
                        <li key={sesion.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                            <span>
                                <span className="block font-medium">{sesion.titulo}</span>
                                <span className="text-sm text-suave">
                                    {formatoFecha(sesion.fecha)} · {sesion.minutos} min · ≈ {sesion.calorias} kcal
                                </span>
                            </span>
                            <Boton tamano="chico" aria-label={'Eliminar la sesión de ' + sesion.titulo + ' del ' + formatoFecha(sesion.fecha)} onClick={() => eliminar(sesion)}>
                                Eliminar
                            </Boton>
                        </li>
                    ))}
                </ol>
            )}
        </section>
    );
}

export default HistorialSesiones;

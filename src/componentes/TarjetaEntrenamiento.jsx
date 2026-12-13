// Tarjeta de un entrenamiento del listado (datos de GET /api/entrenamientos): lleva a su ruta
// dinámica /entrenamientos/:id, donde se consultan sus ejercicios.
import { Link } from 'react-router';
import Etiqueta from './Etiqueta.jsx';
import { formatoMinutos, nombreCategoria, nombreNivel } from '../utilidades/entrenamientos.js';

function TarjetaEntrenamiento({ entrenamiento, enPlan }) {
    const ruta = '/entrenamientos/' + entrenamiento.id;
    return (
        <article className="flex h-full flex-col rounded-lg border border-borde bg-blanco p-5">
            <div className="mb-2 flex flex-wrap gap-1.5">
                <Etiqueta>{nombreCategoria(entrenamiento.categoria)}</Etiqueta>
                {enPlan && <Etiqueta acento>En tu plan</Etiqueta>}
            </div>
            <h2 className="text-lg font-semibold">
                <Link to={ruta} className="text-acento hover:underline">{entrenamiento.titulo}</Link>
            </h2>
            <p className="grow text-sm text-suave">{formatoMinutos(entrenamiento.duracion)} · {nombreNivel(entrenamiento.nivel)}</p>
            <Link
                to={ruta}
                className="mt-4 text-sm font-medium text-tinta underline decoration-borde underline-offset-4 hover:decoration-tinta"
                aria-label={'Ver los ejercicios de ' + entrenamiento.titulo}
            >
                Ver ejercicios
            </Link>
        </article>
    );
}

export default TarjetaEntrenamiento;

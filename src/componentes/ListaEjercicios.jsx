// Ejercicios de un entrenamiento (API GraphQL), en el orden en que se hacen: nombre, músculo,
// series con repeticiones o segundos, y la pausa entre series.
import { formatoCarga, formatoSegundos } from '../utilidades/entrenamientos.js';

function ListaEjercicios({ ejercicios }) {
    return (
        <ol className="divide-y divide-borde rounded-lg border border-borde bg-blanco" aria-label="Ejercicios">
            {ejercicios.map((ejercicio, indice) => (
                <li key={ejercicio.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-4 py-3">
                    <span className="w-5 text-sm text-suave tabular-nums" aria-hidden="true">{indice + 1}</span>
                    <span className="min-w-48 grow">
                        <span className="block font-medium">{ejercicio.nombre}</span>
                        <span className="text-sm text-suave">{ejercicio.musculo}</span>
                    </span>
                    <span className="text-sm font-medium tabular-nums">{formatoCarga(ejercicio)}</span>
                    <span className="text-sm whitespace-nowrap text-suave sm:w-36">
                        {ejercicio.descanso > 0 ? 'Pausa de ' + formatoSegundos(ejercicio.descanso) : 'Sin pausa'}
                    </span>
                </li>
            ))}
        </ol>
    );
}

export default ListaEjercicios;

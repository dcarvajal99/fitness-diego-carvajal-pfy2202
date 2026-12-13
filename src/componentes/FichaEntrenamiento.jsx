// Ficha de un entrenamiento (API REST, GET /api/entrenamientos/:id): descripción, entrenador,
// duración, nivel y equipamiento. Mientras llega, un esqueleto con el mismo alto ocupa su lugar.
import { PANEL, SUBTITULO } from '../utilidades/estilos.js';
import { formatoMinutos, nombreNivel } from '../utilidades/entrenamientos.js';

function FichaEntrenamiento({ ficha }) {
    if (!ficha) {
        return <div className={PANEL + ' h-56 animate-pulse'} aria-hidden="true" />;
    }

    return (
        <section className={PANEL} aria-labelledby="titulo-ficha">
            <h2 id="titulo-ficha" className={SUBTITULO}>Sobre este entrenamiento</h2>
            <p className="mt-2">{ficha.descripcion}</p>
            <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
                <div>
                    <dt className="text-suave">Entrenador</dt>
                    <dd className="font-medium">{ficha.entrenador}</dd>
                </div>
                <div>
                    <dt className="text-suave">Duración</dt>
                    <dd className="font-medium">{formatoMinutos(ficha.duracion)}</dd>
                </div>
                <div>
                    <dt className="text-suave">Nivel</dt>
                    <dd className="font-medium">{nombreNivel(ficha.nivel)}</dd>
                </div>
            </dl>
            <h3 className="mt-4 text-sm text-suave">Equipamiento</h3>
            <ul className="mt-1 flex flex-wrap gap-1.5" aria-label="Equipamiento">
                {ficha.equipamiento.map((elemento) => (
                    <li key={elemento} className="rounded-full border border-borde bg-lienzo px-2 py-0.5 text-xs">{elemento}</li>
                ))}
            </ul>
        </section>
    );
}

export default FichaEntrenamiento;

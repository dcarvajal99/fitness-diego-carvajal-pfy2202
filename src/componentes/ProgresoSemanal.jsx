// Avance de la semana en Mi plan: la meta (sesiones por semana, de 1 a 7), cuántas sesiones van
// desde el lunes con su barra de progreso, y los minutos y calorías de la semana y del total.
import GrupoOpciones from './GrupoOpciones.jsx';
import { usePlan } from '../plan/PlanContext.js';
import { META_MAXIMA, META_MINIMA, resumir, sesionesDeLaSemana } from '../plan/plan.js';
import { PANEL, SUBTITULO } from '../utilidades/estilos.js';
import { contar, formatoMinutos } from '../utilidades/entrenamientos.js';

const METAS = Array.from({ length: META_MAXIMA - META_MINIMA + 1 }, (_, indice) => {
    const meta = META_MINIMA + indice;
    return { id: meta, nombre: String(meta) };
});

function ProgresoSemanal() {
    const { plan, cambiarMeta } = usePlan();
    const semana = resumir(sesionesDeLaSemana(plan.sesiones));
    const total = resumir(plan.sesiones);
    const faltan = Math.max(plan.meta - semana.sesiones, 0);
    const avance = Math.min(semana.sesiones / plan.meta, 1);

    return (
        <section className={PANEL + ' mb-6 space-y-4'} aria-labelledby="titulo-progreso">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 id="titulo-progreso" className={SUBTITULO}>Esta semana</h2>
                <GrupoOpciones etiqueta="Meta semanal" opciones={METAS} valor={plan.meta} onElegir={cambiarMeta} />
            </div>
            <div>
                <p className="mb-1.5 text-sm">
                    <span className="font-semibold">{semana.sesiones} de {contar(plan.meta, 'sesión', 'sesiones')}</span>
                    {faltan === 0 ? ' · Cumpliste tu meta de la semana.' : ' · Te ' + (faltan === 1 ? 'falta ' : 'faltan ') + contar(faltan, 'sesión', 'sesiones') + ' para tu meta.'}
                </p>
                <div
                    className="h-2.5 overflow-hidden rounded-full bg-lienzo"
                    role="progressbar"
                    aria-label="Avance de la meta semanal"
                    aria-valuemin={0}
                    aria-valuemax={plan.meta}
                    aria-valuenow={Math.min(semana.sesiones, plan.meta)}
                >
                    <div className="h-full rounded-full bg-acento" style={{ width: avance * 100 + '%' }} />
                </div>
            </div>
            <dl className="grid gap-3 text-sm sm:grid-cols-3">
                <div>
                    <dt className="text-suave">Minutos esta semana</dt>
                    <dd className="text-lg font-semibold tabular-nums">{formatoMinutos(semana.minutos)}</dd>
                </div>
                <div>
                    <dt className="text-suave">Calorías esta semana</dt>
                    <dd className="text-lg font-semibold tabular-nums">≈ {semana.calorias} kcal</dd>
                </div>
                <div>
                    <dt className="text-suave">Desde que empezaste</dt>
                    <dd className="text-lg font-semibold tabular-nums">{contar(total.sesiones, 'sesión', 'sesiones')}</dd>
                </div>
            </dl>
        </section>
    );
}

export default ProgresoSemanal;

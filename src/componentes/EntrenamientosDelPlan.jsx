// Los entrenamientos del plan, cada uno con su formulario para registrar una sesión y el botón
// para quitarlo. Después de quitar uno, el foco vuelve al título de la sección para no perderse.
import { useRef, useState } from 'react';
import { Link } from 'react-router';
import Aviso from './Aviso.jsx';
import Boton from './Boton.jsx';
import FormularioSesion from './FormularioSesion.jsx';
import { usePlan } from '../plan/PlanContext.js';
import { PANEL, SUBTITULO } from '../utilidades/estilos.js';
import { contar, formatoMinutos, nombreCategoria } from '../utilidades/entrenamientos.js';

function EntrenamientosDelPlan() {
    const { plan, quitar } = usePlan();
    const [aviso, setAviso] = useState('');
    const titulo = useRef(null);

    function quitarDelPlan(entrenamiento) {
        quitar(entrenamiento.id);
        setAviso('Quitaste «' + entrenamiento.titulo + '». Sus sesiones siguen en el historial.');
        titulo.current.focus();
    }

    return (
        <section aria-labelledby="titulo-del-plan">
            <h2 id="titulo-del-plan" ref={titulo} tabIndex={-1} className={SUBTITULO + ' mb-3'}>
                Entrenamientos del plan
            </h2>
            <Aviso className="mb-3" onCerrar={aviso ? () => setAviso('') : undefined}>{aviso}</Aviso>
            {plan.entrenamientos.length === 0 && (
                <p className="text-suave">
                    No tienes entrenamientos en el plan. <Link to="/" className="text-acento underline">Elige uno</Link> para registrar tus sesiones.
                </p>
            )}
            <ul className="space-y-3">
                {plan.entrenamientos.map((entrenamiento) => {
                    const sesiones = plan.sesiones.filter((sesion) => sesion.entrenamientoId === entrenamiento.id).length;
                    return (
                        <li key={entrenamiento.id}>
                            <article className={PANEL + ' space-y-3'} aria-label={entrenamiento.titulo}>
                                <div>
                                    <h3 className="font-semibold">
                                        <Link to={'/entrenamientos/' + entrenamiento.id} className="text-acento hover:underline">{entrenamiento.titulo}</Link>
                                    </h3>
                                    <p className="text-sm text-suave">
                                        {nombreCategoria(entrenamiento.categoria)} · {formatoMinutos(entrenamiento.duracion)} · ≈ {entrenamiento.calorias} kcal ·{' '}
                                        {contar(sesiones, 'sesión', 'sesiones')}
                                    </p>
                                </div>
                                <FormularioSesion
                                    entrenamiento={entrenamiento}
                                    onRegistrada={(sesion) => setAviso('Registraste ' + sesion.minutos + ' min de «' + sesion.titulo + '» (≈ ' + sesion.calorias + ' kcal).')}
                                />
                                <Boton tamano="chico" aria-label={'Quitar ' + entrenamiento.titulo + ' del plan'} onClick={() => quitarDelPlan(entrenamiento)}>
                                    Quitar del plan
                                </Boton>
                            </article>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

export default EntrenamientosDelPlan;

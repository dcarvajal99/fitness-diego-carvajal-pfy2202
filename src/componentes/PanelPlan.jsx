// Costado de la página de un entrenamiento: agregarlo al plan, registrar una sesión o quitarlo.
// Para agregarlo hacen falta las dos respuestas: la ficha (REST) y las calorías (GraphQL), con
// las que después se calculan las calorías de cada sesión.
import { useState } from 'react';
import { Link } from 'react-router';
import Aviso from './Aviso.jsx';
import Boton from './Boton.jsx';
import FormularioSesion from './FormularioSesion.jsx';
import { usePlan } from '../plan/PlanContext.js';
import { entradaDelPlan } from '../plan/plan.js';
import { ENLACE_SIMPLE, PANEL, SUBTITULO } from '../utilidades/estilos.js';
import { contar } from '../utilidades/entrenamientos.js';

function PanelPlan({ ficha, detalle }) {
    const { plan, buscar, agregar, quitar } = usePlan();
    const [aviso, setAviso] = useState('');
    const enPlan = ficha ? buscar(ficha.id) : null;
    const registradas = ficha ? plan.sesiones.filter((sesion) => sesion.entrenamientoId === ficha.id).length : 0;

    return (
        <aside className={PANEL + ' h-fit space-y-4'} aria-labelledby="titulo-panel-plan">
            <h2 id="titulo-panel-plan" className={SUBTITULO}>Tu plan</h2>
            {!enPlan && (
                <>
                    <p className="text-sm text-suave">
                        {ficha && detalle
                            ? 'Agrégalo a tu plan semanal para registrar tus sesiones y ver tu avance.'
                            : 'Podrás agregarlo a tu plan cuando carguen la ficha y los ejercicios.'}
                    </p>
                    <Boton
                        variante="principal"
                        aria-disabled={!ficha || !detalle}
                        onClick={() => {
                            if (!ficha || !detalle) return;
                            agregar(entradaDelPlan(ficha, detalle));
                            setAviso('Agregaste «' + ficha.titulo + '» a tu plan.');
                        }}
                    >
                        Agregar a mi plan
                    </Boton>
                </>
            )}
            {enPlan && (
                <>
                    <p className="text-sm">
                        Está en tu plan · {contar(registradas, 'sesión registrada', 'sesiones registradas')}.{' '}
                        <Link to="/mi-plan" className={ENLACE_SIMPLE}>Ver mi plan</Link>
                    </p>
                    <FormularioSesion
                        entrenamiento={enPlan}
                        onRegistrada={(sesion) => setAviso('Registraste ' + sesion.minutos + ' min de «' + sesion.titulo + '» (≈ ' + sesion.calorias + ' kcal).')}
                    />
                    <Boton
                        tamano="chico"
                        onClick={() => {
                            quitar(enPlan.id);
                            setAviso('Quitaste «' + enPlan.titulo + '» de tu plan. Sus sesiones siguen en el historial.');
                        }}
                    >
                        Quitar de mi plan
                    </Boton>
                </>
            )}
            <Aviso enPanel>{aviso}</Aviso>
        </aside>
    );
}

export default PanelPlan;

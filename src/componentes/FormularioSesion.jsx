// Registra una sesión de un entrenamiento del plan: la persona escribe cuántos minutos entrenó
// (parte con la duración del entrenamiento). Si el valor no sirve, explica por qué bajo el campo
// y le devuelve el foco; si sirve, avisa con onRegistrada(sesion).
import { useId, useRef, useState } from 'react';
import Boton from './Boton.jsx';
import { usePlan } from '../plan/PlanContext.js';
import { validarMinutos } from '../plan/plan.js';

function FormularioSesion({ entrenamiento, onRegistrada }) {
    const { registrarSesion } = usePlan();
    const [minutos, setMinutos] = useState(String(entrenamiento.duracion));
    const [error, setError] = useState('');
    const campo = useRef(null);
    const id = useId();

    function enviar(evento) {
        evento.preventDefault();
        const resultado = validarMinutos(minutos);
        if (resultado.minutos === null) {
            setError(resultado.mensaje);
            campo.current.focus();
            return;
        }
        setError('');
        onRegistrada(registrarSesion(entrenamiento.id, resultado.minutos));
    }

    return (
        <form onSubmit={enviar} noValidate aria-label={'Registrar una sesión de ' + entrenamiento.titulo}>
            <label htmlFor={id + 'minutos'} className="block text-sm font-medium">Minutos entrenados</label>
            <div className="mt-1 flex flex-wrap gap-2">
                <input
                    id={id + 'minutos'}
                    ref={campo}
                    inputMode="numeric"
                    autoComplete="off"
                    className="h-9 w-24 rounded-md border border-borde bg-blanco px-3 text-sm tabular-nums aria-invalid:border-alerta"
                    value={minutos}
                    onChange={(evento) => setMinutos(evento.target.value)}
                    aria-invalid={error !== ''}
                    aria-describedby={error ? id + 'error' : undefined}
                />
                <Boton type="submit" variante="principal">Registrar sesión</Boton>
            </div>
            {error && <p id={id + 'error'} className="mt-1 text-sm text-alerta">{error}</p>}
        </form>
    );
}

export default FormularioSesion;

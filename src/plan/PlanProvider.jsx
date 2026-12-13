// Estado global del plan con useReducer: las páginas despachan acciones y el reductor
// (plan/plan.js) decide el plan nuevo. useEffect lo guarda en el navegador cada vez que cambia,
// así el plan sobrevive a una recarga (plan/persistencia.js).
import { useEffect, useMemo, useReducer } from 'react';
import { PlanContext } from './PlanContext.js';
import { guardar, leerGuardado } from './persistencia.js';
import { crearSesion, reductor } from './plan.js';

function PlanProvider({ children, almacenamiento = globalThis.localStorage }) {
    const [plan, despachar] = useReducer(reductor, almacenamiento, leerGuardado);

    useEffect(() => {
        guardar(almacenamiento, plan);
    }, [almacenamiento, plan]);

    const valor = useMemo(() => {
        const buscar = (id) => plan.entrenamientos.find((item) => item.id === id) ?? null;
        return {
            plan,
            buscar,
            agregar: (entrenamiento) => despachar({ tipo: 'agregar', entrenamiento }),
            quitar: (id) => despachar({ tipo: 'quitar', id }),
            cambiarMeta: (meta) => despachar({ tipo: 'cambiar-meta', meta }),
            eliminarSesion: (id) => despachar({ tipo: 'eliminar-sesion', id }),
            // Devuelve la sesión registrada (para confirmarla en pantalla) o null si el
            // entrenamiento ya no está en el plan.
            registrarSesion: (id, minutos) => {
                const entrenamiento = buscar(id);
                if (!entrenamiento) return null;
                const sesion = crearSesion(entrenamiento, minutos);
                despachar({ tipo: 'registrar', sesion });
                return sesion;
            },
        };
    }, [plan]);

    return <PlanContext.Provider value={valor}>{children}</PlanContext.Provider>;
}

export default PlanProvider;

// Guarda y lee el plan en el almacenamiento del navegador. Recibe el almacenamiento como
// parámetro (localStorage en la aplicación, uno simulado en las pruebas). Si el navegador lo
// bloquea, el plan funciona igual, pero dura hasta cerrar la pestaña.
import { PLAN_VACIO, leerPlan } from './plan.js';

export const CLAVE = 'pulso-austral-plan';

export function leerGuardado(almacenamiento) {
    try {
        const texto = almacenamiento?.getItem(CLAVE);
        return texto ? leerPlan(texto) : PLAN_VACIO;
    } catch {
        return PLAN_VACIO;
    }
}

// Un plan sin entrenamientos ni sesiones y con la meta inicial no se guarda: se borra lo anterior.
export function guardar(almacenamiento, plan) {
    const vacio = plan.entrenamientos.length === 0 && plan.sesiones.length === 0 && plan.meta === PLAN_VACIO.meta;
    try {
        if (vacio) almacenamiento.removeItem(CLAVE);
        else almacenamiento.setItem(CLAVE, JSON.stringify(plan));
    } catch {
        // Almacenamiento bloqueado o lleno: el plan sigue en memoria.
    }
}

// Reglas del plan de entrenamiento, como funciones puras (sin React ni almacenamiento):
//   - el reductor que aplica cada acción al plan,
//   - la validación de los minutos de una sesión y de la meta semanal,
//   - el cálculo de calorías, de la semana en curso y de los totales,
//   - la lectura segura de un plan guardado.
// El plan tiene la meta semanal (sesiones por semana), los entrenamientos elegidos y el
// historial de sesiones registradas, de la más nueva a la más antigua.

export const META_MINIMA = 1;
export const META_MAXIMA = 7;
export const MINUTOS_MINIMOS = 5;
export const MINUTOS_MAXIMOS = 240;

export const PLAN_VACIO = { meta: 3, entrenamientos: [], sesiones: [] };

// Solo dígitos: «30» sirve; «30.5», «-10», «treinta» o un campo vacío, no.
const PATRON_MINUTOS = /^\d{1,3}$/;

// Valida lo escrito en el campo de minutos. Devuelve { minutos, mensaje }: minutos es null si no sirve.
export function validarMinutos(texto) {
    const limpio = String(texto).trim();
    if (!PATRON_MINUTOS.test(limpio)) return { minutos: null, mensaje: 'Escribe los minutos con números enteros, por ejemplo 30.' };
    const minutos = Number(limpio);
    if (minutos < MINUTOS_MINIMOS || minutos > MINUTOS_MAXIMOS) {
        return { minutos: null, mensaje: 'Una sesión dura entre ' + MINUTOS_MINIMOS + ' y ' + MINUTOS_MAXIMOS + ' minutos.' };
    }
    return { minutos, mensaje: '' };
}

export const metaValida = (meta) => Number.isInteger(meta) && meta >= META_MINIMA && meta <= META_MAXIMA;
const minutosValidos = (minutos) => Number.isInteger(minutos) && minutos >= MINUTOS_MINIMOS && minutos <= MINUTOS_MAXIMOS;

// Calorías de una sesión, proporcionales a los minutos entrenados: la API GraphQL entrega las
// calorías de una sesión completa (la duración del entrenamiento).
export function caloriasDeSesion(entrenamiento, minutos) {
    return Math.round((entrenamiento.calorias * minutos) / entrenamiento.duracion);
}

// El lunes a las 00:00 de la semana de una fecha (hora local).
export function inicioDeSemana(fecha) {
    const dia = new Date(fecha);
    dia.setHours(0, 0, 0, 0);
    dia.setDate(dia.getDate() - ((dia.getDay() + 6) % 7));
    return dia;
}

// Las sesiones registradas desde el lunes de esta semana hasta el domingo.
export function sesionesDeLaSemana(sesiones, ahora = new Date()) {
    const inicio = inicioDeSemana(ahora);
    const fin = new Date(inicio);
    fin.setDate(fin.getDate() + 7);
    return sesiones.filter((sesion) => {
        const fecha = new Date(sesion.fecha);
        return fecha >= inicio && fecha < fin;
    });
}

// Totales de una lista de sesiones.
export function resumir(sesiones) {
    return sesiones.reduce(
        (total, sesion) => ({ sesiones: total.sesiones + 1, minutos: total.minutos + sesion.minutos, calorias: total.calorias + sesion.calorias }),
        { sesiones: 0, minutos: 0, calorias: 0 },
    );
}

let correlativo = 0;

// Arma una sesión nueva. La fecha se recibe como parámetro para poder probar con fechas fijas.
export function crearSesion(entrenamiento, minutos, ahora = new Date()) {
    correlativo += 1;
    return {
        id: ahora.getTime().toString(36) + '-' + correlativo,
        entrenamientoId: entrenamiento.id,
        titulo: entrenamiento.titulo,
        fecha: ahora.toISOString(),
        minutos,
        calorias: caloriasDeSesion(entrenamiento, minutos),
    };
}

// Lo que el plan guarda de un entrenamiento: lo necesario para mostrarlo y calcular calorías.
export function entradaDelPlan(ficha, detalle) {
    return { id: ficha.id, titulo: ficha.titulo, categoria: ficha.categoria, duracion: ficha.duracion, calorias: detalle.calorias };
}

// Aplica una acción al plan y devuelve el plan nuevo (sin modificar el anterior). Una acción que
// no corresponde (duplicada, con datos inválidos o desconocida) devuelve el mismo plan.
export function reductor(plan, accion) {
    switch (accion.tipo) {
        case 'agregar':
            if (plan.entrenamientos.some((item) => item.id === accion.entrenamiento.id)) return plan;
            return { ...plan, entrenamientos: [...plan.entrenamientos, accion.entrenamiento] };
        case 'quitar':
            // Las sesiones ya registradas se conservan en el historial.
            return { ...plan, entrenamientos: plan.entrenamientos.filter((item) => item.id !== accion.id) };
        case 'registrar':
            if (!minutosValidos(accion.sesion.minutos)) return plan;
            return { ...plan, sesiones: [accion.sesion, ...plan.sesiones] };
        case 'eliminar-sesion':
            return { ...plan, sesiones: plan.sesiones.filter((sesion) => sesion.id !== accion.id) };
        case 'cambiar-meta':
            return metaValida(accion.meta) ? { ...plan, meta: accion.meta } : plan;
        default:
            return plan;
    }
}

const esTexto = (valor) => typeof valor === 'string' && valor !== '';

function entradaValida(item) {
    return esTexto(item?.id) && esTexto(item.titulo) && esTexto(item.categoria) && item.duracion > 0 && item.calorias >= 0;
}

function sesionValida(sesion) {
    return esTexto(sesion?.id) && esTexto(sesion.entrenamientoId) && esTexto(sesion.titulo) && !Number.isNaN(Date.parse(sesion.fecha))
        && minutosValidos(sesion.minutos) && sesion.calorias >= 0;
}

// Lee un plan guardado como texto JSON. Lo que no tiene la forma esperada se descarta, así un
// dato dañado o de otra versión no rompe la aplicación.
export function leerPlan(texto) {
    try {
        const guardado = JSON.parse(texto);
        return {
            meta: metaValida(guardado?.meta) ? guardado.meta : PLAN_VACIO.meta,
            entrenamientos: Array.isArray(guardado?.entrenamientos) ? guardado.entrenamientos.filter(entradaValida) : [],
            sesiones: Array.isArray(guardado?.sesiones) ? guardado.sesiones.filter(sesionValida) : [],
        };
    } catch {
        return PLAN_VACIO;
    }
}

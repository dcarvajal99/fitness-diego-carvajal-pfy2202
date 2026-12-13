// Reglas y textos de los entrenamientos que se usan en varias páginas: las categorías del filtro,
// los nombres que se muestran y el formato de duraciones y ejercicios. Son funciones puras.

export const CATEGORIAS = [
    { id: 'cardio', nombre: 'Cardio' },
    { id: 'fuerza', nombre: 'Fuerza' },
    { id: 'hiit', nombre: 'HIIT' },
    { id: 'flexibilidad', nombre: 'Flexibilidad' },
];

const NIVELES = { inicial: 'Nivel inicial', intermedio: 'Nivel intermedio', avanzado: 'Nivel avanzado' };
const INTENSIDADES = { baja: 'Intensidad baja', media: 'Intensidad media', alta: 'Intensidad alta' };

export const nombreCategoria = (id) => CATEGORIAS.find((categoria) => categoria.id === id)?.nombre ?? id;
export const nombreNivel = (id) => NIVELES[id] ?? id;
export const nombreIntensidad = (id) => INTENSIDADES[id] ?? id;

// Una categoría del filtro es válida si existe; cualquier otro valor de la URL muestra todas.
export function categoriaValida(id) {
    return CATEGORIAS.some((categoria) => categoria.id === id) ? id : null;
}

// Cuántos entrenamientos hay de cada categoría, para mostrarlo en el filtro.
export function contarPorCategoria(entrenamientos) {
    const cuentas = Object.fromEntries(CATEGORIAS.map((categoria) => [categoria.id, 0]));
    entrenamientos.forEach((entrenamiento) => {
        if (entrenamiento.categoria in cuentas) cuentas[entrenamiento.categoria] += 1;
    });
    return cuentas;
}

// «1 ejercicio», «3 ejercicios»...
export function contar(cantidad, singular, plural = singular + 's') {
    return cantidad + ' ' + (cantidad === 1 ? singular : plural);
}

// 45 → «45 min»; 90 → «1 h 30 min»; 120 → «2 h».
export function formatoMinutos(minutos) {
    if (minutos < 60) return minutos + ' min';
    const horas = Math.floor(minutos / 60);
    const resto = minutos % 60;
    return horas + ' h' + (resto ? ' ' + resto + ' min' : '');
}

// 40 → «40 s»; 300 → «5 min»; 90 → «1 min 30 s».
export function formatoSegundos(segundos) {
    if (segundos < 60) return segundos + ' s';
    const minutos = Math.floor(segundos / 60);
    const resto = segundos % 60;
    return minutos + ' min' + (resto ? ' ' + resto + ' s' : '');
}

// Carga de un ejercicio: «4 × 10 repeticiones» o «8 × 20 s».
export function formatoCarga({ series, repeticiones, segundos }) {
    const unidad = repeticiones !== null ? contar(repeticiones, 'repetición', 'repeticiones') : formatoSegundos(segundos);
    return series === 1 ? unidad : series + ' × ' + unidad;
}

// Fecha y hora de una sesión: «lunes, 7 de diciembre, 19:30».
const FORMATO_FECHA = new Intl.DateTimeFormat('es-CL', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export const formatoFecha = (iso) => FORMATO_FECHA.format(new Date(iso));

// Datos de ejemplo para las pruebas: entradas del plan como las guarda la aplicación y sesiones
// con fechas relativas al momento de la prueba (una sesión de «ahora» siempre cae en la semana en
// curso, y una de hace 8 días, siempre en una semana anterior).
const DIA = 24 * 60 * 60 * 1000;

export const TREN_SUPERIOR = { id: 'tren-superior', titulo: 'Fuerza: tren superior', categoria: 'fuerza', duracion: 45, calorias: 310 };
export const TABATA = { id: 'tabata', titulo: 'Tabata de 20 minutos', categoria: 'hiit', duracion: 20, calorias: 300 };

export function sesion(entrenamiento, minutos, { id = 's-' + entrenamiento.id + '-' + minutos, haceDias = 0 } = {}) {
    return {
        id,
        entrenamientoId: entrenamiento.id,
        titulo: entrenamiento.titulo,
        fecha: new Date(Date.now() - haceDias * DIA).toISOString(),
        minutos,
        calorias: Math.round((entrenamiento.calorias * minutos) / entrenamiento.duracion),
    };
}

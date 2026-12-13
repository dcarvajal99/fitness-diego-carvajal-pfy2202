// Datos del backend simulado de Pulso Austral. La API REST entrega los entrenamientos (listado y
// ficha) y la API GraphQL, el detalle de cada uno: sus ejercicios y las calorías estimadas.
// Las calorías son una estimación para una persona de unos 70 kg.

export const ENTRENAMIENTOS = [
    {
        id: 'trote-suave', titulo: 'Trote suave continuo', duracion: 30, categoria: 'cardio', nivel: 'inicial',
        entrenador: 'Camila Rojas', equipamiento: ['Zapatillas de running'],
        descripcion: 'Trote a ritmo conversacional para construir resistencia aeróbica sin acumular fatiga. Ideal para empezar la semana o volver a entrenar.',
    },
    {
        id: 'intervalos-bicicleta', titulo: 'Intervalos en bicicleta', duracion: 40, categoria: 'cardio', nivel: 'intermedio',
        entrenador: 'Matías Fuentes', equipamiento: ['Bicicleta estática'],
        descripcion: 'Bloques de pedaleo intenso alternados con recuperación activa. Mejora la potencia y la capacidad de recuperarse entre esfuerzos.',
    },
    {
        id: 'remo-resistencia', titulo: 'Remo de resistencia', duracion: 35, categoria: 'cardio', nivel: 'avanzado',
        entrenador: 'Matías Fuentes', equipamiento: ['Máquina de remo'],
        descripcion: 'Series largas en la máquina de remo que trabajan piernas, espalda y brazos a la vez, con control de la técnica en cada palada.',
    },
    {
        id: 'tren-superior', titulo: 'Fuerza: tren superior', duracion: 45, categoria: 'fuerza', nivel: 'intermedio',
        entrenador: 'Javiera Soto', equipamiento: ['Mancuernas', 'Banco plano', 'Barra de dominadas'],
        descripcion: 'Empujes y tracciones para pecho, espalda, hombros y brazos. Se trabaja con cargas moderadas y descansos completos.',
    },
    {
        id: 'tren-inferior', titulo: 'Fuerza: tren inferior', duracion: 50, categoria: 'fuerza', nivel: 'avanzado',
        entrenador: 'Javiera Soto', equipamiento: ['Barra olímpica', 'Discos', 'Mancuernas'],
        descripcion: 'Sentadillas, peso muerto y zancadas con carga para ganar fuerza en piernas y glúteos. Requiere buena técnica previa.',
    },
    {
        id: 'peso-corporal', titulo: 'Fuerza con peso corporal', duracion: 30, categoria: 'fuerza', nivel: 'inicial',
        entrenador: 'Camila Rojas', equipamiento: ['Colchoneta'],
        descripcion: 'Circuito de fuerza sin máquinas que se puede hacer en casa: flexiones, sentadillas, puentes y planchas.',
    },
    {
        id: 'tabata', titulo: 'Tabata de 20 minutos', duracion: 20, categoria: 'hiit', nivel: 'avanzado',
        entrenador: 'Ignacio Paredes', equipamiento: ['Colchoneta', 'Cronómetro'],
        descripcion: 'Rondas de 20 segundos al máximo esfuerzo y 10 de pausa. Corto, exigente y con un gasto calórico alto.',
    },
    {
        id: 'circuito-hiit', titulo: 'Circuito HIIT', duracion: 25, categoria: 'hiit', nivel: 'intermedio',
        entrenador: 'Ignacio Paredes', equipamiento: ['Kettlebell', 'Cuerda para saltar'],
        descripcion: 'Estaciones de alta intensidad con kettlebell y cuerda. Combina trabajo cardiovascular y de fuerza en poco tiempo.',
    },
    {
        id: 'movilidad-matinal', titulo: 'Movilidad matinal', duracion: 15, categoria: 'flexibilidad', nivel: 'inicial',
        entrenador: 'Fernanda Lagos', equipamiento: ['Colchoneta'],
        descripcion: 'Secuencia corta para soltar caderas, columna y hombros al comenzar el día. No requiere experiencia previa.',
    },
    {
        id: 'yoga-recuperacion', titulo: 'Yoga de recuperación', duracion: 40, categoria: 'flexibilidad', nivel: 'inicial',
        entrenador: 'Fernanda Lagos', equipamiento: ['Colchoneta', 'Bloque de yoga'],
        descripcion: 'Posturas sostenidas y respiración para recuperarse después de los días de fuerza o de intervalos.',
    },
];

// Detalle de cada entrenamiento (API GraphQL). Cada ejercicio se cuenta en repeticiones o en
// segundos: uno de los dos campos queda en null.
const ejercicio = (id, nombre, musculo, series, repeticiones, segundos, descanso) => ({ id, nombre, musculo, series, repeticiones, segundos, descanso });

export const DETALLES = {
    'trote-suave': {
        calorias: 280, intensidad: 'baja',
        ejercicios: [
            ejercicio('ts-1', 'Caminata de calentamiento', 'Piernas', 1, null, 300, 0),
            ejercicio('ts-2', 'Trote continuo', 'Piernas', 1, null, 1200, 0),
            ejercicio('ts-3', 'Caminata de vuelta a la calma', 'Piernas', 1, null, 300, 0),
        ],
    },
    'intervalos-bicicleta': {
        calorias: 420, intensidad: 'alta',
        ejercicios: [
            ejercicio('ib-1', 'Pedaleo suave', 'Piernas', 1, null, 480, 0),
            ejercicio('ib-2', 'Intervalo intenso', 'Piernas', 8, null, 60, 120),
            ejercicio('ib-3', 'Pedaleo de recuperación', 'Piernas', 1, null, 300, 0),
        ],
    },
    'remo-resistencia': {
        calorias: 390, intensidad: 'alta',
        ejercicios: [
            ejercicio('rr-1', 'Remo suave de técnica', 'Cuerpo completo', 1, null, 300, 0),
            ejercicio('rr-2', 'Bloque de 1.000 metros', 'Cuerpo completo', 4, null, 240, 90),
            ejercicio('rr-3', 'Estiramiento de espalda', 'Espalda', 1, null, 180, 0),
        ],
    },
    'tren-superior': {
        calorias: 310, intensidad: 'media',
        ejercicios: [
            ejercicio('ts-sup-1', 'Press de banca con mancuernas', 'Pecho', 4, 10, null, 90),
            ejercicio('ts-sup-2', 'Dominadas asistidas', 'Espalda', 4, 8, null, 90),
            ejercicio('ts-sup-3', 'Press militar', 'Hombros', 3, 10, null, 75),
            ejercicio('ts-sup-4', 'Remo con mancuerna', 'Espalda', 3, 12, null, 60),
            ejercicio('ts-sup-5', 'Curl de bíceps', 'Brazos', 3, 12, null, 60),
        ],
    },
    'tren-inferior': {
        calorias: 380, intensidad: 'alta',
        ejercicios: [
            ejercicio('ti-1', 'Sentadilla con barra', 'Piernas', 5, 5, null, 150),
            ejercicio('ti-2', 'Peso muerto rumano', 'Isquiotibiales', 4, 8, null, 120),
            ejercicio('ti-3', 'Zancadas con mancuernas', 'Piernas', 3, 10, null, 90),
            ejercicio('ti-4', 'Hip thrust', 'Glúteos', 3, 12, null, 90),
            ejercicio('ti-5', 'Elevación de talones', 'Pantorrillas', 3, 15, null, 45),
        ],
    },
    'peso-corporal': {
        calorias: 220, intensidad: 'media',
        ejercicios: [
            ejercicio('pc-1', 'Flexiones de brazos', 'Pecho', 3, 12, null, 60),
            ejercicio('pc-2', 'Sentadillas', 'Piernas', 3, 15, null, 60),
            ejercicio('pc-3', 'Puente de glúteos', 'Glúteos', 3, 15, null, 45),
            ejercicio('pc-4', 'Plancha frontal', 'Abdomen', 3, null, 40, 45),
        ],
    },
    tabata: {
        calorias: 300, intensidad: 'alta',
        ejercicios: [
            ejercicio('tb-1', 'Burpees', 'Cuerpo completo', 8, null, 20, 10),
            ejercicio('tb-2', 'Escaladores', 'Abdomen', 8, null, 20, 10),
            ejercicio('tb-3', 'Sentadillas con salto', 'Piernas', 8, null, 20, 10),
        ],
    },
    'circuito-hiit': {
        calorias: 330, intensidad: 'alta',
        ejercicios: [
            ejercicio('ch-1', 'Swing con kettlebell', 'Cadena posterior', 4, 15, null, 30),
            ejercicio('ch-2', 'Saltos de cuerda', 'Piernas', 4, null, 45, 30),
            ejercicio('ch-3', 'Goblet squat', 'Piernas', 4, 12, null, 30),
            ejercicio('ch-4', 'Plancha con toque de hombros', 'Abdomen', 4, 20, null, 30),
        ],
    },
    'movilidad-matinal': {
        calorias: 60, intensidad: 'baja',
        ejercicios: [
            ejercicio('mm-1', 'Gato y vaca', 'Columna', 2, 10, null, 0),
            ejercicio('mm-2', 'Apertura de cadera', 'Cadera', 2, 8, null, 0),
            ejercicio('mm-3', 'Círculos de hombros', 'Hombros', 2, 12, null, 0),
            ejercicio('mm-4', 'Postura del niño', 'Espalda', 1, null, 60, 0),
        ],
    },
    'yoga-recuperacion': {
        calorias: 150, intensidad: 'baja',
        ejercicios: [
            ejercicio('yr-1', 'Saludo al sol', 'Cuerpo completo', 3, 1, null, 30),
            ejercicio('yr-2', 'Paloma', 'Cadera', 2, null, 90, 15),
            ejercicio('yr-3', 'Pinza sentada', 'Isquiotibiales', 2, null, 60, 15),
            ejercicio('yr-4', 'Torsión supina', 'Columna', 2, null, 60, 15),
            ejercicio('yr-5', 'Respiración guiada', 'Respiración', 1, null, 300, 0),
        ],
    },
};

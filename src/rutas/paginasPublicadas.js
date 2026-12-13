// Páginas que GitHub Pages debe servir con estado 200 al abrirlas directo o recargarlas.
// vite.config.js copia index.html con cada uno de estos nombres. Es una lista propia de la
// construcción: no importa los datos del servidor simulado. Las pruebas de pruebas/rutas.test.jsx
// avisan si deja de coincidir con las rutas o con los entrenamientos del mock.

export const PAGINAS_FIJAS = ['mi-plan'];

export const ENTRENAMIENTOS_PUBLICADOS = [
    'trote-suave', 'intervalos-bicicleta', 'remo-resistencia', 'tren-superior', 'tren-inferior',
    'peso-corporal', 'tabata', 'circuito-hiit', 'movilidad-matinal', 'yoga-recuperacion',
];

export const PAGINAS_PUBLICADAS = [...PAGINAS_FIJAS, ...ENTRENAMIENTOS_PUBLICADOS.map((id) => 'entrenamientos/' + id)];

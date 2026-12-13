// Revisa la versión publicada (dist/) después de `npm run build`: el panel de pruebas y la
// simulación de fallas del servidor son herramientas de desarrollo y no deben llegar a GitHub
// Pages. Si alguno de estos textos aparece en los archivos compilados, la construcción falla.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const CARPETA = 'dist/assets';
const PROHIBIDOS = [
    'pulso-austral-simulacion', // Clave del modo del servidor simulado (herramientas/simulacion.js)
    'Probar el servidor simulado', // Título del panel de pruebas (herramientas/PanelPruebas.jsx)
    'Error del servidor', // Uno de los modos de falla
];

const archivos = readdirSync(CARPETA).filter((nombre) => nombre.endsWith('.js'));
const hallazgos = [];
for (const nombre of archivos) {
    const contenido = readFileSync(join(CARPETA, nombre), 'utf8');
    for (const texto of PROHIBIDOS) {
        if (contenido.includes(texto)) hallazgos.push(nombre + ': «' + texto + '»');
    }
}

if (hallazgos.length > 0) {
    console.error('La versión publicada incluye herramientas de prueba:\n  ' + hallazgos.join('\n  '));
    process.exit(1);
}
console.log('Versión publicada revisada: ' + archivos.length + ' archivos JavaScript sin herramientas de prueba.');

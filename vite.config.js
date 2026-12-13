import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { PAGINAS_PUBLICADAS } from './src/rutas/paginasPublicadas.js';

const BASE = '/fitness-diego-carvajal-pfy2202/';

// GitHub Pages no conoce las rutas de React Router: al recargar /entrenamientos/trote-suave busca
// un archivo con ese nombre. Para cada página de PAGINAS_PUBLICADAS se copia index.html como
// <ruta>.html, que Pages sirve con estado 200, y React Router dibuja la página que corresponde.
// La copia 404.html atiende todo lo demás: responde 404, pero carga la misma aplicación y
// React Router muestra su página no encontrada.
function copiarRutas() {
    return {
        name: 'copiar-rutas',
        apply: 'build',
        writeBundle(opciones) {
            const indice = join(opciones.dir, 'index.html');
            for (const ruta of [...PAGINAS_PUBLICADAS, '404']) {
                const destino = join(opciones.dir, ruta + '.html');
                mkdirSync(dirname(destino), { recursive: true });
                copyFileSync(indice, destino);
            }
        },
    };
}

export default defineConfig(({ mode }) => {
    // VITE_HERRAMIENTAS viene de .env.development (npm run dev) y .env.e2e (Cypress). Se fija como
    // texto en el código: en la versión publicada vale 'inactivas', la condición de main.jsx
    // queda siempre falsa y el compilador elimina el panel de pruebas y la simulación de fallas
    // (scripts/revisar-publicacion.js lo comprueba después de cada `npm run build`).
    const { VITE_HERRAMIENTAS = 'inactivas' } = loadEnv(mode, process.cwd(), 'VITE_');
    return {
        // GitHub Pages publica el repositorio en esta subcarpeta; App.jsx usa la misma base para React Router.
        base: BASE,
        plugins: [react(), tailwindcss(), copiarRutas()],
        define: { 'import.meta.env.VITE_HERRAMIENTAS': JSON.stringify(VITE_HERRAMIENTAS) },
        // Apollo Client con la librería graphql (unos 650 kB sin comprimir) y MSW con el esquema
        // GraphQL simulado (unos 450 kB) son los dos archivos grandes; se aceptan sin advertencia.
        build: { chunkSizeWarningLimit: 700 },
        // Las pruebas unitarias las corre Jest (jest.config.js), no Vite.
    };
});

// Configuración de Cypress para las pruebas E2E (cypress/e2e). Por defecto prueba la compilación
// para Cypress que sirve `npm run e2e:servidor` (igual a la publicada, más el panel que simula
// fallas del servidor), en la misma subcarpeta que GitHub Pages. Los flujos que no necesitan el
// panel también corren contra el sitio publicado:
//   CYPRESS_BASE_URL=https://dcarvajal99.github.io/fitness-diego-carvajal-pfy2202/ npx cypress run --spec "cypress/e2e/[1235]-*.cy.js"
import { defineConfig } from 'cypress';

export default defineConfig({
    e2e: {
        baseUrl: 'http://localhost:4185/fitness-diego-carvajal-pfy2202/',
        specPattern: 'cypress/e2e/**/*.cy.js',
        supportFile: 'cypress/support/e2e.js',
        viewportWidth: 1280,
        viewportHeight: 800,
        // Las capturas de cada paso importante quedan en cypress/screenshots (evidencia de la entrega).
        screenshotsFolder: 'cypress/screenshots',
        video: false,
        // Margen para la primera carga: el Service Worker de MSW se instala antes de la primera consulta.
        defaultCommandTimeout: 8000,
    },
});

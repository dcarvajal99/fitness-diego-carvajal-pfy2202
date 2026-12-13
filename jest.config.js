// Configuración de Jest: pruebas unitarias y de componentes (React Testing Library) con las
// respuestas del backend simuladas por MSW. `npm test` las corre; `npm run test:cobertura`
// además mide la cobertura y falla si baja del 90% en sentencias, funciones, líneas o ramas:
// una prueba que se borra o una rama nueva sin probar hace fallar la suite.
export default {
    // Entorno jsdom con fetch, Request y Response de Node: el que recomienda MSW para Jest.
    testEnvironment: 'jest-fixed-jsdom',
    testMatch: ['<rootDir>/pruebas/**/*.test.{js,jsx}'],
    // Antes de cada archivo: jest-dom (toBeInTheDocument...) y el servidor MSW compartido.
    setupFilesAfterEnv: ['<rootDir>/pruebas/configuracion.js'],
    // Jest no transforma node_modules, pero algunas dependencias de MSW solo se publican como
    // módulos ESM: esas sí pasan por Babel.
    transform: { '\\.m?jsx?$': 'babel-jest' },
    transformIgnorePatterns: ['/node_modules/(?!(rettime|until-async|@open-draft/deferred-promise)/)'],
    // Las hojas de estilo no se prueban: se reemplazan por un objeto vacío.
    moduleNameMapper: { '\\.css$': 'identity-obj-proxy' },
    collectCoverageFrom: [
        'src/**/*.{js,jsx}',
        // Arranque del navegador: registra el Service Worker, crea el enrutador y monta React; no corre en Node.
        '!src/main.jsx',
        '!src/mocks/browser.js',
    ],
    coverageDirectory: 'cobertura',
    coverageReporters: ['text', 'text-summary', 'html', 'json-summary'],
    coverageThreshold: {
        global: { statements: 90, branches: 90, functions: 90, lines: 90 },
    },
};

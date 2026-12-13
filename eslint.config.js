// ESLint: revisa que el código siga las mismas reglas en todo el proyecto (npm run lint, que
// falla también con advertencias). Cada grupo de archivos tiene las reglas que le corresponden:
//   - Todo: las reglas recomendadas de JavaScript y algunas propias del proyecto.
//   - src/: además, las reglas de los hooks de React, la recarga en caliente de Vite y una regla
//     que impide que la aplicación importe el servidor simulado o las herramientas de prueba.
//   - pruebas/: las globales y reglas de Jest y de React Testing Library, sin esperas fijas.
//   - cypress/: las globales y reglas de Cypress (cy, describe, it).
import js from '@eslint/js';
import pluginCypress from 'eslint-plugin-cypress';
import jest from 'eslint-plugin-jest';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import testingLibrary from 'eslint-plugin-testing-library';
import globals from 'globals';

export default [
    // Archivos generados o de terceros: no se revisan.
    { ignores: ['dist/', 'dist-e2e/', 'cobertura/', 'public/mockServiceWorker.js', 'cypress/screenshots/', 'cypress/videos/'] },

    js.configs.recommended,
    {
        files: ['**/*.{js,jsx}'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: globals.browser,
            parserOptions: { ecmaFeatures: { jsx: true } },
        },
        rules: {
            // Una variable que no se usa es casi siempre un error; `_` marca las que se ignoran a propósito.
            'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
            eqeqeq: ['error', 'always'],
            'prefer-const': 'error',
            'no-var': 'error',
            // Un console.log olvidado no debe llegar a la versión publicada.
            'no-console': ['error', { allow: ['error'] }],
            // Los comentarios empiezan con mayúscula (la regla del ejemplo de la guía de ESLint).
            'capitalized-comments': ['error', 'always', { ignoreConsecutiveComments: true, ignorePattern: 'eslint|istanbul' }],
        },
    },

    {
        files: ['src/**/*.{js,jsx}'],
        ...reactHooks.configs.flat.recommended,
    },
    {
        // El árbol de rutas exporta datos, no un componente: la regla de recarga en caliente no aplica.
        files: ['src/**/*.jsx'],
        ignores: ['src/rutas/rutas.jsx', 'src/main.jsx'],
        ...reactRefresh.configs.vite,
    },
    {
        // La aplicación no conoce el servidor simulado ni las herramientas de prueba: solo main.jsx
        // los conecta. Así una importación de prueba no puede colarse en la versión publicada.
        files: ['src/**/*.{js,jsx}'],
        ignores: ['src/main.jsx', 'src/mocks/**', 'src/herramientas/**'],
        rules: {
            'no-restricted-imports': ['error', {
                paths: [{ name: 'msw', message: 'MSW es parte del servidor simulado: úsalo solo en src/mocks o src/herramientas.' }],
                patterns: [{
                    group: ['**/mocks/*', '**/herramientas/*', 'msw/*'],
                    message: 'La aplicación no importa el servidor simulado ni las herramientas de prueba: main.jsx los conecta.',
                }],
            }],
        },
    },

    {
        files: ['pruebas/**/*.{js,jsx}'],
        ...jest.configs['flat/recommended'],
        languageOptions: { globals: { ...globals.jest, ...globals.node } },
        rules: {
            ...jest.configs['flat/recommended'].rules,
            // Las pruebas no esperan tiempos fijos: dependen de lo que aparece en pantalla (findBy,
            // waitFor) o de temporizadores simulados (jest.useFakeTimers), nunca del reloj del equipo.
            'no-restricted-syntax': ['error', {
                selector: "CallExpression[callee.name='setTimeout']",
                message: 'Sin esperas fijas en las pruebas: usa findBy, waitFor o jest.useFakeTimers().',
            }],
            'jest/no-disabled-tests': 'error',
            'jest/no-focused-tests': 'error',
        },
    },
    {
        files: ['pruebas/**/*.test.jsx'],
        ...testingLibrary.configs['flat/react'],
    },

    {
        files: ['cypress/**/*.js'],
        ...pluginCypress.configs.recommended,
    },

    // Archivos de configuración y scripts que corren en Node.
    { files: ['*.config.js', 'scripts/**/*.js'], languageOptions: { globals: globals.node }, rules: { 'no-console': 'off' } },
    { files: ['babel.config.cjs'], languageOptions: { sourceType: 'commonjs', globals: globals.node } },
];

// Babel solo lo usa Jest (babel-jest) para entender JSX y los módulos de las pruebas; el sitio
// lo compila Vite con su propio plugin.
//
// Jest no conoce `import.meta.env`, que Vite reemplaza al compilar. Este pequeño plugin hace lo
// mismo en las pruebas: cambia `import.meta.env` por un objeto con los mismos datos. Las
// herramientas de prueba quedan activas, como en `npm run dev`, para poder probarlas.
const BASE_URL = '/fitness-diego-carvajal-pfy2202/';

function reemplazarImportMetaEnv({ types: t }) {
    return {
        name: 'reemplazar-import-meta-env',
        visitor: {
            MemberExpression(ruta) {
                const { object, property } = ruta.node;
                const esImportMeta = t.isMetaProperty(object) && object.meta.name === 'import' && object.property.name === 'meta';
                if (esImportMeta && t.isIdentifier(property, { name: 'env' })) {
                    ruta.replaceWith(t.valueToNode({ BASE_URL, MODE: 'test', DEV: false, PROD: false, VITE_HERRAMIENTAS: 'activas' }));
                }
            },
        },
    };
}

module.exports = {
    presets: [
        ['@babel/preset-env', { targets: { node: 'current' } }],
        ['@babel/preset-react', { runtime: 'automatic' }],
    ],
    plugins: [reemplazarImportMetaEnv],
};

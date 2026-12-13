// Casos N: navegación. Comprueba qué ruta atiende cada dirección con matchRoutes sobre el mismo
// árbol de rutas que usa la aplicación (src/rutas/rutas.jsx), sin dibujar páginas, y que las
// páginas publicadas coincidan con las rutas y con los entrenamientos del servidor simulado.
// Ver pruebas/matriz-de-casos.md.
import { matchRoutes } from 'react-router';
import { ENTRENAMIENTOS } from '../src/mocks/datos.js';
import { ENTRENAMIENTOS_PUBLICADOS, PAGINAS_FIJAS, PAGINAS_PUBLICADAS } from '../src/rutas/paginasPublicadas.js';
import { rutas } from '../src/rutas/rutas.jsx';

function resolver(direccion) {
    const ultima = matchRoutes(rutas, direccion).at(-1);
    return { ruta: ultima.route.index ? '(índice)' : ultima.route.path, parametros: ultima.params };
}

describe('Navegación', () => {
    test('N1 el inicio muestra los entrenamientos y /mi-plan el plan', () => {
        expect(resolver('/').ruta).toBe('(índice)');
        expect(resolver('/mi-plan').ruta).toBe('mi-plan');
    });

    test('N2 la ruta dinámica entrega el id del entrenamiento', () => {
        expect(resolver('/entrenamientos/tabata')).toEqual({ ruta: 'entrenamientos/:id', parametros: { id: 'tabata' } });
    });

    test('N3 las direcciones que no existen caen en la página no encontrada', () => {
        expect(resolver('/rutinas').ruta).toBe('*');
        expect(resolver('/entrenamientos').ruta).toBe('*');
        expect(resolver('/entrenamientos/tabata/extra').ruta).toBe('*');
    });

    test('N4 todas las páginas cuelgan de la plantilla común', () => {
        ['/', '/mi-plan', '/entrenamientos/tabata', '/otra'].forEach((direccion) => {
            expect(matchRoutes(rutas, direccion)[0].route).toBe(rutas[0]);
        });
    });

    test('N5 se publica una página por cada ruta fija y cada entrenamiento del servidor simulado', () => {
        PAGINAS_FIJAS.forEach((pagina) => expect(resolver('/' + pagina).ruta).toBe(pagina));
        expect([...ENTRENAMIENTOS_PUBLICADOS].sort()).toEqual(ENTRENAMIENTOS.map((entrenamiento) => entrenamiento.id).sort());
        PAGINAS_PUBLICADAS.forEach((pagina) => expect(resolver('/' + pagina).ruta).not.toBe('*'));
    });
});

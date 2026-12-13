// Casos F: textos y filtros de los entrenamientos (src/utilidades/entrenamientos.js).
// Ver pruebas/matriz-de-casos.md.
import {
    categoriaValida, contar, contarPorCategoria, formatoCarga, formatoFecha, formatoMinutos, formatoSegundos,
    nombreCategoria, nombreIntensidad, nombreNivel,
} from '../src/utilidades/entrenamientos.js';

describe('Formato y filtros', () => {
    test('F1 duraciones en minutos y horas', () => {
        expect(formatoMinutos(45)).toBe('45 min');
        expect(formatoMinutos(60)).toBe('1 h');
        expect(formatoMinutos(95)).toBe('1 h 35 min');
    });

    test('F2 tiempos de ejercicio en segundos y minutos', () => {
        expect(formatoSegundos(40)).toBe('40 s');
        expect(formatoSegundos(300)).toBe('5 min');
        expect(formatoSegundos(90)).toBe('1 min 30 s');
    });

    test('F3 la carga de un ejercicio, en repeticiones o en segundos', () => {
        expect(formatoCarga({ series: 4, repeticiones: 10, segundos: null })).toBe('4 × 10 repeticiones');
        expect(formatoCarga({ series: 3, repeticiones: 1, segundos: null })).toBe('3 × 1 repetición');
        expect(formatoCarga({ series: 8, repeticiones: null, segundos: 20 })).toBe('8 × 20 s');
        expect(formatoCarga({ series: 1, repeticiones: null, segundos: 1200 })).toBe('20 min');
    });

    test('F4 nombres para mostrar; un valor desconocido se muestra tal cual', () => {
        expect([nombreCategoria('hiit'), nombreNivel('avanzado'), nombreIntensidad('alta')]).toEqual(['HIIT', 'Nivel avanzado', 'Intensidad alta']);
        expect([nombreCategoria('pilates'), nombreNivel('experto'), nombreIntensidad('extrema')]).toEqual(['pilates', 'experto', 'extrema']);
    });

    test('F5 solo las categorías conocidas filtran el listado', () => {
        expect(categoriaValida('fuerza')).toBe('fuerza');
        expect(categoriaValida('pilates')).toBeNull();
        expect(categoriaValida(null)).toBeNull();
    });

    test('F6 cuenta los entrenamientos de cada categoría, sin contar las desconocidas', () => {
        const lista = [{ categoria: 'fuerza' }, { categoria: 'fuerza' }, { categoria: 'hiit' }, { categoria: 'pilates' }];
        expect(contarPorCategoria(lista)).toEqual({ cardio: 0, fuerza: 2, hiit: 1, flexibilidad: 0 });
    });

    test('F7 singular y plural, y la fecha de una sesión en español', () => {
        expect(contar(1, 'sesión', 'sesiones')).toBe('1 sesión');
        expect(contar(3, 'ejercicio')).toBe('3 ejercicios');
        expect(formatoFecha(new Date(2026, 11, 9, 18, 30).toISOString())).toMatch(/miércoles, 9 de diciembre.*18:30/);
    });
});

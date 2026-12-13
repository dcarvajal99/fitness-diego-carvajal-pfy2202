// Casos P: las reglas del plan como funciones puras (src/plan/plan.js), sin React ni navegador:
// validación de minutos y meta, calorías, semana en curso, totales, reductor y lectura de un plan
// guardado. Las fechas se pasan como parámetro, así ninguna prueba depende del día en que corre.
// Ver pruebas/matriz-de-casos.md.
import {
    PLAN_VACIO, caloriasDeSesion, crearSesion, entradaDelPlan, inicioDeSemana, leerPlan, metaValida,
    reductor, resumir, sesionesDeLaSemana, validarMinutos,
} from '../src/plan/plan.js';
import { TABATA, TREN_SUPERIOR, sesion } from './datos-de-prueba.js';

// Fechas fijas en hora local: el miércoles 9 de diciembre de 2026 a las 18:00.
const MIERCOLES = new Date(2026, 11, 9, 18, 0);

describe('Validación', () => {
    test.each([
        ['30', 30], [' 45 ', 45], ['5', 5], ['240', 240],
    ])('P1 «%s» son %i minutos válidos', (texto, minutos) => {
        expect(validarMinutos(texto)).toEqual({ minutos, mensaje: '' });
    });

    test.each(['', 'treinta', '30.5', '-10', '1000'])('P2 «%s» no es un número entero de minutos', (texto) => {
        expect(validarMinutos(texto)).toEqual({ minutos: null, mensaje: 'Escribe los minutos con números enteros, por ejemplo 30.' });
    });

    test.each(['0', '4', '241', '999'])('P3 %s minutos quedan fuera del rango de una sesión', (texto) => {
        expect(validarMinutos(texto)).toEqual({ minutos: null, mensaje: 'Una sesión dura entre 5 y 240 minutos.' });
    });

    test('P4 la meta semanal es un entero de 1 a 7', () => {
        expect([1, 4, 7].every(metaValida)).toBe(true);
        expect([0, 8, 2.5, '3', null].some(metaValida)).toBe(false);
    });
});

describe('Cálculos', () => {
    test('P5 las calorías son proporcionales a los minutos entrenados', () => {
        expect(caloriasDeSesion(TREN_SUPERIOR, 45)).toBe(310);
        expect(caloriasDeSesion(TREN_SUPERIOR, 30)).toBe(207);
        expect(caloriasDeSesion(TABATA, 10)).toBe(150);
    });

    test('P6 la semana empieza el lunes a las 00:00, también si hoy es domingo', () => {
        expect(inicioDeSemana(MIERCOLES)).toEqual(new Date(2026, 11, 7, 0, 0));
        expect(inicioDeSemana(new Date(2026, 11, 13, 23, 59))).toEqual(new Date(2026, 11, 7, 0, 0));
        expect(inicioDeSemana(new Date(2026, 11, 7, 0, 0))).toEqual(new Date(2026, 11, 7, 0, 0));
    });

    test('P7 solo cuentan las sesiones de lunes a domingo de la semana en curso', () => {
        const sesiones = [
            { id: 'domingo-anterior', fecha: new Date(2026, 11, 6, 23, 59).toISOString() },
            { id: 'lunes', fecha: new Date(2026, 11, 7, 0, 0).toISOString() },
            { id: 'domingo', fecha: new Date(2026, 11, 13, 23, 59).toISOString() },
            { id: 'lunes-siguiente', fecha: new Date(2026, 11, 14, 0, 0).toISOString() },
        ];
        expect(sesionesDeLaSemana(sesiones, MIERCOLES).map((item) => item.id)).toEqual(['lunes', 'domingo']);
    });

    test('P8 resumir suma sesiones, minutos y calorías', () => {
        expect(resumir([])).toEqual({ sesiones: 0, minutos: 0, calorias: 0 });
        expect(resumir([sesion(TREN_SUPERIOR, 45), sesion(TABATA, 20)])).toEqual({ sesiones: 2, minutos: 65, calorias: 610 });
    });

    test('P9 una sesión nueva lleva la fecha, los minutos y sus calorías, con un id distinto cada vez', () => {
        const primera = crearSesion(TABATA, 10, MIERCOLES);
        const segunda = crearSesion(TABATA, 10, MIERCOLES);
        expect(primera).toMatchObject({ entrenamientoId: 'tabata', titulo: 'Tabata de 20 minutos', fecha: MIERCOLES.toISOString(), minutos: 10, calorias: 150 });
        expect(primera.id).not.toBe(segunda.id);
    });

    test('P10 el plan guarda de un entrenamiento su ficha REST y las calorías de GraphQL', () => {
        const ficha = { ...TABATA, nivel: 'avanzado', descripcion: '…', calorias: undefined };
        expect(entradaDelPlan(ficha, { calorias: 300, ejercicios: [] })).toEqual(TABATA);
    });
});

describe('Reductor del plan', () => {
    test('P11 agregar suma el entrenamiento una sola vez', () => {
        const conUno = reductor(PLAN_VACIO, { tipo: 'agregar', entrenamiento: TABATA });
        expect(conUno.entrenamientos).toEqual([TABATA]);
        expect(reductor(conUno, { tipo: 'agregar', entrenamiento: TABATA })).toBe(conUno);
        expect(PLAN_VACIO.entrenamientos).toEqual([]); // El plan anterior no cambia
    });

    test('P12 quitar un entrenamiento conserva sus sesiones en el historial', () => {
        const plan = { ...PLAN_VACIO, entrenamientos: [TABATA, TREN_SUPERIOR], sesiones: [sesion(TABATA, 20)] };
        const resultado = reductor(plan, { tipo: 'quitar', id: 'tabata' });
        expect(resultado.entrenamientos).toEqual([TREN_SUPERIOR]);
        expect(resultado.sesiones).toHaveLength(1);
    });

    test('P13 registrar pone la sesión primero; con minutos inválidos no cambia nada', () => {
        const antigua = sesion(TABATA, 20, { haceDias: 2 });
        const plan = { ...PLAN_VACIO, sesiones: [antigua] };
        const nueva = sesion(TABATA, 15);
        expect(reductor(plan, { tipo: 'registrar', sesion: nueva }).sesiones).toEqual([nueva, antigua]);
        expect(reductor(plan, { tipo: 'registrar', sesion: { ...nueva, minutos: 1 } })).toBe(plan);
    });

    test('P14 eliminar una sesión deja las demás', () => {
        const plan = { ...PLAN_VACIO, sesiones: [sesion(TABATA, 20, { id: 'a' }), sesion(TABATA, 10, { id: 'b' })] };
        expect(reductor(plan, { tipo: 'eliminar-sesion', id: 'a' }).sesiones.map((item) => item.id)).toEqual(['b']);
    });

    test('P15 la meta cambia solo a un valor válido', () => {
        expect(reductor(PLAN_VACIO, { tipo: 'cambiar-meta', meta: 5 }).meta).toBe(5);
        expect(reductor(PLAN_VACIO, { tipo: 'cambiar-meta', meta: 9 })).toBe(PLAN_VACIO);
    });

    test('P16 una acción desconocida devuelve el mismo plan', () => {
        expect(reductor(PLAN_VACIO, { tipo: 'borrar-todo' })).toBe(PLAN_VACIO);
    });
});

describe('Lectura de un plan guardado', () => {
    test('P17 un plan válido se lee completo', () => {
        const plan = { meta: 4, entrenamientos: [TABATA], sesiones: [sesion(TABATA, 20)] };
        expect(leerPlan(JSON.stringify(plan))).toEqual(plan);
    });

    test('P18 se descartan las partes dañadas y se conserva lo demás', () => {
        const guardado = {
            meta: 12,
            entrenamientos: [TABATA, { id: 'sin-titulo', duracion: 30 }, null],
            sesiones: [sesion(TABATA, 20), { ...sesion(TABATA, 10), fecha: 'ayer' }, { ...sesion(TABATA, 10), minutos: 0 }],
        };
        expect(leerPlan(JSON.stringify(guardado))).toEqual({ meta: 3, entrenamientos: [TABATA], sesiones: [guardado.sesiones[0]] });
    });

    test('P19 un texto que no es JSON o no tiene la forma esperada da un plan vacío', () => {
        expect(leerPlan('{roto')).toBe(PLAN_VACIO);
        expect(leerPlan('"hola"')).toEqual(PLAN_VACIO);
        expect(leerPlan('null')).toEqual(PLAN_VACIO);
    });
});

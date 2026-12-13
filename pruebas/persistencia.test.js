// Casos S: guardar y leer el plan en el almacenamiento del navegador (src/plan/persistencia.js).
// El almacenamiento se recibe como parámetro: aquí se usa uno simulado, incluso uno que falla
// como cuando el navegador lo bloquea. Ver pruebas/matriz-de-casos.md.
import { CLAVE, guardar, leerGuardado } from '../src/plan/persistencia.js';
import { PLAN_VACIO } from '../src/plan/plan.js';
import { TABATA } from './datos-de-prueba.js';

function almacenamientoSimulado(inicial = {}) {
    const datos = { ...inicial };
    return {
        datos,
        getItem: jest.fn((clave) => datos[clave] ?? null),
        setItem: jest.fn((clave, valor) => (datos[clave] = valor)),
        removeItem: jest.fn((clave) => delete datos[clave]),
    };
}

const bloqueado = {
    getItem: () => { throw new Error('SecurityError'); },
    setItem: () => { throw new Error('QuotaExceededError'); },
    removeItem: () => { throw new Error('SecurityError'); },
};

describe('Persistencia del plan', () => {
    test('S1 sin nada guardado, o sin almacenamiento, el plan parte vacío', () => {
        expect(leerGuardado(almacenamientoSimulado())).toBe(PLAN_VACIO);
        expect(leerGuardado(undefined)).toBe(PLAN_VACIO);
    });

    test('S2 un plan guardado se recupera', () => {
        const plan = { meta: 5, entrenamientos: [TABATA], sesiones: [] };
        expect(leerGuardado(almacenamientoSimulado({ [CLAVE]: JSON.stringify(plan) }))).toEqual(plan);
    });

    test('S3 un plan con contenido se guarda y uno vacío borra lo guardado', () => {
        const almacenamiento = almacenamientoSimulado();
        guardar(almacenamiento, { ...PLAN_VACIO, entrenamientos: [TABATA] });
        expect(JSON.parse(almacenamiento.datos[CLAVE]).entrenamientos).toEqual([TABATA]);
        guardar(almacenamiento, PLAN_VACIO);
        expect(almacenamiento.removeItem).toHaveBeenCalledWith(CLAVE);
        expect(almacenamiento.datos[CLAVE]).toBeUndefined();
    });

    test('S4 cambiar solo la meta también se guarda', () => {
        const almacenamiento = almacenamientoSimulado();
        guardar(almacenamiento, { ...PLAN_VACIO, meta: 6 });
        expect(JSON.parse(almacenamiento.datos[CLAVE]).meta).toBe(6);
    });

    test('S5 con el almacenamiento bloqueado, leer y guardar no rompen la aplicación', () => {
        expect(leerGuardado(bloqueado)).toBe(PLAN_VACIO);
        expect(() => guardar(bloqueado, { ...PLAN_VACIO, entrenamientos: [TABATA] })).not.toThrow();
        expect(() => guardar(bloqueado, PLAN_VACIO)).not.toThrow();
    });
});

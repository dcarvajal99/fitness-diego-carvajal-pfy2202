// Casos G: la API GraphQL del detalle de un entrenamiento, consultada con el mismo cliente de
// Apollo que usa la aplicación (graphql/cliente.js) contra los handlers de MSW, y la traducción
// de sus errores al ErrorApi que entiende la interfaz (graphql/errores.js). Ver pruebas/matriz-de-casos.md.
import { gql } from '@apollo/client';
import { graphql, HttpResponse } from 'msw';
import { ErrorApi } from '../src/api/cliente.js';
import { crearClienteGraphQL } from '../src/graphql/cliente.js';
import { aErrorApi } from '../src/graphql/errores.js';
import { DETALLE_ENTRENAMIENTO } from '../src/graphql/operaciones.js';
import { cambiarSimulacion } from '../src/herramientas/simulacion.js';
import { ejecutar } from '../src/mocks/esquema.js';
import { servidor } from './servidor.js';

// Consulta el detalle y devuelve el error de Apollo ya traducido (o null si salió bien).
async function errorAlConsultar(id = 'tabata', consulta = DETALLE_ENTRENAMIENTO) {
    try {
        await crearClienteGraphQL().query({ query: consulta, variables: { id } });
        return null;
    } catch (error) {
        return aErrorApi(error);
    }
}

describe('API GraphQL del detalle', () => {
    test('G1 DetalleEntrenamiento trae los ejercicios, las calorías y la intensidad', async () => {
        const { data } = await crearClienteGraphQL().query({ query: DETALLE_ENTRENAMIENTO, variables: { id: 'peso-corporal' } });
        const detalle = data.detalleEntrenamiento;
        expect(detalle).toMatchObject({ id: 'peso-corporal', calorias: 220, intensidad: 'media' });
        expect(detalle.ejercicios).toHaveLength(4);
        expect(detalle.ejercicios[0]).toMatchObject({ nombre: 'Flexiones de brazos', series: 3, repeticiones: 12, segundos: null, descanso: 60 });
        expect(detalle.ejercicios[3]).toMatchObject({ nombre: 'Plancha frontal', repeticiones: null, segundos: 40 });
    });

    test('G2 el servidor responde solo los campos pedidos', async () => {
        const resultado = await ejecutar('query { detalleEntrenamiento(id: "tabata") { calorias } }');
        expect(resultado).toEqual({ data: { detalleEntrenamiento: { calorias: 300 } } });
    });

    test('G3 un entrenamiento inexistente es un error GraphQL con el código NOT_FOUND', async () => {
        const error = await errorAlConsultar('maraton-lunar');
        expect(error).toBeInstanceOf(ErrorApi);
        expect(error).toMatchObject({ tipo: 'no-encontrado', message: 'No existe el entrenamiento «maraton-lunar».' });
    });

    test('G4 una consulta mal escrita la rechaza el esquema', async () => {
        const consulta = gql`query Mala($id: ID!) { detalleEntrenamiento(id: $id) { kilometros } }`;
        expect(await errorAlConsultar('tabata', consulta)).toMatchObject({ tipo: 'consulta' });
    });
});

describe('Errores de las peticiones GraphQL', () => {
    test('G5 con el servidor en error, el 500 es un error del servidor', async () => {
        cambiarSimulacion('error');
        expect(await errorAlConsultar()).toMatchObject({ tipo: 'servidor', estado: 500 });
    });

    test('G6 sin conexión, el error es de red', async () => {
        cambiarSimulacion('sin-conexion');
        expect(await errorAlConsultar()).toMatchObject({ tipo: 'red' });
    });

    test('G7 un 404 o un 400 del servicio GraphQL se distinguen de un 500', async () => {
        servidor.use(graphql.operation(() => new HttpResponse('No existe', { status: 404, headers: { 'Content-Type': 'text/plain' } })));
        expect(await errorAlConsultar()).toMatchObject({ tipo: 'no-encontrado', estado: 404 });
        servidor.resetHandlers(graphql.operation(() => new HttpResponse('Mal formada', { status: 400, headers: { 'Content-Type': 'text/plain' } })));
        expect(await errorAlConsultar()).toMatchObject({ tipo: 'respuesta', estado: 400 });
    });

    test('G8 una respuesta 200 que no es JSON es un error de respuesta', async () => {
        servidor.use(graphql.operation(() => new HttpResponse('<html>', { status: 200, headers: { 'Content-Type': 'application/json' } })));
        expect(await errorAlConsultar()).toMatchObject({ tipo: 'respuesta' });
    });

    test('G9 la traducción deja pasar los ErrorApi y convierte lo desconocido en error de red', () => {
        const propio = new ErrorApi('tiempo', 'Tardó demasiado.');
        expect(aErrorApi(null)).toBeNull();
        expect(aErrorApi(propio)).toBe(propio);
        expect(aErrorApi(new TypeError('Failed to fetch'))).toMatchObject({ tipo: 'red' });
    });
});

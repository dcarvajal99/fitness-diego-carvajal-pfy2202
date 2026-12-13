// API GraphQL simulada: un esquema real (con tipos, argumentos y validación) que se ejecuta con
// la librería `graphql` dentro del handler de MSW. Así el servidor responde solo los campos que
// pide cada consulta, rechaza las consultas mal escritas y devuelve errores con formato GraphQL.
import { GraphQLError, buildSchema, graphql } from 'graphql';
import { DETALLES, ENTRENAMIENTOS } from './datos.js';

export const ESQUEMA = buildSchema(`
  "Un ejercicio del entrenamiento. Se cuenta en repeticiones o en segundos (el otro campo es null)."
  type Ejercicio {
    id: ID!
    nombre: String!
    musculo: String!
    series: Int!
    repeticiones: Int
    segundos: Int
    "Segundos de pausa entre series."
    descanso: Int!
  }

  "Detalle de un entrenamiento: sus ejercicios y las calorías estimadas de una sesión completa."
  type DetalleEntrenamiento {
    id: ID!
    calorias: Int!
    intensidad: String!
    ejercicios: [Ejercicio!]!
  }

  type Query {
    detalleEntrenamiento(id: ID!): DetalleEntrenamiento!
  }
`);

const RESOLVERS = {
    detalleEntrenamiento: ({ id }) => {
        if (!ENTRENAMIENTOS.some((entrenamiento) => entrenamiento.id === id)) {
            // Con un código en `extensions`, el cliente distingue este caso (graphql/errores.js).
            throw new GraphQLError('No existe el entrenamiento «' + id + '».', { extensions: { code: 'NOT_FOUND' } });
        }
        return { id, ...DETALLES[id] };
    },
};

// Ejecuta una operación como lo haría un servidor GraphQL: { data, errors }.
export function ejecutar(consulta, variables) {
    return graphql({ schema: ESQUEMA, source: consulta, rootValue: RESOLVERS, variableValues: variables });
}

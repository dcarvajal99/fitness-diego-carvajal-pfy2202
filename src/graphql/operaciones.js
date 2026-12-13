// Operaciones GraphQL de la aplicación. La consulta pide exactamente los campos que muestra la
// página de un entrenamiento.
import { gql } from '@apollo/client';

export const DETALLE_ENTRENAMIENTO = gql`
  query DetalleEntrenamiento($id: ID!) {
    detalleEntrenamiento(id: $id) {
      id
      calorias
      intensidad
      ejercicios {
        id
        nombre
        musculo
        series
        repeticiones
        segundos
        descanso
      }
    }
  }
`;

// Detalle de un entrenamiento desde la API GraphQL (ejercicios, calorías e intensidad), con
// useQuery de Apollo. Devuelve la misma forma que useConsulta (REST), así la página trata igual
// la carga y los errores: { datos, cargando, error, respaldo, recargar }.
// - Con `null` no consulta nada: la página pasa el id recién cuando la ficha REST confirmó que el
//   entrenamiento existe, así un entrenamiento inexistente no genera una consulta GraphQL.
// - Apollo guarda la respuesta en su caché: volver a la página no repite la consulta.
// - Si el componente se va antes de la respuesta, Apollo cancela la petición.
import { useQuery } from '@apollo/client/react';
import { aErrorApi } from '../graphql/errores.js';
import { DETALLE_ENTRENAMIENTO } from '../graphql/operaciones.js';

export function useDetalleEntrenamiento(id) {
    const { data, loading, error, refetch } = useQuery(DETALLE_ENTRENAMIENTO, { variables: { id }, skip: !id });
    const errorApi = aErrorApi(error);
    return {
        datos: data?.detalleEntrenamiento ?? null,
        cargando: loading,
        error: errorApi,
        respaldo: Boolean(errorApi && data),
        // Vuelve a pedir al servidor; el error, si lo hay, ya queda en `error`.
        recargar: () => refetch().catch(() => {}),
    };
}

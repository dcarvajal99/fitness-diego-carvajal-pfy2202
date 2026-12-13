// Cantidad de peticiones de red en curso (REST y GraphQL). useSyncExternalStore vuelve a dibujar
// el componente cada vez que empieza o termina una petición (api/actividad.js).
import { useSyncExternalStore } from 'react';
import { peticionesEnCurso, suscribirActividad } from '../api/actividad.js';

export function usePeticionesEnCurso() {
    return useSyncExternalStore(suscribirActividad, peticionesEnCurso);
}

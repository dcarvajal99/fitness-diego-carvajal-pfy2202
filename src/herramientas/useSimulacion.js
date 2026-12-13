// El modo del servidor simulado como estado de React: el panel se vuelve a dibujar cuando cambia.
import { useSyncExternalStore } from 'react';
import { obtenerSimulacion, suscribirSimulacion } from './simulacion.js';

export function useSimulacion() {
    return useSyncExternalStore(suscribirSimulacion, obtenerSimulacion);
}

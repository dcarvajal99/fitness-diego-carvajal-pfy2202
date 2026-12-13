// Espacio de la plantilla para las herramientas de desarrollo (el panel del servidor simulado).
// main.jsx entrega el panel solo cuando VITE_HERRAMIENTAS vale 'activas'; en la versión
// publicada el valor es null y el pie no muestra nada. Así la aplicación no importa ninguna
// herramienta de prueba (eslint.config.js lo impide).
import { createContext } from 'react';

export const EspacioHerramientas = createContext(null);

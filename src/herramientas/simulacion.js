// Herramienta de prueba: cambia cómo responde el servidor simulado para ver cómo reacciona la
// interfaz ante una red lenta, un error 500, una caída de la conexión o un servidor que no
// contesta. Solo existe en desarrollo (npm run dev), en Jest y en la compilación de Cypress:
// main.jsx la conecta cuando VITE_HERRAMIENTAS vale 'activas', y la versión publicada no la incluye.
//
// No modifica los handlers del backend simulado: antepone handlers de falla con `use()` sobre el
// Service Worker (navegador) o el servidor de Node (Jest). En el modo normal no hay ninguno.
// El modo se recuerda en sessionStorage: sobrevive a una recarga, pero no a cerrar la pestaña.
import { delay, graphql, http, HttpResponse } from 'msw';

export const MODOS = [
    { id: 'normal', nombre: 'Normal', detalle: 'Responde en menos de medio segundo.' },
    { id: 'lento', nombre: 'Red lenta', detalle: 'Cada respuesta tarda 3 segundos más.' },
    { id: 'error', nombre: 'Error del servidor', detalle: 'Responde 500 a todas las peticiones.' },
    { id: 'sin-conexion', nombre: 'Sin conexión', detalle: 'La petición falla antes de llegar al servidor.' },
    { id: 'sin-respuesta', nombre: 'Sin respuesta', detalle: 'El servidor nunca contesta; el cliente se rinde a los 8 segundos.' },
];

export const RETARDO_LENTO = 3000;
export const CLAVE = 'pulso-austral-simulacion';

let objetivo = null; // Service Worker o servidor de Node de MSW
const oyentes = new Set();
// El modo guardado se lee al cargar el módulo, no al conectar: el panel puede dibujarse antes de
// que main.jsx termine de conectar la simulación al Service Worker, y debe partir con el modo real.
let modo = leerGuardado();

// Respuestas de falla de cada modo, para la API REST y la GraphQL. Una respuesta que no devuelve
// nada (red lenta) deja pasar la petición al handler normal después de esperar.
export function handlersDelModo(nuevo) {
    const responder = {
        normal: null,
        lento: async () => {
            await delay(RETARDO_LENTO);
        },
        // En GraphQL va en texto plano: un cuerpo JSON con `errors` se leería como error de la
        // consulta, y aquí se simula una falla del servidor. Con el encabezado escrito a mano, MSW
        // no lo cambia por el tipo de respuesta GraphQL.
        error: () => new HttpResponse('Error interno del servidor.', { status: 500, headers: { 'Content-Type': 'text/plain' } }),
        'sin-conexion': () => HttpResponse.error(),
        'sin-respuesta': async () => {
            await delay('infinite');
        },
    }[nuevo];
    return responder ? [http.all('*/api/*', responder), graphql.link('*/graphql').operation(responder)] : [];
}

// Conecta la simulación al Service Worker o al servidor de MSW y aplica el modo guardado.
export function conectarSimulacion(nuevoObjetivo) {
    objetivo = nuevoObjetivo;
    aplicar(leerGuardado());
}

export function obtenerSimulacion() {
    return modo;
}

export function cambiarSimulacion(nuevo) {
    if (!MODOS.some((item) => item.id === nuevo)) return;
    try {
        globalThis.sessionStorage?.setItem(CLAVE, nuevo);
    } catch {
        // Almacenamiento bloqueado: el modo dura hasta recargar.
    }
    aplicar(nuevo);
}

// Para useSyncExternalStore: avisa a React cada vez que cambia el modo.
export function suscribirSimulacion(avisar) {
    oyentes.add(avisar);
    return () => oyentes.delete(avisar);
}

function aplicar(nuevo) {
    modo = nuevo;
    objetivo?.resetHandlers();
    const fallas = handlersDelModo(nuevo);
    if (fallas.length > 0) objetivo?.use(...fallas);
    oyentes.forEach((avisar) => avisar());
}

function leerGuardado() {
    try {
        const guardado = globalThis.sessionStorage?.getItem(CLAVE);
        return MODOS.some((item) => item.id === guardado) ? guardado : 'normal';
    } catch {
        return 'normal';
    }
}

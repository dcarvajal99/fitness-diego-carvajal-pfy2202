// Comandos propios de las pruebas E2E. Cypress borra el almacenamiento del navegador antes de
// cada prueba, así que cada una parte sin plan guardado y con el servidor simulado normal.

// Abre una página del sitio. Opciones:
//   modo: condición del servidor simulado (normal, lento, error, sin-conexion, sin-respuesta), como
//         si se hubiera elegido en el panel de pruebas antes de entrar. Solo tiene efecto en la
//         compilación para Cypress; la versión publicada no trae el panel.
//   plan: un plan ya guardado en el navegador, como si viniera de una visita anterior.
//   noExiste: la dirección no existe a propósito. GitHub Pages la responde con estado 404 (y carga
//         igual la aplicación, que muestra su página no encontrada); sin esta opción, Cypress falla
//         ante cualquier 404, que es lo que se quiere en las demás páginas.
Cypress.Commands.add('visitar', (ruta, { modo = 'normal', plan, noExiste = false } = {}) => {
    cy.visit(ruta, {
        failOnStatusCode: !noExiste,
        onBeforeLoad(ventana) {
            ventana.sessionStorage.setItem('pulso-austral-simulacion', modo);
            if (plan) ventana.localStorage.setItem('pulso-austral-plan', JSON.stringify({ meta: 3, entrenamientos: [], sesiones: [], ...plan }));
        },
        // Sin barras de desplazamiento en las capturas de evidencia (la página se desplaza igual).
        onLoad(ventana) {
            ventana.document.documentElement.style.scrollbarWidth = 'none';
        },
    });
});

// La tarjeta (de un entrenamiento del listado o del plan) que contiene un texto.
Cypress.Commands.add('tarjeta', (texto) => cy.contains('article', texto));

// El plan guardado en el navegador.
Cypress.Commands.add('planGuardado', () => cy.window().then((ventana) => JSON.parse(ventana.localStorage.getItem('pulso-austral-plan'))));

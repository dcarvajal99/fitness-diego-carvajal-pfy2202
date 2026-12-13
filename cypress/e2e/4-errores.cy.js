// Flujo 4: el servidor falla. La persona ve qué falló y se recupera con «Reintentar». El modo del
// servidor se cambia desde el panel de pruebas del pie de página, como lo haría a mano. El panel
// solo existe en la compilación para Cypress (npm run e2e:servidor), no en la versión publicada.
describe('Errores y reintento', () => {
    it('X5 con el servidor en error avisa el 500 de la ficha, sin pedir los ejercicios, y «Reintentar» recupera todo', () => {
        cy.visitar('');
        cy.contains('10 entrenamientos');
        cy.contains('summary', 'Probar el servidor simulado').click();
        cy.contains('label', 'Error del servidor').click();
        cy.contains('summary', 'Probar el servidor simulado: Error del servidor');

        cy.tarjeta('Circuito HIIT').contains('a', 'Ver ejercicios').click();
        cy.get('[role="alert"]').should('have.length', 1)
            .and('contain', 'Ficha del entrenamiento · API REST').and('contain', '(500)');
        cy.contains('h2', 'Ejercicios').should('not.exist');
        cy.screenshot('07-error-servidor', { capture: 'viewport' });

        cy.contains('label', 'Normal').click();
        cy.get('[role="alert"]').contains('button', 'Reintentar').click();
        cy.get('[role="alert"]').should('not.exist');
        cy.contains('h1', 'Circuito HIIT');
        cy.contains('4 ejercicios · ≈ 330 kcal por sesión');
    });

    it('X6 sin conexión explica que es un problema de red y se recupera al volver la conexión', () => {
        cy.visitar('', { modo: 'sin-conexion' });
        cy.get('[role="alert"]').should('contain', 'Sin conexión con el servidor');
        cy.get('article').should('not.exist');
        cy.contains('label', 'Normal').click();
        cy.get('[role="alert"]').contains('button', 'Reintentar').click();
        cy.contains('10 entrenamientos');
    });
});

// Flujo 2: ver el detalle de un entrenamiento. Desde el listado se abre uno; la página junta la
// ficha de la API REST con los ejercicios y las calorías de la API GraphQL.
describe('Detalle de un entrenamiento', () => {
    it('X2 desde el listado abre la ficha (REST) y los ejercicios con calorías (GraphQL)', () => {
        cy.visitar('');
        cy.tarjeta('Fuerza: tren superior').contains('a', 'Ver ejercicios').click();

        cy.location('pathname').should('match', /\/entrenamientos\/tren-superior$/);
        cy.contains('h1', 'Fuerza: tren superior');
        cy.contains('Fuerza · 45 min · Nivel intermedio');
        cy.contains('dd', 'Javiera Soto');
        cy.get('[aria-label="Equipamiento"] li').should('have.length', 3);

        cy.contains('5 ejercicios · ≈ 310 kcal por sesión · Intensidad media');
        cy.get('ol[aria-label="Ejercicios"] > li').should('have.length', 5).first()
            .should('contain', 'Press de banca con mancuernas').and('contain', '4 × 10 repeticiones');
        cy.title().should('eq', 'Fuerza: tren superior | Pulso Austral');
        cy.screenshot('04-detalle', { capture: 'viewport' });
    });
});

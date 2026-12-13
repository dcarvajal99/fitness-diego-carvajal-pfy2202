// Flujo 1: explorar los entrenamientos. La persona entra al sitio, filtra por categoría y vuelve
// atrás con el navegador; el filtro vive en la URL.
describe('Explorar los entrenamientos', () => {
    it('X1 lista los 10 entrenamientos, filtra por categoría y el botón Atrás recupera el filtro', () => {
        cy.visitar('');
        cy.contains('h1', 'Entrenamientos');
        cy.contains('10 entrenamientos');
        cy.get('article').should('have.length', 10);
        cy.screenshot('02-listado', { capture: 'viewport' });

        cy.get('[aria-label="Categoría"]').contains('button', 'HIIT').click();
        cy.contains('2 entrenamientos de HIIT');
        cy.location('search').should('eq', '?categoria=hiit');
        cy.get('article').should('have.length', 2).and('contain', 'Tabata de 20 minutos').and('contain', 'Circuito HIIT');

        cy.get('[aria-label="Categoría"]').contains('button', 'Flexibilidad').click();
        cy.contains('2 entrenamientos de Flexibilidad');
        cy.screenshot('03-filtro-flexibilidad', { capture: 'viewport' });

        cy.go('back');
        cy.contains('2 entrenamientos de HIIT');
        cy.get('[aria-label="Categoría"]').contains('button', 'HIIT').should('have.attr', 'aria-pressed', 'true');
    });
});

// Flujo 5: direcciones que no existen y navegación en un teléfono.
describe('Rutas de error y navegación', () => {
    it('X7 un entrenamiento inexistente muestra el 404 sin ejercicios ni reintento, y vuelve al listado', () => {
        cy.visitar('entrenamientos/maraton-lunar', { noExiste: true });
        cy.contains('h1', 'Entrenamiento no encontrado');
        cy.contains('No existe el entrenamiento «maraton-lunar».');
        cy.contains('button', 'Reintentar').should('not.exist');
        cy.contains('h2', 'Ejercicios').should('not.exist');
        cy.screenshot('08-entrenamiento-inexistente', { capture: 'viewport' });
        cy.contains('a', 'Ver todos los entrenamientos').click();
        cy.contains('10 entrenamientos');
    });

    it('X8 una dirección que no existe ofrece volver; en el teléfono el menú lleva a Mi plan', () => {
        cy.viewport(390, 844);
        cy.visitar('rutinas', { noExiste: true });
        cy.contains('h1', 'Página no encontrada');
        cy.contains('code', '/rutinas');
        cy.contains('a', 'Ver los entrenamientos').click();
        cy.contains('10 entrenamientos');
        cy.screenshot('09-telefono', { capture: 'viewport' });

        cy.contains('nav[aria-label="Menú principal"] a', 'Mi plan').click();
        cy.contains('Tu plan está vacío.');
        cy.go('back');
        cy.contains('10 entrenamientos');
    });
});

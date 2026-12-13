// Flujo 3: armar y seguir el plan. La persona agrega un entrenamiento, registra sesiones (primero
// con un valor inválido), revisa su avance semanal en Mi plan y el plan sobrevive a una recarga.
// Reemplaza lo escrito en el campo de minutos (dos comandos: Cypress no encadena después de clear).
function escribirMinutos(texto) {
    cy.get('input[inputmode="numeric"]').clear();
    cy.get('input[inputmode="numeric"]').type(texto);
}

describe('Plan de entrenamiento', () => {
    it('X3 agrega un entrenamiento, registra una sesión y ve su avance en Mi plan, también tras recargar', () => {
        cy.visitar('entrenamientos/tabata');
        cy.contains('8 × 20 s');
        cy.contains('button', 'Agregar a mi plan').click();
        cy.contains('Agregaste «Tabata de 20 minutos» a tu plan.');
        cy.contains('nav[aria-label="Menú principal"] a', 'Mi plan').should('contain', '1');

        // Un valor inválido se explica junto al campo y no registra nada
        escribirMinutos('veinte');
        cy.contains('button', 'Registrar sesión').click();
        cy.contains('Escribe los minutos con números enteros, por ejemplo 30.');
        cy.get('input[inputmode="numeric"]').should('have.attr', 'aria-invalid', 'true').and('have.focus');

        escribirMinutos('15');
        cy.contains('button', 'Registrar sesión').click();
        cy.contains('Registraste 15 min de «Tabata de 20 minutos» (≈ 225 kcal).');
        cy.screenshot('05-sesion-registrada', { capture: 'viewport' });

        cy.contains('a', 'Ver mi plan').click();
        cy.contains('h1', 'Mi plan');
        cy.contains('1 de 3 sesiones');
        cy.get('[aria-label="Meta semanal"]').contains('button', '2').click();
        cy.contains('1 de 2 sesiones');
        cy.screenshot('06-mi-plan', { capture: 'viewport' });

        cy.reload();
        cy.contains('1 de 2 sesiones');
        cy.get('ol[aria-label="Sesiones registradas"] li').should('have.length', 1).and('contain', '15 min · ≈ 225 kcal');
    });

    it('X4 desde Mi plan registra otra sesión hasta cumplir la meta y elimina una del historial', () => {
        const tabata = { id: 'tabata', titulo: 'Tabata de 20 minutos', categoria: 'hiit', duracion: 20, calorias: 300 };
        cy.visitar('mi-plan', { plan: { meta: 1, entrenamientos: [tabata] } });
        cy.contains('0 de 1 sesión');
        cy.tarjeta('Tabata de 20 minutos').contains('button', 'Registrar sesión').click();
        cy.contains('Cumpliste tu meta de la semana.');
        cy.get('[role="progressbar"]').should('have.attr', 'aria-valuenow', '1');

        cy.get('ol[aria-label="Sesiones registradas"]').contains('button', 'Eliminar').click();
        cy.contains('Eliminaste la sesión de «Tabata de 20 minutos».');
        cy.focused().should('contain', 'Historial de sesiones');
        cy.contains('Todavía no registras sesiones.');
        cy.planGuardado().its('sesiones').should('have.length', 0);
    });
});

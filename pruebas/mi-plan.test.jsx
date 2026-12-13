// Casos M: Mi plan, el seguimiento de la persona: meta semanal, avance de la semana, registro de
// sesiones desde la lista del plan, historial y foco después de quitar o eliminar. El plan parte
// guardado en el navegador, como si viniera de una visita anterior. Ver pruebas/matriz-de-casos.md.
import { screen, within } from '@testing-library/react';
import { TABATA, TREN_SUPERIOR, sesion } from './datos-de-prueba.js';
import { dibujarSitio, planGuardado } from './sitio.jsx';

const progreso = () => screen.getByRole('progressbar', { name: 'Avance de la meta semanal' });
const meta = () => screen.getByRole('group', { name: 'Meta semanal' });

describe('Mi plan', () => {
    test('M1 sin entrenamientos ni sesiones explica cómo empezar', async () => {
        const { usuario, enrutador } = dibujarSitio('/mi-plan');
        expect(await screen.findByText('Tu plan está vacío.')).toBeInTheDocument();
        expect(document.title).toBe('Mi plan | Pulso Austral');
        await usuario.click(screen.getByRole('link', { name: 'Ver entrenamientos' }));
        expect(enrutador.state.location.pathname).toBe('/');
    });

    test('M2 muestra el avance de la semana frente a la meta y los totales', async () => {
        dibujarSitio('/mi-plan', {
            plan: {
                meta: 3,
                entrenamientos: [TREN_SUPERIOR, TABATA],
                // Dos sesiones de esta semana y una de hace 8 días (otra semana).
                sesiones: [sesion(TABATA, 20, { id: 'a' }), sesion(TREN_SUPERIOR, 30, { id: 'b' }), sesion(TREN_SUPERIOR, 45, { id: 'c', haceDias: 8 })],
            },
        });
        expect(await screen.findByText('2 de 3 sesiones')).toBeInTheDocument();
        expect(screen.getByText(/Te falta 1 sesión para tu meta/)).toBeInTheDocument();
        expect(progreso()).toHaveAttribute('aria-valuenow', '2');
        expect(screen.getByText('50 min')).toBeInTheDocument();
        expect(screen.getByText('≈ 507 kcal')).toBeInTheDocument();
        expect(screen.getByText('3 sesiones')).toBeInTheDocument();
        expect(within(screen.getByRole('list', { name: 'Sesiones registradas' })).getAllByRole('listitem')).toHaveLength(3);
    });

    test('M3 cambiar la meta semanal se refleja en el avance y queda guardada', async () => {
        const { usuario } = dibujarSitio('/mi-plan', { plan: { entrenamientos: [TABATA], sesiones: [sesion(TABATA, 20)] } });
        await usuario.click(await within(await screen.findByRole('group', { name: 'Meta semanal' })).findByRole('button', { name: '1' }));
        expect(within(meta()).getByRole('button', { name: '1' })).toHaveAttribute('aria-pressed', 'true');
        expect(screen.getByText(/Cumpliste tu meta de la semana/)).toBeInTheDocument();
        expect(progreso()).toHaveAttribute('aria-valuemax', '1');
        expect(planGuardado().meta).toBe(1);
    });

    test('M4 registrar una sesión desde el plan la suma al avance y al historial', async () => {
        const { usuario } = dibujarSitio('/mi-plan', { plan: { entrenamientos: [TREN_SUPERIOR] } });
        const tarjeta = await screen.findByRole('article', { name: 'Fuerza: tren superior' });
        expect(screen.getByText('Todavía no registras sesiones.')).toBeInTheDocument();
        await usuario.click(within(tarjeta).getByRole('button', { name: 'Registrar sesión' }));

        expect(screen.getByText('Registraste 45 min de «Fuerza: tren superior» (≈ 310 kcal).')).toBeInTheDocument();
        expect(screen.getByText('1 de 3 sesiones')).toBeInTheDocument();
        expect(within(tarjeta).getByText(/· 1 sesión$/)).toBeInTheDocument();
        expect(within(screen.getByRole('list', { name: 'Sesiones registradas' })).getByText('Fuerza: tren superior')).toBeInTheDocument();

        await usuario.click(screen.getByRole('button', { name: 'Cerrar' }));
        expect(screen.queryByText(/Registraste 45 min/)).not.toBeInTheDocument();
    });

    test('M5 quitar un entrenamiento deja sus sesiones y lleva el foco al título de la sección', async () => {
        const { usuario } = dibujarSitio('/mi-plan', { plan: { entrenamientos: [TABATA], sesiones: [sesion(TABATA, 20)] } });
        await usuario.click(await screen.findByRole('button', { name: 'Quitar Tabata de 20 minutos del plan' }));
        expect(screen.getByText('Quitaste «Tabata de 20 minutos». Sus sesiones siguen en el historial.')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Entrenamientos del plan' })).toHaveFocus();
        expect(screen.getByText(/No tienes entrenamientos en el plan/)).toBeInTheDocument();
        expect(within(screen.getByRole('list', { name: 'Sesiones registradas' })).getAllByRole('listitem')).toHaveLength(1);
        expect(screen.getByRole('link', { name: 'Mi plan' })).toBeInTheDocument(); // El menú ya no cuenta entrenamientos
    });

    test('M6 eliminar una sesión la saca del historial y del avance, y el foco vuelve al historial', async () => {
        const { usuario } = dibujarSitio('/mi-plan', { plan: { entrenamientos: [TABATA], sesiones: [sesion(TABATA, 20, { id: 'a' }), sesion(TABATA, 10, { id: 'b' })] } });
        const historial = await screen.findByRole('list', { name: 'Sesiones registradas' });
        await usuario.click(within(historial).getAllByRole('button', { name: /^Eliminar la sesión de Tabata de 20 minutos del/ })[0]);
        expect(screen.getByText('Eliminaste la sesión de «Tabata de 20 minutos».')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Historial de sesiones' })).toHaveFocus();
        expect(within(historial).getAllByRole('listitem')).toHaveLength(1);
        expect(screen.getByText('1 de 3 sesiones')).toBeInTheDocument();
        expect(screen.getByText(/Te faltan 2 sesiones para tu meta/)).toBeInTheDocument();
        expect(planGuardado().sesiones.map((item) => item.id)).toEqual(['b']);
    });

    test('M7 con más sesiones que la meta, la barra queda llena en el máximo', async () => {
        const sesiones = [1, 2, 3, 4].map((numero) => sesion(TABATA, 20, { id: 's' + numero }));
        dibujarSitio('/mi-plan', { plan: { meta: 2, entrenamientos: [TABATA], sesiones } });
        expect(await screen.findByText('4 de 2 sesiones')).toBeInTheDocument();
        expect(progreso()).toHaveAttribute('aria-valuenow', '2');
    });
});

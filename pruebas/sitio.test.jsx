// Casos K: el sitio completo y sus piezas comunes con React Testing Library: navegación por el
// menú, foco y título al cambiar de página, página no encontrada, indicador de actividad, espacio
// de herramientas y los componentes de carga y error. Ver pruebas/matriz-de-casos.md.
import { act, render, screen, within } from '@testing-library/react';
import { http } from 'msw';
import { ErrorApi } from '../src/api/cliente.js';
import CargandoPagina from '../src/componentes/CargandoPagina.jsx';
import MensajeError from '../src/componentes/MensajeError.jsx';
import { usePlan } from '../src/plan/PlanContext.js';
import { servidor } from './servidor.js';
import { dibujarSitio } from './sitio.jsx';

describe('El sitio completo', () => {
    test('K1 el menú navega sin recargar, mueve el foco al contenido y cambia el título', async () => {
        const { usuario, enrutador } = dibujarSitio('/');
        await screen.findByText('10 entrenamientos');
        const menu = screen.getByRole('navigation', { name: 'Menú principal' });
        await usuario.click(within(menu).getByRole('link', { name: 'Mi plan' }));
        expect(await screen.findByRole('heading', { level: 1, name: 'Mi plan' })).toBeInTheDocument();
        expect(enrutador.state.location.pathname).toBe('/mi-plan');
        expect(screen.getByRole('main')).toHaveFocus();
        expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
        expect(within(menu).getByRole('link', { name: 'Mi plan' })).toHaveAttribute('aria-current', 'page');
    });

    test('K2 «Entrenamientos» queda marcado también en el detalle, y la ruta de navegación vuelve al listado', async () => {
        const { usuario } = dibujarSitio('/entrenamientos/yoga-recuperacion');
        expect(await screen.findByRole('heading', { level: 1, name: 'Yoga de recuperación' })).toBeInTheDocument();
        const menu = screen.getByRole('navigation', { name: 'Menú principal' });
        expect(within(menu).getByRole('link', { name: 'Entrenamientos' })).toHaveClass('text-acento');

        await usuario.click(within(screen.getByRole('navigation', { name: 'Ruta de navegación' })).getByRole('link', { name: 'Entrenamientos' }));
        expect(await screen.findByText('10 entrenamientos')).toBeInTheDocument();
    });

    test('K3 desde una dirección que no existe se puede volver a la página anterior', async () => {
        const { usuario } = dibujarSitio(['/mi-plan', '/rutinas/semana']);
        expect(await screen.findByRole('heading', { level: 1, name: 'Página no encontrada' })).toBeInTheDocument();
        expect(screen.getByText('/rutinas/semana')).toBeInTheDocument();
        await usuario.click(screen.getByRole('button', { name: 'Volver a la página anterior' }));
        expect(await screen.findByRole('heading', { level: 1, name: 'Mi plan' })).toBeInTheDocument();
    });

    test('K4 si se llega directo a una dirección inexistente, solo se ofrece ir a los entrenamientos', async () => {
        const { usuario } = dibujarSitio('/rutinas');
        expect(await screen.findByRole('heading', { level: 1, name: 'Página no encontrada' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Volver a la página anterior' })).not.toBeInTheDocument();
        await usuario.click(screen.getByRole('link', { name: 'Ver los entrenamientos' }));
        expect(await screen.findByText('10 entrenamientos')).toBeInTheDocument();
    });

    test('K5 mientras hay peticiones en curso, la cabecera lo anuncia', async () => {
        let liberar;
        servidor.use(http.get('*/api/entrenamientos', () => new Promise((resolver) => (liberar = resolver))));
        dibujarSitio('/');
        expect(await screen.findByText('Consultando el servidor…')).toBeInTheDocument();
        liberar();
        expect(await screen.findByText('10 entrenamientos')).toBeInTheDocument();
        expect(screen.queryByText('Consultando el servidor…')).not.toBeInTheDocument();
    });

    test('K6 el pie muestra lo que llegue al espacio de herramientas, y nada si no llega nada', async () => {
        const { unmount } = dibujarSitio('/mi-plan', { herramientas: <p>Herramienta de prueba</p> });
        expect(await screen.findByText('Herramienta de prueba')).toBeInTheDocument();
        unmount();
        dibujarSitio('/mi-plan');
        expect(await screen.findByRole('heading', { level: 1, name: 'Mi plan' })).toBeInTheDocument();
        expect(screen.queryByText('Herramienta de prueba')).not.toBeInTheDocument();
    });

    test('K7 usar el plan fuera de su proveedor es un error claro', () => {
        function SinProveedor() {
            usePlan();
            return null;
        }
        jest.spyOn(console, 'error').mockImplementation(() => {});
        expect(() => render(<SinProveedor />)).toThrow('usePlan() debe usarse dentro de <PlanProvider>');
        console.error.mockRestore();
    });
});

describe('Componentes de carga y error', () => {
    test('K8 si la página tarda, el aviso de carga ofrece recargar (temporizadores simulados)', () => {
        jest.useFakeTimers();
        render(<CargandoPagina />);
        expect(screen.getByText('Cargando…')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Recargar la página' })).not.toBeInTheDocument();
        act(() => jest.advanceTimersByTime(6000));
        expect(screen.getByRole('button', { name: 'Recargar la página' })).toBeInTheDocument();
        jest.useRealTimers();
    });

    test.each([
        ['red', 'Sin conexión con el servidor', true],
        ['tiempo', 'El servidor tarda demasiado', true],
        ['respuesta', 'No pudimos leer la respuesta', true],
        ['consulta', 'La consulta no se pudo completar', true],
        ['no-encontrado', 'No encontramos lo que buscas', false],
        ['otro', 'No pudimos leer la respuesta', true],
    ])('K9 un error de tipo «%s» se explica como «%s»', (tipo, titulo, reintenta) => {
        render(<MensajeError error={new ErrorApi(tipo, 'Detalle.')} onReintentar={() => {}} />);
        expect(screen.getByRole('alert')).toHaveTextContent(titulo);
        expect(Boolean(screen.queryByRole('button', { name: 'Reintentar' }))).toBe(reintenta);
    });
});

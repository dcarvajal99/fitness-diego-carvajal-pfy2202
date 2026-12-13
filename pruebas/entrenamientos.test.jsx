// Casos L: la página de inicio con el listado de entrenamientos (API REST), dibujada con React
// Testing Library dentro del sitio completo. La persona filtra por categoría con clics de
// user-event y la prueba revisa lo que aparece en pantalla y en la URL. Ver pruebas/matriz-de-casos.md.
import { screen, within } from '@testing-library/react';
import { cambiarSimulacion } from '../src/herramientas/simulacion.js';
import { TABATA } from './datos-de-prueba.js';
import { dibujarSitio } from './sitio.jsx';

const tarjetas = () => screen.getAllByRole('article');
const titulosVisibles = () => tarjetas().map((tarjeta) => within(tarjeta).getByRole('heading').textContent);

describe('Listado de entrenamientos', () => {
    test('L1 mientras carga muestra un aviso y después las 10 tarjetas con duración y nivel', async () => {
        dibujarSitio('/');
        expect(await screen.findByRole('heading', { name: 'Entrenamientos', level: 1 })).toBeInTheDocument();
        expect(screen.getByText('Cargando entrenamientos…')).toBeInTheDocument();
        expect(await screen.findByText('10 entrenamientos')).toBeInTheDocument();
        expect(tarjetas()).toHaveLength(10);
        expect(within(tarjetas()[6]).getByText('20 min · Nivel avanzado')).toBeInTheDocument();
        expect(document.title).toBe('Entrenamientos | Pulso Austral');
    });

    test('L2 filtrar por categoría cambia la lista, la cantidad y la URL', async () => {
        const { usuario, enrutador } = dibujarSitio('/');
        await screen.findByText('10 entrenamientos');
        const filtro = screen.getByRole('group', { name: 'Categoría' });

        await usuario.click(within(filtro).getByRole('button', { name: /Fuerza/ }));
        expect(screen.getByText('3 entrenamientos de Fuerza')).toBeInTheDocument();
        expect(titulosVisibles()).toEqual(['Fuerza: tren superior', 'Fuerza: tren inferior', 'Fuerza con peso corporal']);
        expect(within(filtro).getByRole('button', { name: /Fuerza/ })).toHaveAttribute('aria-pressed', 'true');
        expect(enrutador.state.location.search).toBe('?categoria=fuerza');

        await usuario.click(within(filtro).getByRole('button', { name: /Todas/ }));
        expect(screen.getByText('10 entrenamientos')).toBeInTheDocument();
        expect(enrutador.state.location.search).toBe('');
    });

    test('L3 un enlace con la categoría abre el listado ya filtrado', async () => {
        dibujarSitio('/?categoria=flexibilidad');
        expect(await screen.findByText('2 entrenamientos de Flexibilidad')).toBeInTheDocument();
        expect(titulosVisibles()).toEqual(['Movilidad matinal', 'Yoga de recuperación']);
    });

    test('L4 una categoría que no existe en la URL muestra todos los entrenamientos', async () => {
        dibujarSitio('/?categoria=pilates');
        expect(await screen.findByText('10 entrenamientos')).toBeInTheDocument();
        expect(within(screen.getByRole('group', { name: 'Categoría' })).getByRole('button', { name: /Todas/ })).toHaveAttribute('aria-pressed', 'true');
    });

    test('L5 si el servidor falla, avisa con el código y «Reintentar» recupera el listado', async () => {
        cambiarSimulacion('error');
        const { usuario } = dibujarSitio('/');
        const alerta = await screen.findByRole('alert');
        expect(alerta).toHaveTextContent('El servidor tuvo un problema');
        expect(alerta).toHaveTextContent('(500)');
        expect(screen.queryAllByRole('article')).toHaveLength(0);

        cambiarSimulacion('normal');
        await usuario.click(within(alerta).getByRole('button', { name: 'Reintentar' }));
        expect(await screen.findByText('10 entrenamientos')).toBeInTheDocument();
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    test('L6 si falla al actualizar, el aviso aparece junto a los datos que ya se veían', async () => {
        const { usuario } = dibujarSitio('/');
        await screen.findByText('10 entrenamientos');
        cambiarSimulacion('sin-conexion');
        await usuario.click(screen.getByRole('button', { name: 'Actualizar' }));
        const alerta = await screen.findByRole('alert');
        expect(alerta).toHaveTextContent('Sin conexión con el servidor');
        expect(alerta).toHaveTextContent('se muestran los últimos datos que se recibieron');
        expect(tarjetas()).toHaveLength(10);
    });

    test('L7 los entrenamientos del plan llevan la etiqueta «En tu plan»', async () => {
        dibujarSitio('/', { plan: { entrenamientos: [TABATA] } });
        await screen.findByText('10 entrenamientos');
        expect(screen.getAllByText('En tu plan')).toHaveLength(1);
        const tabata = tarjetas().find((tarjeta) => within(tarjeta).queryByText('Tabata de 20 minutos'));
        expect(within(tabata).getByText('En tu plan')).toBeInTheDocument();
    });

    test('L8 cada tarjeta lleva al detalle de su entrenamiento', async () => {
        const { usuario, enrutador } = dibujarSitio('/');
        await screen.findByText('10 entrenamientos');
        await usuario.click(screen.getByRole('link', { name: 'Ver los ejercicios de Circuito HIIT' }));
        expect(await screen.findByRole('heading', { name: 'Circuito HIIT', level: 1 })).toBeInTheDocument();
        expect(enrutador.state.location.pathname).toBe('/entrenamientos/circuito-hiit');
    });
});

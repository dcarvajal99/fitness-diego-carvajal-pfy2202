// Un entrenamiento: la ruta dinámica /entrenamientos/:id. Junta dos APIs:
//   - REST, GET /api/entrenamientos/:id: la ficha (descripción, entrenador, equipamiento).
//     Responde 404 si el entrenamiento no existe.
//   - GraphQL, query DetalleEntrenamiento: los ejercicios, las calorías y la intensidad.
// La consulta GraphQL se hace recién cuando la ficha confirma que el entrenamiento existe: un
// enlace a un entrenamiento inexistente muestra el 404 sin pedir nada más. La página solo
// coordina; cada parte se dibuja en su componente (ficha, ejercicios y plan).
import { Link, useParams } from 'react-router';
import BotonActualizar from '../componentes/BotonActualizar.jsx';
import EncabezadoPagina from '../componentes/EncabezadoPagina.jsx';
import EntrenamientoNoEncontrado from '../componentes/EntrenamientoNoEncontrado.jsx';
import FichaEntrenamiento from '../componentes/FichaEntrenamiento.jsx';
import MensajeError from '../componentes/MensajeError.jsx';
import PanelPlan from '../componentes/PanelPlan.jsx';
import SeccionEjercicios from '../componentes/SeccionEjercicios.jsx';
import { API } from '../api/entrenamientos.js';
import { useConsulta } from '../hooks/useConsulta.js';
import { useDetalleEntrenamiento } from '../hooks/useDetalleEntrenamiento.js';
import { useTituloPagina } from '../hooks/useTituloPagina.js';
import { ENLACE_SIMPLE } from '../utilidades/estilos.js';
import { formatoMinutos, nombreCategoria, nombreNivel } from '../utilidades/entrenamientos.js';

function Entrenamiento() {
    const { id } = useParams();
    const ficha = useConsulta(API.entrenamiento(id));
    const detalle = useDetalleEntrenamiento(ficha.datos ? id : null);

    const noExiste = ficha.error?.tipo === 'no-encontrado';
    const titulo = ficha.datos?.titulo ?? (noExiste ? 'Entrenamiento no encontrado' : 'Entrenamiento');
    useTituloPagina(titulo);
    const resumen = ficha.datos && [nombreCategoria(ficha.datos.categoria), formatoMinutos(ficha.datos.duracion), nombreNivel(ficha.datos.nivel)].join(' · ');

    function actualizar() {
        ficha.recargar();
        if (ficha.datos) detalle.recargar();
    }

    return (
        <>
            <nav aria-label="Ruta de navegación">
                <ol className="mb-3 flex flex-wrap gap-x-2 text-sm text-suave">
                    <li><Link to="/" className={ENLACE_SIMPLE}>Entrenamientos</Link></li>
                    <li aria-hidden="true">/</li>
                    <li aria-current="page">{titulo}</li>
                </ol>
            </nav>
            <EncabezadoPagina
                titulo={titulo}
                texto={resumen}
                reservarTexto={!noExiste}
                accion={!noExiste && <BotonActualizar cargando={ficha.cargando || detalle.cargando} onActualizar={actualizar} />}
            />

            {noExiste && <EntrenamientoNoEncontrado mensaje={ficha.error.message} />}
            {ficha.error && !noExiste && (
                <MensajeError fuente="Ficha del entrenamiento · API REST" error={ficha.error} respaldo={ficha.respaldo} onReintentar={ficha.recargar} />
            )}
            {(ficha.datos || ficha.cargando) && (
                <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                    <div className="space-y-6">
                        <FichaEntrenamiento ficha={ficha.datos} />
                        {ficha.datos && <SeccionEjercicios detalle={detalle} />}
                    </div>
                    <PanelPlan ficha={ficha.datos} detalle={detalle.datos} />
                </div>
            )}
        </>
    );
}

export default Entrenamiento;

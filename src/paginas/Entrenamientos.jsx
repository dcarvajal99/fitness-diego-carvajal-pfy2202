// Página de inicio: los entrenamientos disponibles (API REST, GET /api/entrenamientos) con un
// filtro por categoría. La categoría elegida vive en la URL (?categoria=fuerza): se puede
// compartir el enlace y el botón Atrás del navegador vuelve al filtro anterior.
import { useSearchParams } from 'react-router';
import BotonActualizar from '../componentes/BotonActualizar.jsx';
import EncabezadoPagina from '../componentes/EncabezadoPagina.jsx';
import GrupoOpciones from '../componentes/GrupoOpciones.jsx';
import MensajeError from '../componentes/MensajeError.jsx';
import TarjetaEntrenamiento from '../componentes/TarjetaEntrenamiento.jsx';
import { API } from '../api/entrenamientos.js';
import { useConsulta } from '../hooks/useConsulta.js';
import { useTituloPagina } from '../hooks/useTituloPagina.js';
import { usePlan } from '../plan/PlanContext.js';
import { LINEA_ESTADO } from '../utilidades/estilos.js';
import { CATEGORIAS, categoriaValida, contar, contarPorCategoria, nombreCategoria } from '../utilidades/entrenamientos.js';

const ESQUELETOS = 6;

function Entrenamientos() {
    useTituloPagina('Entrenamientos');
    const { datos, cargando, error, respaldo, recargar } = useConsulta(API.entrenamientos());
    const [parametros, setParametros] = useSearchParams();
    const { buscar } = usePlan();

    const categoria = categoriaValida(parametros.get('categoria'));
    const todos = datos ?? [];
    const visibles = categoria ? todos.filter((entrenamiento) => entrenamiento.categoria === categoria) : todos;
    const cuentas = contarPorCategoria(todos);
    const opciones = [
        { id: 'todas', nombre: 'Todas', cantidad: datos ? todos.length : undefined },
        ...CATEGORIAS.map((item) => ({ ...item, cantidad: datos ? cuentas[item.id] : undefined })),
    ];

    let estado = '';
    if (datos) estado = contar(visibles.length, 'entrenamiento') + (categoria ? ' de ' + nombreCategoria(categoria) : '');
    else if (cargando) estado = 'Cargando entrenamientos…';

    return (
        <>
            <EncabezadoPagina
                titulo="Entrenamientos"
                texto="Elige un entrenamiento para ver sus ejercicios y agrégalo a tu plan de la semana."
                accion={<BotonActualizar cargando={cargando} onActualizar={recargar} />}
            />
            <div className="mb-4">
                <GrupoOpciones
                    etiqueta="Categoría"
                    opciones={opciones}
                    valor={categoria ?? 'todas'}
                    onElegir={(id) => setParametros(id === 'todas' ? {} : { categoria: id })}
                />
            </div>
            {error && <MensajeError error={error} respaldo={respaldo} onReintentar={recargar} />}
            <p className={LINEA_ESTADO} role="status">{estado}</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {datos
                    ? visibles.map((entrenamiento) => (
                        <TarjetaEntrenamiento key={entrenamiento.id} entrenamiento={entrenamiento} enPlan={buscar(entrenamiento.id) !== null} />
                    ))
                    : cargando && Array.from({ length: ESQUELETOS }, (_, indice) => (
                        <div key={indice} className="h-40 animate-pulse rounded-lg border border-borde bg-blanco" aria-hidden="true" />
                    ))}
            </div>
        </>
    );
}

export default Entrenamientos;

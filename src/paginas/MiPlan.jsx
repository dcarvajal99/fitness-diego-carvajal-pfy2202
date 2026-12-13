// Mi plan: el seguimiento de la persona. Muestra el avance de la semana frente a su meta, los
// entrenamientos que eligió (donde registra cada sesión) y el historial. Todo vive en el estado
// global del plan (plan/PlanProvider.jsx) y se guarda en el navegador.
import Boton from '../componentes/Boton.jsx';
import EncabezadoPagina from '../componentes/EncabezadoPagina.jsx';
import EntrenamientosDelPlan from '../componentes/EntrenamientosDelPlan.jsx';
import HistorialSesiones from '../componentes/HistorialSesiones.jsx';
import ProgresoSemanal from '../componentes/ProgresoSemanal.jsx';
import { useTituloPagina } from '../hooks/useTituloPagina.js';
import { usePlan } from '../plan/PlanContext.js';
import { PANEL } from '../utilidades/estilos.js';

function MiPlan() {
    useTituloPagina('Mi plan');
    const { plan } = usePlan();
    const vacio = plan.entrenamientos.length === 0 && plan.sesiones.length === 0;

    if (vacio) {
        return (
            <>
                <EncabezadoPagina titulo="Mi plan" texto="Aquí verás tu meta semanal, tus entrenamientos y tus sesiones." />
                <div className={PANEL + ' space-y-3'}>
                    <p className="font-medium">Tu plan está vacío.</p>
                    <p className="text-suave">Elige un entrenamiento, agrégalo a tu plan y registra cada sesión que completes.</p>
                    <Boton ruta="/" variante="principal">Ver entrenamientos</Boton>
                </div>
            </>
        );
    }

    return (
        <>
            <EncabezadoPagina titulo="Mi plan" texto="Tu meta de la semana, tus entrenamientos y las sesiones que registraste." />
            <ProgresoSemanal />
            <div className="grid items-start gap-6 lg:grid-cols-2">
                <EntrenamientosDelPlan />
                <HistorialSesiones />
            </div>
        </>
    );
}

export default MiPlan;

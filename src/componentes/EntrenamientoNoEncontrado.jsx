// Lo que muestra la página de un entrenamiento cuando la API REST responde 404. Reintentar no
// cambia el resultado: la salida es volver al listado.
import Boton from './Boton.jsx';

function EntrenamientoNoEncontrado({ mensaje }) {
    return (
        <div className="space-y-4">
            <p>{mensaje} Puede que el enlace esté mal escrito o que el entrenamiento ya no se ofrezca.</p>
            <Boton ruta="/" variante="principal">Ver todos los entrenamientos</Boton>
        </div>
    );
}

export default EntrenamientoNoEncontrado;

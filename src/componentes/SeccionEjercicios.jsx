// Sección de ejercicios de la página de un entrenamiento, con los datos de la API GraphQL:
// calorías estimadas, intensidad y la lista de ejercicios. Tiene su propio estado de carga y su
// propio aviso de error con «Reintentar», independiente de la ficha REST.
import ListaEjercicios from './ListaEjercicios.jsx';
import MensajeError from './MensajeError.jsx';
import { LINEA_ESTADO, SUBTITULO } from '../utilidades/estilos.js';
import { contar, nombreIntensidad } from '../utilidades/entrenamientos.js';

function SeccionEjercicios({ detalle }) {
    const { datos, error, respaldo, recargar } = detalle;

    return (
        <section aria-labelledby="titulo-ejercicios">
            <h2 id="titulo-ejercicios" className={SUBTITULO + ' mb-1'}>Ejercicios</h2>
            <p className={LINEA_ESTADO} role="status">
                {datos
                    ? contar(datos.ejercicios.length, 'ejercicio') + ' · ≈ ' + datos.calorias + ' kcal por sesión · ' + nombreIntensidad(datos.intensidad)
                    : !error && 'Cargando ejercicios…'}
            </p>
            {error && <MensajeError fuente="Ejercicios · API GraphQL" error={error} respaldo={respaldo} onReintentar={recargar} />}
            {datos && <ListaEjercicios ejercicios={datos.ejercicios} />}
        </section>
    );
}

export default SeccionEjercicios;

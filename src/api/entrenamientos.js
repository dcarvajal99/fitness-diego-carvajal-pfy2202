// Rutas de la API REST de entrenamientos. Las páginas las pasan a useConsulta(), que decide si
// hace falta pedirlas al servidor. La ruta también es la clave de la caché.
export const API = {
    entrenamientos: () => 'entrenamientos',
    entrenamiento: (id) => 'entrenamientos/' + encodeURIComponent(id),
};

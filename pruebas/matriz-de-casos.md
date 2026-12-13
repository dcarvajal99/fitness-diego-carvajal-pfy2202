# Matriz de casos

Casos que cubren las pruebas automáticas de Pulso Austral. Cada prueba lleva su código al inicio del nombre (por ejemplo, `D2`), así un fallo en la consola se ubica en esta tabla. Las pruebas no dependen del reloj del equipo: esperan lo que aparece en pantalla (`findBy`, `waitFor`), retienen una respuesta hasta liberarla o usan temporizadores simulados (`jest.useFakeTimers`). ESLint impide usar `setTimeout` en `pruebas/`.

Total: **132 pruebas de Jest** en 13 archivos y **8 pruebas E2E** de Cypress.

## R y E · API REST y sus errores (`pruebas/rest.test.js`)

`pedirJSON` contra los handlers de MSW en Node.

| Caso | Comportamiento esperado |
|---|---|
| R1 | GET /api/entrenamientos lista los 10 entrenamientos con título, duración, categoría y nivel |
| R2 | GET /api/entrenamientos/:id entrega la ficha completa |
| R3 | Las consultas esperan a que el servidor simulado esté listo |
| R4 | Cada petición suma al indicador de actividad al empezar y resta al terminar |
| E1 | Un entrenamiento inexistente responde 404 con un mensaje |
| E2 | Con el servidor en error, la petición termina en un error 500 |
| E3 | Sin conexión, el error es de red (distinto de un error HTTP) |
| E4 | Si el servidor no responde, el cliente se rinde al tiempo máximo |
| E5 | Una respuesta que no es JSON es un error de respuesta |
| E6 | Un 400 es un rechazo de la petición, distinto de un error del servidor |
| E7 | Cancelar desde afuera no se confunde con un error del servidor |
| E8 | Si el servidor simulado no arranca, la consulta falla como error de red |
| E9 | Si el servidor simulado no termina de iniciar, la consulta se rinde con un aviso |

## G · API GraphQL y sus errores (`pruebas/graphql.test.js`)

Cliente de Apollo contra el esquema GraphQL simulado.

| Caso | Comportamiento esperado |
|---|---|
| G1 | DetalleEntrenamiento trae los ejercicios, las calorías y la intensidad |
| G2 | El servidor responde solo los campos pedidos |
| G3 | Un entrenamiento inexistente es un error GraphQL con el código NOT_FOUND |
| G4 | Una consulta mal escrita la rechaza el esquema |
| G5 | Con el servidor en error, el 500 es un error del servidor |
| G6 | Sin conexión, el error es de red |
| G7 | Un 404 o un 400 del servicio GraphQL se distinguen de un 500 |
| G8 | Una respuesta 200 que no es JSON es un error de respuesta |
| G9 | La traducción deja pasar los ErrorApi y convierte lo desconocido en error de red |

## O · Caché de consultas REST (`pruebas/cache.test.js`)

Store externo con temporizadores simulados.

| Caso | Comportamiento esperado |
|---|---|
| O1 | Una respuesta se usa sin volver a pedirla mientras está vigente |
| O2 | Dos componentes que piden lo mismo a la vez comparten una sola petición |
| O3 | Si todos dejan de necesitar la respuesta, la petición se cancela |
| O4 | Si queda un interesado, la petición sigue |
| O5 | Vencer obliga a consultar de nuevo, pero conserva el respaldo |
| O6 | La caché avisa a sus suscriptores al empezar una petición y al guardar la respuesta |
| O7 | Soltar y volver a pedir enseguida reutiliza la petición (modo estricto de React) |

## C · Estados de una consulta REST (`pruebas/useConsulta.test.jsx`)

`renderHook` contra el servidor MSW; un handler retiene cada petición hasta que la prueba la responde.

| Caso | Comportamiento esperado |
|---|---|
| C1 | Primera consulta: cargando sin datos y luego los datos, con una sola petición |
| C2 | Error sin datos anteriores: aviso sin respaldo; reintentar vuelve a cargar |
| C3 | Actualizar: los datos siguen a la vista mientras llegan los nuevos |
| C4 | Error al actualizar: el aviso aparece junto a los datos anteriores |
| C5 | Otro componente con la misma consulta usa la respuesta guardada, sin pedirla |
| C6 | Vaciar la caché con la página abierta: vuelve a pedir y no queda cargando |
| C7 | Dos consultas en una página: tras vaciar la caché y actualizar una, ambas terminan con sus datos |
| C8 | Sin ruta no consulta nada |

## P · Reglas del plan (`pruebas/plan.test.js`)

Funciones puras con fechas fijas.

| Caso | Comportamiento esperado |
|---|---|
| P1 | Minutos válidos: «30», « 45 », «5» y «240» |
| P2 | No son minutos enteros: «», «treinta», «30.5», «-10» y «1000» |
| P3 | Fuera del rango de una sesión (5 a 240): 0, 4, 241 y 999 |
| P4 | La meta semanal es un entero de 1 a 7 |
| P5 | Las calorías son proporcionales a los minutos entrenados |
| P6 | La semana empieza el lunes a las 00:00, también si hoy es domingo |
| P7 | Solo cuentan las sesiones de lunes a domingo de la semana en curso |
| P8 | Resumir suma sesiones, minutos y calorías |
| P9 | Una sesión nueva lleva la fecha, los minutos y sus calorías, con un id distinto cada vez |
| P10 | El plan guarda de un entrenamiento su ficha REST y las calorías de GraphQL |
| P11 | Agregar suma el entrenamiento una sola vez |
| P12 | Quitar un entrenamiento conserva sus sesiones en el historial |
| P13 | Registrar pone la sesión primero; con minutos inválidos no cambia nada |
| P14 | Eliminar una sesión deja las demás |
| P15 | La meta cambia solo a un valor válido |
| P16 | Una acción desconocida devuelve el mismo plan |
| P17 | Un plan válido se lee completo |
| P18 | Se descartan las partes dañadas y se conserva lo demás |
| P19 | Un texto que no es JSON o no tiene la forma esperada da un plan vacío |

## S · Persistencia del plan (`pruebas/persistencia.test.js`)

Almacenamiento simulado, incluso bloqueado.

| Caso | Comportamiento esperado |
|---|---|
| S1 | Sin nada guardado, o sin almacenamiento, el plan parte vacío |
| S2 | Un plan guardado se recupera |
| S3 | Un plan con contenido se guarda y uno vacío borra lo guardado |
| S4 | Cambiar solo la meta también se guarda |
| S5 | Con el almacenamiento bloqueado, leer y guardar no rompen la aplicación |

## F · Formato y filtros (`pruebas/formato.test.js`)

Funciones puras de texto.

| Caso | Comportamiento esperado |
|---|---|
| F1 | Duraciones en minutos y horas |
| F2 | Tiempos de ejercicio en segundos y minutos |
| F3 | La carga de un ejercicio, en repeticiones o en segundos |
| F4 | Nombres para mostrar; un valor desconocido se muestra tal cual |
| F5 | Solo las categorías conocidas filtran el listado |
| F6 | Cuenta los entrenamientos de cada categoría, sin contar las desconocidas |
| F7 | Singular y plural, y la fecha de una sesión en español |

## N · Navegación (`pruebas/rutas.test.jsx`)

`matchRoutes` sobre el árbol de rutas exportado.

| Caso | Comportamiento esperado |
|---|---|
| N1 | El inicio muestra los entrenamientos y /mi-plan el plan |
| N2 | La ruta dinámica entrega el id del entrenamiento |
| N3 | Las direcciones que no existen caen en la página no encontrada |
| N4 | Todas las páginas cuelgan de la plantilla común |
| N5 | Se publica una página por cada ruta fija y cada entrenamiento del servidor simulado |

## L · Listado de entrenamientos (`pruebas/entrenamientos.test.jsx`)

Sitio completo con RTL y `user-event`.

| Caso | Comportamiento esperado |
|---|---|
| L1 | Mientras carga muestra un aviso y después las 10 tarjetas con duración y nivel |
| L2 | Filtrar por categoría cambia la lista, la cantidad y la URL |
| L3 | Un enlace con la categoría abre el listado ya filtrado |
| L4 | Una categoría que no existe en la URL muestra todos los entrenamientos |
| L5 | Si el servidor falla, avisa con el código y «Reintentar» recupera el listado |
| L6 | Si falla al actualizar, el aviso aparece junto a los datos que ya se veían |
| L7 | Los entrenamientos del plan llevan la etiqueta «En tu plan» |
| L8 | Cada tarjeta lleva al detalle de su entrenamiento |

## D · Página de un entrenamiento (`pruebas/entrenamiento.test.jsx`)

Sitio completo; MSW registra qué peticiones llegaron.

| Caso | Comportamiento esperado |
|---|---|
| D1 | Junta la ficha REST con los ejercicios y las calorías de GraphQL |
| D2 | Un entrenamiento inexistente muestra el 404 sin consultar la API GraphQL |
| D3 | Si solo falla GraphQL, la ficha se ve y los ejercicios se recuperan con su propio «Reintentar» |
| D4 | Si falla la ficha REST no se pide GraphQL; al reintentar llegan las dos |
| D5 | «Actualizar» vuelve a pedir la ficha y los ejercicios |
| D6 | Mientras cargan los datos, «Agregar a mi plan» está desactivado y no hace nada |
| D7 | Agregar al plan lo guarda, avisa y actualiza el menú |
| D8 | Registrar una sesión válida suma calorías proporcionales a los minutos |
| D9 | Con «treinta» o «300» explica el error junto al campo y le devuelve el foco |
| D10 | Quitar del plan conserva las sesiones y vuelve a ofrecer «Agregar a mi plan» |

## M · Mi plan (`pruebas/mi-plan.test.jsx`)

Sitio completo con un plan guardado.

| Caso | Comportamiento esperado |
|---|---|
| M1 | Sin entrenamientos ni sesiones explica cómo empezar |
| M2 | Muestra el avance de la semana frente a la meta y los totales |
| M3 | Cambiar la meta semanal se refleja en el avance y queda guardada |
| M4 | Registrar una sesión desde el plan la suma al avance y al historial |
| M5 | Quitar un entrenamiento deja sus sesiones y lleva el foco al título de la sección |
| M6 | Eliminar una sesión la saca del historial y del avance, y el foco vuelve al historial |
| M7 | Con más sesiones que la meta, la barra queda llena en el máximo |

## K · Sitio completo y componentes comunes (`pruebas/sitio.test.jsx`)

Navegación, foco, 404, actividad, carga y errores.

| Caso | Comportamiento esperado |
|---|---|
| K1 | El menú navega sin recargar, mueve el foco al contenido y cambia el título |
| K2 | «Entrenamientos» queda marcado también en el detalle, y la ruta de navegación vuelve al listado |
| K3 | Desde una dirección que no existe se puede volver a la página anterior |
| K4 | Si se llega directo a una dirección inexistente, solo se ofrece ir a los entrenamientos |
| K5 | Mientras hay peticiones en curso, la cabecera lo anuncia |
| K6 | El pie muestra lo que llegue al espacio de herramientas, y nada si no llega nada |
| K7 | Usar el plan fuera de su proveedor es un error claro |
| K8 | Si la página tarda, el aviso de carga ofrece recargar (temporizadores simulados) |
| K9 | Cada tipo de error (red, tiempo, respuesta, consulta, no encontrado, desconocido) se explica con su título y ofrece «Reintentar» solo si sirve |

## H · Herramientas de prueba (`pruebas/herramientas.test.jsx`)

Simulación de fallas y panel, conectados al servidor de Node.

| Caso | Comportamiento esperado |
|---|---|
| H1 | El modo normal no agrega handlers; cada falla agrega uno para REST y otro para GraphQL |
| H2 | Cambiar de modo se recuerda en la sesión y un modo desconocido se ignora |
| H3 | Al conectarse aplica el modo guardado, como al recargar la página |
| H4 | El modo guardado se conoce apenas se carga el módulo, antes de conectarlo al servidor |
| H5 | Con el almacenamiento bloqueado el modo funciona igual, hasta recargar |
| H6 | Con la red lenta la respuesta llega igual, pero solo después del retardo (temporizadores simulados) |
| H7 | Elegir «Error del servidor» lo muestra en el resumen y la página abierta falla al actualizar |
| H8 | Si quedó un modo de falla guardado, el panel parte abierto |
| H9 | «Vaciar caché» olvida las respuestas REST y GraphQL y lo avisa |

## X · Pruebas E2E con Cypress (`cypress/e2e/`)

Recorren el sitio compilado en un navegador real, como lo haría una persona. Las APIs las responde el Service Worker de MSW del propio sitio.

| Caso | Archivo | Flujo |
|---|---|---|
| X1 | `1-explorar.cy.js` | Lista los 10 entrenamientos, filtra por categoría (la URL cambia) y el botón Atrás recupera el filtro anterior |
| X2 | `2-detalle.cy.js` | Desde el listado abre un entrenamiento: ficha de la API REST y ejercicios con calorías de la API GraphQL |
| X3 | `3-plan.cy.js` | Agrega un entrenamiento al plan, rechaza un valor inválido, registra una sesión, cambia la meta en Mi plan y todo sigue tras recargar |
| X4 | `3-plan.cy.js` | Desde Mi plan registra una sesión hasta cumplir la meta y elimina una del historial; el foco vuelve al historial |
| X5 | `4-errores.cy.js` | Con el servidor en error avisa el 500 de la ficha sin pedir los ejercicios; «Reintentar» recupera todo |
| X6 | `4-errores.cy.js` | Sin conexión explica que es un problema de red y se recupera al volver la conexión |
| X7 | `5-navegacion.cy.js` | Un entrenamiento inexistente muestra el 404, sin ejercicios ni «Reintentar», y vuelve al listado |
| X8 | `5-navegacion.cy.js` | Una dirección inexistente ofrece volver; en un teléfono el menú lleva a Mi plan |

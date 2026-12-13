# Pulso Austral: seguimiento de entrenamientos — Semana 8

> **Sitio publicado:** https://dcarvajal99.github.io/fitness-diego-carvajal-pfy2202/
> **Repositorio:** https://github.com/dcarvajal99/fitness-diego-carvajal-pfy2202

Actividad sumativa «Desarrollando componentes frontend con calidad en el código» de la asignatura
**Desarrollo Frontend II (PFY2202)**, Duoc UC. Exp 3 — Semana 8.

**Pulso Austral** es una aplicación para registrar y seguir un plan de ejercicio, construida con
React 19, React Router 7, Tailwind CSS 4 y Vite:

- La **API REST** simulada entrega los entrenamientos disponibles: título, duración, categoría
  (cardio, fuerza, HIIT, flexibilidad) y nivel, y la ficha de cada uno.
- La **API GraphQL** simulada, consultada con **Apollo Client**, entrega el detalle de cada
  entrenamiento: los ejercicios con sus series, repeticiones o segundos y pausas, la intensidad y
  las calorías estimadas de una sesión.
- La persona filtra los entrenamientos, abre su detalle, los agrega a **Mi plan**, registra cada
  sesión con los minutos que entrenó y sigue su avance semanal frente a una meta.

Las dos APIs las responde **Mock Service Worker (MSW)**: en el navegador con un Service Worker y en
las pruebas con un servidor de Node, con los mismos handlers.

## Resultado

| Herramienta | Comando | Resultado |
|---|---|---|
| Jest + React Testing Library + MSW | `npm run test:cobertura` | **132 pruebas** en 13 archivos, todas pasan |
| Cobertura (mínimo pedido: 70%) | `npm run test:cobertura` | **99,63%** sentencias · **98,96%** funciones · **99,78%** líneas · **98,28%** ramas |
| Cypress (mínimo pedido: 4 pruebas E2E) | `npm run test:e2e` | **8 pruebas E2E** en 5 archivos, todas pasan |
| ESLint | `npm run lint` | Sin errores ni advertencias (`--max-warnings 0`) |
| Versión publicada | `npm run build` | Revisada: no incluye el panel de pruebas ni la simulación de fallas |

`jest.config.js` exige **90%** en sentencias, funciones, líneas y ramas: si una prueba se borra o
aparece una rama sin probar, `npm run test:cobertura` falla. `npm run revisar` corre ESLint, Jest con
cobertura y Cypress en un solo paso.

## Qué pide la actividad y cómo se resolvió

| Pide la actividad | Cómo se resolvió |
|---|---|
| Aplicación de seguimiento de entrenamientos con HTML, JavaScript, CSS y React | Vite + React 19, React Router 7 y Tailwind CSS 4; el plan se guarda en el navegador |
| API REST mock para listar entrenamientos con título, duración y categoría | `GET /api/entrenamientos` y `GET /api/entrenamientos/:id` (404 si no existe), con MSW |
| API GraphQL mock con ejercicios, repeticiones y calorías | Consulta `DetalleEntrenamiento` sobre un esquema GraphQL real ejecutado dentro de MSW, con Apollo Client |
| Listar los entrenamientos y ver el detalle de cada uno | Listado con filtro por categoría en la URL y ruta dinámica `/entrenamientos/:id` |
| Registrar y seguir planes de ejercicio | Mi plan: meta semanal, registro de sesiones, avance de la semana, totales e historial |
| Jest y React Testing Library | Jest 30 con `babel-jest`; páginas y componentes con `render`, `user-event` y `renderHook` |
| MSW para todas las integraciones con el backend | `pruebas/servidor.js` levanta los mismos handlers del sitio en Node |
| Cobertura de al menos 70% en sentencias, funciones y líneas | 99,6%, 99,0% y 99,8%, con umbral del 90% |
| Cypress con al menos 4 pruebas E2E | 8 pruebas que recorren el sitio compilado |
| Repositorio `fitness-nombre-apellido-siglaCurso` | `fitness-diego-carvajal-pfy2202` |

## Cómo funciona

### Rutas

| Ruta | Página | Datos |
|---|---|---|
| `/` | Entrenamientos (`?categoria=fuerza` filtra) | REST `GET /api/entrenamientos` |
| `/entrenamientos/:id` | Un entrenamiento: ficha, ejercicios y plan | REST `GET /api/entrenamientos/:id` + GraphQL `DetalleEntrenamiento` |
| `/mi-plan` | Meta semanal, entrenamientos del plan e historial | Estado global del plan (Context + `useReducer`) |
| cualquier otra | Página no encontrada | — |

El árbol de rutas es un arreglo exportado (`src/rutas/rutas.jsx`). `main.jsx` lo recibe en
`createBrowserRouter` y las pruebas en `createMemoryRouter`; `pruebas/rutas.test.jsx` comprueba qué
ruta atiende cada dirección con `matchRoutes`, sin depender de cómo se dibujan las páginas.

### La página de un entrenamiento

La página solo coordina; cada parte es un componente: `FichaEntrenamiento` (REST),
`SeccionEjercicios` y `ListaEjercicios` (GraphQL) y `PanelPlan` con `FormularioSesion`.

La consulta GraphQL se hace **recién cuando la ficha REST confirma que el entrenamiento existe**
(`useQuery` con `skip`). Un enlace a un entrenamiento inexistente muestra el 404 sin una segunda
petición que también fallaría. Si la ficha falla por otra razón (500, sin conexión), se muestra su
error con «Reintentar» y, al recuperarse, llegan los ejercicios. Si solo falla GraphQL, la ficha
sigue a la vista y los ejercicios tienen su propio «Reintentar».

### Errores

`api/cliente.js` y `graphql/errores.js` convierten cada falla en un `ErrorApi` con un tipo: red,
tiempo agotado, 404, 400, 500, respuesta ilegible o error GraphQL. `MensajeError` lo explica con
palabras claras, dice qué API falló y ofrece «Reintentar» solo cuando reintentar puede servir.

### Herramientas de prueba fuera de la versión publicada

El panel «Probar el servidor simulado» cambia cómo responde MSW: red lenta, error 500, sin conexión
o sin respuesta. Es una herramienta de desarrollo y vive en `src/herramientas/`, separada del
backend simulado (`src/mocks/`):

- Solo `main.jsx` la conecta, cuando `VITE_HERRAMIENTAS` vale `activas` (`.env.development` y
  `.env.e2e`). La aplicación la recibe por un contexto (`EspacioHerramientas`) y no la importa.
- `vite.config.js` fija ese valor al compilar: en `npm run build` la condición es siempre falsa y
  Vite deja fuera el panel y la simulación.
- `scripts/revisar-publicacion.js` corre después de cada `npm run build` y falla si algún texto del
  panel llega a `dist/`.
- ESLint (`no-restricted-imports`) impide que un archivo de `src/` importe `msw`, `src/mocks` o
  `src/herramientas`, salvo `main.jsx` y esas mismas carpetas.

Cypress usa `npm run build:e2e`, una compilación igual a la publicada pero con el panel, en
`dist-e2e/`.

## Pruebas unitarias con Jest, React Testing Library y MSW

- **`pruebas/servidor.js`**: el servidor MSW de Node con los handlers del sitio. `registrarPeticiones()`
  anota qué llegó al servidor, para comprobar también las peticiones que no deben hacerse.
- **`pruebas/sitio.jsx`**: dibuja `App` completo (rutas, Apollo, plan) en modo estricto, en la
  dirección que pida la prueba.
- **`pruebas/configuracion.js`**: cada prueba parte con el almacenamiento vacío, el servidor en modo
  normal y la caché vacía.
- **`pruebas/matriz-de-casos.md`**: los 132 casos de Jest y los 8 de Cypress, con su código.

Las pruebas son **deterministas**: esperan lo que aparece en pantalla (`findBy`, `waitFor`),
retienen una respuesta de MSW hasta liberarla o usan temporizadores simulados
(`jest.useFakeTimers`). Las fechas del plan se reciben como parámetro, así las reglas de la semana
se prueban con fechas fijas. ESLint impide `setTimeout` dentro de `pruebas/`.

## Pruebas E2E con Cypress

`npm run test:e2e` compila el sitio para Cypress, lo sirve con `vite preview` en la misma subcarpeta
que GitHub Pages y corre Cypress (`start-server-and-test`).

| Caso | Flujo |
|---|---|
| X1 | Explorar el listado, filtrar por categoría y volver al filtro anterior con Atrás |
| X2 | Abrir un entrenamiento: ficha REST y ejercicios con calorías GraphQL |
| X3 | Agregar al plan, rechazar un valor inválido, registrar una sesión, cambiar la meta y recargar |
| X4 | Registrar desde Mi plan hasta cumplir la meta y eliminar una sesión del historial |
| X5 | Error 500 en la ficha, sin consultar los ejercicios, y recuperación con «Reintentar» |
| X6 | Sin conexión: aviso de red y recuperación |
| X7 | Entrenamiento inexistente: 404 sin ejercicios ni reintento, y vuelta al listado |
| X8 | Dirección inexistente y navegación en un teléfono |

Comandos propios (`cypress/support/e2e.js`): `cy.visitar(ruta, { modo, plan, noExiste })`,
`cy.tarjeta(texto)` y `cy.planGuardado()`. Los flujos que no usan el panel también corren contra el
sitio publicado:

```bash
CYPRESS_BASE_URL=https://dcarvajal99.github.io/fitness-diego-carvajal-pfy2202/ npx cypress run --spec "cypress/e2e/[1235]-*.cy.js"
```

## Linting con ESLint

`eslint.config.js` (ESLint 10, configuración plana) aplica reglas por grupo de archivos:

| Archivos | Reglas |
|---|---|
| Todo | Recomendadas de JavaScript, `eqeqeq`, `prefer-const`, `no-var`, `no-console` y `capitalized-comments` |
| `src/` | Hooks de React, recarga en caliente de Vite y `no-restricted-imports` para el servidor simulado y las herramientas |
| `pruebas/` | Jest (sin pruebas desactivadas ni enfocadas), React Testing Library y ninguna espera fija |
| `cypress/` | Recomendadas de Cypress (sin esperas fijas ni cadenas inseguras) |

## Cómo ejecutarlo

Requiere Node 20.19 o superior.

```bash
npm install
npm run dev              # Sitio en desarrollo, con el panel de pruebas
npm run lint             # ESLint
npm test                 # Jest
npm run test:cobertura   # Jest con cobertura (informe HTML en cobertura/)
npm run test:e2e         # Cypress contra la compilación para pruebas
npm run e2e:abrir        # Cypress interactivo (con npm run e2e:servidor en otra terminal)
npm run revisar          # ESLint + Jest con cobertura + Cypress
npm run deploy           # Compila, revisa y publica en GitHub Pages
```

Las versiones se eligieron para Node 20: Jest 30 con Babel 7, Cypress 15, `start-server-and-test` 2,
`graphql` 16 y MSW 2.15 (sus versiones siguientes exigen Node 22).

## Estructura

```
src/
├── api/            Cliente HTTP, caché REST, contador de actividad y rutas de la API
├── componentes/    Plantilla, cabecera, tarjetas, ficha, ejercicios, plan, avisos y errores
├── graphql/        Cliente de Apollo, consulta DetalleEntrenamiento y traducción de errores
├── herramientas/   Panel de pruebas y simulación de fallas (fuera de la versión publicada)
├── hooks/          useConsulta (REST), useDetalleEntrenamiento (GraphQL), título y actividad
├── mocks/          Backend simulado: datos, esquema GraphQL, handlers y Service Worker
├── paginas/        Entrenamientos, Entrenamiento, MiPlan y NoEncontrada
├── plan/           Reglas puras, reductor, persistencia y proveedor del plan
├── rutas/          Árbol de rutas y páginas publicadas
└── utilidades/     Clases de Tailwind y formato de entrenamientos
pruebas/            132 pruebas de Jest, servidor MSW, ayudantes y matriz de casos
cypress/            8 pruebas E2E y comandos propios
scripts/            Revisión de la versión publicada
```

## Capturas

| Archivo | Qué muestra |
|---|---|
| `capturas/01-cobertura.png` | Informe de cobertura de Jest |
| `capturas/02-listado.png` | X1: los 10 entrenamientos |
| `capturas/03-filtro-flexibilidad.png` | X1: filtro por categoría |
| `capturas/04-detalle.png` | X2: ficha REST y ejercicios GraphQL |
| `capturas/05-sesion-registrada.png` | X3: sesión registrada desde el detalle |
| `capturas/06-mi-plan.png` | X3: avance semanal en Mi plan |
| `capturas/07-error-servidor.png` | X5: error 500 de la ficha con «Reintentar» |
| `capturas/08-entrenamiento-inexistente.png` | X7: entrenamiento inexistente |
| `capturas/09-telefono.png` | X8: listado en un teléfono |

Las capturas 02 a 09 las toma Cypress durante `npm run test:e2e` (`cy.screenshot`).

## Autor

Diego Carvajal — Desarrollo Frontend II (PFY2202), Duoc UC, 2026.

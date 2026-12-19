# Radiografía del repo delocalsoy-ar para el rediseño de arquitectura

| | |
|---|---|
| Fecha | 18-dic-2026 |
| Base | `main @ 0ac7fd5` (18-dic-2026 18:59, PR #1039). El repo cambia: volver a mirarlo antes de actuar |
| Autor | Claude (lectura y medición; sin cambios en el repo) |
| Qué ejecuté | Clon superficial más 400 commits de historia; `pnpm install --frozen-lockfile --ignore-scripts`; `vite build` de `apps/web` (sin `tsc -b`); suite web con vitest: **99 archivos, 1.048 tests, todos verdes** |
| Qué no ejecuté | Tests de la API y del worker (necesitan el cliente Prisma y PostGIS); estado del CI; issues y PR abiertos (esta sesión no tiene acceso a la API de GitHub) |
| Acompaña a | `ADR-094_ARQUITECTURA_PLATAFORMA_INTELIGENCIA_TERRITORIAL.md`, `MAPA_RUTAS_PANTALLAS_OBJETIVO.md`, `PLAN_OLAS_REDISENO_VIBE.md` |

## 1. En una frase

El repo tiene una columna vertebral seria (libro de eventos, sellos, contratos, pruebas con infraestructura real y una gramática de honestidad), pero creció por acumulación: 52 dominios de API puestos uno al lado del otro sin un núcleo compartido, el territorio partido entre la base y el bundle web, y una carcasa web que concentra navegación, estado y laboratorio en un solo archivo. **La brecha no es de backend: es de núcleo, de producto y de dato real.**

## 2. Números verificados en `0ac7fd5`

| Área | Medida |
|---|---|
| API | 54 archivos de rutas (~19.900 líneas). `app.ts` de 542 líneas monta los routers uno por uno |
| Contrato | OpenAPI 7.104.0: 203 paths, 246 operaciones, 52 dominios (primer segmento después de `/api/`) |
| Pruebas API | 127 archivos (~27.000 líneas): hay más código de prueba que de rutas |
| Worker | ~1.700 líneas: proyecciones, KPI, índice RAG, reconciliador |
| Base | `schema.prisma` de 2.272 líneas, 94 modelos, 0 enums (todos los estados son texto), 74 migraciones, 28 seeds SQL |
| Contratos | ~7.000 líneas de Zod en `packages/contracts` |
| Web: carcasa | `App.tsx` de 2.044 líneas, con 65 `useState` y 12 `useEffect` |
| Web: código | 48 paneles en `components/` más 30 subcarpetas; `lib/` con 94 archivos (~43.300 líneas); `lab/` ~18.800 líneas |
| Web: catálogo territorial | ~19.900 líneas en `lib/nodosSubnodosCatalog*.ts`, con **1.416 entradas** (19 nodos y 1.397 subnodos) escritas a mano en TypeScript |
| Web: staging | `dev/stagingMiddleware.ts` de 179 KB: una API simulada dentro del servidor de desarrollo de Vite |
| Peso | Chunk principal: **1,87 MB minificado, 383 KB con gzip**. Incluye el catálogo completo (la cadena «GEOSanJuan» aparece 1.160 veces). Chunk de gráficos (recharts): 400 KB, 110 KB con gzip. Los paneles del laboratorio sí van en chunks aparte |
| Tipos de lugar en los seeds | 1.165 `barrio`, 183 `paraje`, 86 `district`, 10 `locality`, 1 `subparaje`. No hay tipo `departamento` (es el nodo) ni `cuadra o tramo` |
| Documentación | 147 archivos `.md` (~15.600 líneas). `EVIDENCIA.md` pesa 343 KB, `ARCHITECTURE_STATE_v7.1.md` 139 KB y `README.md` 113 KB |
| CI | 7 workflows: PostGIS y Redis reales, flujo vertical E2E, compuerta R9, regeneración de `DOMINIOS.md`, lockfile congelado |

## 3. Cómo está instrumentado hoy

```
WEB (Vite + React 18, sin router)
  App.tsx: hash con regex → 5 destinos + Reportar + #lab + #nodo/:key,
  #comercio/:id, #lugar/:id; monta paneles con condicionales por destino,
  por «lente de diseño» y por #lab. Datos por contrato DataSource (lib/),
  modo sintético (VITE_MOCK_API) y staging simulado en desarrollo.
        │ fetch /api/*
API (Express ESM)
  54 routers, cada uno: Zod → hash de idempotencia → seudónimo → escritura
  → sello en events_raw → rollback a mano si el sello falla.
  JWT HS256 con roles ciudadano | visitante | moderador | admin + API key
  de sistema.
        │
DATOS
  PostgreSQL + PostGIS (Prisma 5) · events_raw append-only con hash único
  → Redis Streams (events:raw, fail-open) → worker: event_projections,
  kpi_snapshots, rag_index, reconciliador.
GOBIERNO
  HITUB, R1–R15, ADR (087 el último ratificado; 088 a 093 propuestos),
  EVIDENCIA, label r9-ratificado sobre rutas de CODEOWNERS.
```

## 4. Lo que hay que conservar

1. **Libro de eventos con sellos, proyecciones y reconciliador.** Es la base de cualquier trazabilidad y no hay que tocarla.
2. **Gramática de honestidad.** Nulo no es cero, estados honestos, mínimo de 5 para mostrar cifras de personas, sin ranking, procedencia y vencimiento de fuentes, abstención del asistente, «propuesta no es compromiso». Es lo que distingue a la plataforma.
3. **Contratos primero** (Zod y OpenAPI con pruebas de paridad) y **pruebas contra infraestructura real**, con un flujo vertical E2E en cada PR.
4. **Vocabulario territorial de los 19 departamentos** con procedencia (`external_source`, `external_id`, `boundary_status`, `assignment_status`).
5. **Accesibilidad** (WCAG 2.2 AA) y **lenguaje de vecino**.
6. **Precedentes útiles:** entrada separada (`demo-tv.html`), carga diferida en el laboratorio, cola offline de relevamiento (`offline/colaRelevamiento.ts`).

## 5. Problemas estructurales

| # | Problema | Evidencia | Consecuencia |
|---|---|---|---|
| P1 | **Ancho sin núcleo** | 30 archivos de rutas definen su propia función `sellar` o `sellarEvento`; 177 llamadas a `createHash('sha256')`; 58 escrituras directas a `events_raw`; 32 archivos manejan el rollback a mano | Sumar un dominio cuesta copiar entre 300 y 1.100 líneas. Un arreglo transversal (por ejemplo, recortar espacios en las justificaciones, hallazgo 12) hay que repetirlo en cada archivo |
| P2 | **Territorio partido** | Cada dominio se ancla distinto: `territorios` (tabla heredada con punto), `nodos` (centro), `subnodos` (lat/lng sin geometría), `nodo_key`/`subnodo_key` como texto sin FK, `nodo_id` con FK en el legado CORE-002, `geom` propio en reportes, activos y features. Quedan tres enums de 3 nodos en contratos (`comercios.ts:26`, `social.ts:22` y `:514`) y listas en rutas (`comercios.ts:52`, `NODOS_VALIDOS`, responde 400 al alta de comercio en 16 de los 19 departamentos; `cuidados.ts:771`). El punto y la ficha citada de ~1.400 lugares viven solo en el bundle web | No hay una sola respuesta a «¿dónde está esto y a qué lugar pertenece?». El catálogo crece por tanda en dos lugares a la vez |
| P3 | **Señal dispersa** | Al menos ocho modelos de «algo que pasa en un lugar», cada uno con su ciclo: `reportes`, `fichas_valoracion`, `patrimonio_observaciones`, `activos` de tipo observación, `oportunidades`, `alertas_red`, `pedidos`, `avisos`. La planificación diseñada suma observaciones de paradas, veredas, árboles y luminarias | Sin un formato común de lectura no hay convergencia por lugar (D-PI-26) ni cierre del ciclo igual para todos |
| P4 | **Carcasa monolítica** | `App.tsx` hace de router, estado y layout; 46 referencias a `isLabRoute` y 32 a la lente de diseño; el destino Más monta 10 bloques condicionales; producto y laboratorio comparten carcasa | Los hallazgos del 18-dic (pantallas en blanco por un proveedor mal ubicado, bucle de re-render) son síntomas de esto. Cada pantalla nueva toca el archivo más frágil |
| P5 | **Peso para el celular** | 383 KB gzip en la primera carga, con el catálogo entero adentro. El mapa depende de una clave de Google Maps; sin ella muestra una lista de ~7.800 px | Lento en 3G y en zonas rurales (Iglesia, Valle Fértil); el mapa no anda sin un servicio pago |
| P6 | **Backend sin pantalla, pantalla sin dato** | Según `docs/DOMINIOS.md`: M0 a M9 con API y pruebas completas, sin pantalla de vecino y con tablas que nacen vacías; comercios con semilla 0; 0 reportes reales al corte de ese índice | El valor está construido pero no llega al vecino. Más backend no cierra esta brecha |
| P7 | **Documentación como segunda base de código** | 147 archivos `.md`; `EVIDENCIA.md` de 343 KB; `ARCHITECTURE_STATE_v7.1` declarado «único estado» pero desactualizado; el ADR-088 no figura en `DECISIONES.md` y los 089 a 091 sí figuran como PROPUESTA | Cuesta saber qué rige. Cada agente reconstruye el estado desde cero |
| P8 | **Restos y desvíos** | Alias de Vite a paquetes que no existen (`@delocalsoy/domain`, `@delocalsoy/events`); tabla `territorios` heredada; árbol `demo/` con selector deprecado; staging simulado de 179 KB que puede divergir de la API real; `index.html` con estilo en línea que rompe el modo claro (hallazgo 2) y una descripción que habla de modelos de IA y criptografía en lugar del producto; `SyntheticDataSource` creado en cada render (`App.tsx:726`, hallazgo 3) | Riesgo R15 (una API simulada que dice algo distinto de la real) y deuda que confunde a cada agente nuevo |
| P9 | **Gobernanza como cuello de botella** | Un solo ratificador para todo | El rediseño tiene que decidir principios una vez, para que los paquetes de trabajo no vuelvan a la DH por cada detalle |

## 6. Estado de los hallazgos del montaje del 18-dic

| # | Hallazgo | Estado en `0ac7fd5` |
|---|---|---|
| 1 | Reportar y Más en blanco (proveedor de sesión) | Resuelto (#1038): `SesionProvider` sube a `App.tsx`, montado solo para Reportar, Preguntar y Más |
| 2 | Texto invisible en modo claro (estilo en línea en `index.html`) | Abierto |
| 3 | Bucle de re-render con `VITE_MOCK_API=1` | Abierto (`App.tsx:726`) |
| 4 | Transparencia abre el laboratorio completo (~250.000 px) | Abierto |
| 5 | Mapa sin clave cae en lista de ~7.800 px | Abierto |
| 7 | Desborde horizontal a 390 px | Abierto, sin aislar |
| 9 | «Rechazada» sin texto de estado | Resuelto (#1039) |
| 10 | Etiquetas de nodo duplicadas (Calingasta) | Abierto (`lib/miCuenta.ts:62` dice «Nodo Calingasta»; el catálogo, «Valle de Calingasta») |
| 11 | Sangría en `MATRIZ_SELLOS_V0_2` | Resuelto (#1039) |
| 12 | Justificaciones de 10 espacios pasan la validación | Abierto (`packages/contracts/src/comercios.ts:122`, `158`, `175`) |

## 7. Lectura de conjunto

1. **El producto es angosto y el contrato es ancho.** 203 paths para un recorrido de vecino de cuatro tareas (crear cuenta, reportar, ver estado, corroborar).
2. **El dato con más volumen es conocimiento territorial**, no captura: barrios, parajes, fuentes, vocabularios. Es la base correcta para una plataforma de inteligencia territorial, pero hoy viaja en el bundle.
3. **Las piezas del ciclo ver → verificar → interpretar → decidir → devolver existen separadas** (lo dice también la tesis del 18-dic). Lo que falta es el objeto que las junte: el lugar.
4. **La disciplina de pruebas permite un refactor profundo con poco riesgo.** Si las 127 suites de API y las 99 web siguen verdes sin tocarlas, el comportamiento se preservó.

## 8. Cómo reproducir las mediciones

```bash
git clone --depth 400 https://github.com/carlosleonidas04-code/delocalsoy-ar && cd delocalsoy-ar
git checkout 0ac7fd5
pnpm install --frozen-lockfile --ignore-scripts
(cd apps/web && npx vite build)          # tamaños de chunk en la salida
(cd apps/web && npx vitest run)          # 99 archivos, 1.048 tests
grep -lE "function (sellar|sellarEvento)\b" apps/api/src/routes/*.ts | wc -l   # 30
grep -o "createHash('sha256')" apps/api/src/routes/*.ts | wc -l              # 177
cat apps/web/src/lib/nodosSubnodosCatalog*.ts | grep -cE "^\s+slug: '"       # 1416
```

# Mapa de rutas y pantallas objetivo — DELocalSoy.AR

| | |
|---|---|
| Estado | PROPUESTO. Depende del ADR-094 (D-AR-7 y D-AR-8). Nada implementado. Con las respuestas de la DH del 19-dic-2026 al inventario de pantallas (P-1 a P-4) aplicadas; el detalle de la Ola 3 está en `ESPECIFICACION_OLA3_EXPEDIENTE.md` |
| Fecha | 18-dic-2026 |
| Base | `main @ 0ac7fd5`; endpoints tomados de `docs/api/openapi.json` 7.104.0 |
| Regla de ventana | Levantada para las pantallas pospuestas por el destrabe DH 19-dic-2026 (D-DST-1): se montan desde ahora contra sus fichas, sin levantar las dependencias técnicas ni el veredicto de la DH por PR (nota del ADR-094 en `docs/DECISIONES.md`). Este mapa sigue siendo diseño |

## 1. Cómo leer este mapa

- **Ruta:** hash con forma de camino (`#/territorio/:clave`). Sigue funcionando en hosting estático sin reescrituras, igual que hoy.
- **Parseo estricto** (regla vigente de `navegacionIA.ts`): un hash que no se reconoce no cambia la pantalla (R15).
- **API:** «existe» = está en la openapi 7.104.0; «falta» = la pide el plan por olas.
- **Ola:** en qué ola del `PLAN_OLAS_REDISENO_VIBE.md` aparece. «Hoy» = ya existe con otro hash.
- `:clave` es la clave de una unidad territorial: un nodo (`capital`) o un subnodo (`sj_capital_centro`, `sj_iglesia_angualasto`).

## 2. Navegación

> PROPUESTO el 1-ene-2027, vale con la firma de la DH: la barra pasa a ser Mi lugar · Mapa · Reportar · Mercado · Más y reemplaza las opciones A y B de abajo (`docs/pantallas/FICHA_BARRA_INFERIOR_Y_MAS.md`).

**Opción A, hasta el go (D-AR-7):** se mantiene la barra actual (Inicio, Mapa, Preguntar, Más, Portal) y Reportar como acción primaria de la cabecera. Cambia el contenido: Inicio pasa a ser «Mi lugar» y Más se ordena por planos (Territorio, Señal, Decisión, Economía, Mi cuenta).

**Opción B, a probar con personas después del go:**

| Lugar | Contenido |
|---|---|
| Cabecera | Selector «San Juan ▾» con la escalera y migas (Paraje › Distrito › Departamento) · **Reportar** (acción primaria, #945/OP-R1) · cuenta |
| Barra (5 destinos equivalentes, orden fijo, sin métrica) | **Mi lugar** · **Mapa** · **Mejorar** (señales y propuestas) · **Mercado** · **Preguntar** |
| Pie | Qué es (Portal) · Datos abiertos y fuentes · Accesibilidad · Transparencia (laboratorio) |

En la opción B, Portal y Mi cuenta salen de la barra: el Portal es la portada para quien entra sin lugar elegido, y la cuenta va en la cabecera.

## 3. Rutas

### 3.1 Públicas

| Ruta | Pantalla | Función | API | Ola |
|---|---|---|---|---|
| `#/` | Inicio · Mi lugar | Resumen del lugar elegido o declarado y «qué podés hacer hoy». Sin lugar: elegirlo o ver en el Portal los 19 departamentos con su estado (P-2) | Hoy `GET /api/atlas/{nodo}` y `GET /api/nodos/{key}`; falta `GET /api/territorio/{clave}` | 3 |
| `#/territorio/:clave` | Expediente: resumen | Las cinco preguntas con cobertura, vacíos honestos, migas y convergencia | Falta `GET /api/territorio/{clave}` | 3 |
| `#/territorio/:clave/hay` | Qué hay | Activos, equipamiento, espacios verdes, patrimonio, servicios, corredores | Existen `GET /api/activos?bbox`, `/api/nodos/{key}/features`, `/api/corredores`, `/api/nodos/{key}/accesibilidad` | 3 |
| `#/territorio/:clave/pasa` | Qué pasa | Señales del lugar con estado en palabras, corroboraciones y confirmaciones | Existe `GET /api/nodos/{key}/reportes` (por nodo); falta la lectura de señales por unidad | 3 |
| `#/territorio/:clave/hace` | Qué se hace | Propuestas, paquetes, pedidos a organismos con plazo y silencio, procesos, oportunidades | Existen `/api/pedidos`, `/api/oportunidades`, `/api/participacion/procesos`; faltan propuestas | 4 |
| `#/territorio/:clave/circula` | Qué circula | Comercios y ofertas del lugar, «hecho acá», ciclos de pedido abiertos, oficios y destrezas | Existen `/api/comercios`, `/api/productos`, `/api/mercado/ciclos`, `/api/destrezas`; faltan atributos de valor local | 5 |
| `#/territorio/:clave/cuida` | Quién lo cuida | Referentes, mediadores, moderación y organismos responsables «a confirmar» | Existen `GET /api/referentes`, `/api/mediadores`; faltan organismos | 3 |
| `#/mapa` (`?t=&capa=`) | Mapa por planos | Capas de los cuatro planos sobre Argenmap, con alternativa textual accesible | Existen `/api/territorios?bbox`, `/api/activos?bbox`, `/api/nodos/{key}/features`, `/api/corredores` | 2 |
| `#/senal/:id` | Detalle de una señal | Estado, historial con justificaciones, corroborar y «¿Pasaste por ahí?» | Existen `/api/reportes/{id}/historial` y `/corroboracion`; faltan `GET /api/reportes/{id}` y las confirmaciones | 3 |
| `#/propuesta/:id` | Detalle de una propuesta | Componentes, respaldo, elevación por partes, línea de tiempo con sublíneas | Falta | 4 |
| `#/comercio/:id` | Ficha del comercio | Qué ofrece, disponibilidad honesta, titularidad, valores locales, consultar al comercio | Existen `GET /api/comercios/{id}`, `/relay` | Hoy (`#comercio/:id`) |
| `#/patrimonio/:id` | Ficha patrimonial | Declaratoria, reglas de acceso, nunca el campo sensible | Existe `GET /api/patrimonio/{activoId}` | Hoy (`#lugar/:id`) |
| `#/mercado` | Mercado de proximidad | Vitrina por lugar y rubro, «hecho acá», ciclos abiertos | Existen `/api/comercios`, `/api/productos`, `/api/mercado/ciclos` | 5 |
| `#/preguntar` | Preguntar | Asistente con cita o abstención, y consulta a una persona responsable | Existen `POST /api/nodos/{key}/ask`, `/api/asistente/consultas` | Hoy |
| `#/datos` | Datos abiertos y fuentes | Catálogo de fuentes, exportaciones, metodología, cómo se lee cada estado | Existen `/api/fuentes`, `/api/ingestas`, `/api/evidencias` | 2 |
| `#/datos/auditoria` | Libro de sellos | Integridad del registro y cobertura | Existen `/api/sellos`, `/api/sellos/tipos` | 2 |
| `#/portal` | Qué es | Qué cubre la plataforma y qué no, y los 19 departamentos con su estado de activación: San Juan entero no tiene expediente propio (P-2) | Estático; los departamentos, con `GET /api/territorio` (falta) | Hoy; los departamentos, 3 |

### 3.2 Con cuenta (vecino o visitante)

| Ruta | Pantalla | Función | API | Ola |
|---|---|---|---|---|
| `#/ingresar` | Ingresar o crear cuenta | Incluye «entrar como visitante» y residencia declarada | Existen `/api/auth/*`, `PUT /api/me/residencia` | Hoy |
| `#/reportar` (`?t=&tipo=`) | Reportar en 3 pasos | Contar un hecho con ubicación; si hay un duplicado cerca, ofrecer corroborarlo | Existen `POST /api/reportes`, `POST /api/reportes/{id}/corroboracion` | Hoy |
| `#/relevar/:dimension` | Relevar | Observación de una dimensión: parada, vereda, árbol, luminaria, espacio verde | Falta (planificación) | 4 |
| `#/proponer` (`?t=`) | Proponer | Propuesta o paquete desde la convergencia; borrador de IA rotulado | Falta | 4 |
| `#/mi` | Mi cuenta | Mis reportes, confirmaciones y respaldos, residencia, avisos dentro de la app, exportar mis datos, apariencia | Existen `/api/reportes/mios`, `/api/me/export`, `/api/auth/me` | 2 |
| `#/mi/comercio` | Mi comercio | Ficha, ofertas, bandeja (solo con titularidad verificada) | Existen `/api/comercios/{id}`, `/api/productos`, `/api/comercios/relay/mios` | Hoy (A2) |

### 3.3 Gestión

| Ruta | Pantalla | Función | API | Ola |
|---|---|---|---|---|
| `#/gestion` | Bandeja | Moderación de señales, ofertas, titularidad y propuestas, siempre con justificación pública | Existen los `PATCH .../estado` | 2 |
| `#/gestion/cierre` | Cierre con confirmaciones | Confirmaciones vecinales reunidas junto al botón de sellar; «estaba cerca» rotulado como dato del teléfono | Falta | 3 |
| `#/gestion/pedidos` | Pedidos a organismos | Plazos, respuestas, silencio | Existe `/api/pedidos` | Hoy (`GestionPedidosDPV`) |
| `#/gestion/avisos` | Avisos del nodo | Publicar con fuente y caducidad | Existe `/api/comunicacion/avisos` | Hoy |
| `#/gestion/fuentes` | Ingestas | Pipeline de procedencia | Existe `/api/ingestas` | 2 |
| `#/gestion/capacidades` | Capacidades por lugar | Activar o pausar módulos por lugar, con mandato y motivo visible | Falta | 1–2 |

### 3.4 Fuera del producto

| Ruta | Qué es |
|---|---|
| `/lab.html#…` | Laboratorio de lentes metodológicas, como entrada aparte (precedente: `demo-tv.html`) |

## 4. Compatibilidad con los hashes actuales

| Hash actual | Redirige a |
|---|---|
| `#inicio`, `#` o vacío | `#/` |
| `#mapa` · `#reportar` · `#preguntar` · `#portal` | `#/mapa` · `#/reportar` · `#/preguntar` · `#/portal` |
| `#mas` | Opción A: índice de Más por planos. Opción B: `#/mi` |
| `#nodo/:key` | `#/territorio/:key` |
| `#nodo/:clave/:sub` | `#/territorio/:sub` (hoy, desde un enlace, abre Inicio: H-2 del inventario) |
| `#comercio/:id` | `#/comercio/:id` |
| `#lugar/:id` (ficha patrimonial) | `#/patrimonio/:id`. «Lugar» queda libre como palabra pública; en código el término es `unidad_territorial` (ADR-088, I9) |
| `#lab` | `/lab.html` |

## 5. Las seis pantallas que definen el producto

### 5.1 Mi lugar (`#/`)
- **Cabecera del lugar:** nombre, migas y «cambiar lugar».
- **Una tarjeta por pregunta**, cada una con una cifra «N de M» o «sin dato todavía» y su fuente con fecha. En la Ola 3 son tres: qué hay, qué pasa y quién lo cuida; «qué se hace» y «qué circula» se suman con las olas 4 y 5 (P-4).
- **Qué podés hacer hoy:** reportar, corroborar una señal cercana, confirmar una resuelta, preguntar.
- **Avisos del nodo** con caducidad visible.
- **No hace:** comparar con otros lugares, mostrar puntajes, decir que un lugar «está bien» o «está mal».

### 5.2 Expediente del lugar (`#/territorio/:clave`)
- Las preguntas como pestañas (tres en la Ola 3, P-4); cada una con cobertura del escalón y «dato del nivel superior» rotulado cuando el lugar no alcanza el mínimo de 5.
- **Convergencia** en palabras: «Este lugar tiene problemas reportados en vereda, luz y sombra. Un paquete puede ordenar las obras» (D-PI-26).
- **Hijos** de la escalera, en orden alfabético con su estado de activación derivado (mapeado, con fuente, en activación, activo).
- **Sensibilidad:** en lugares chicos se publica menos; los puntos protegidos se muestran como encuadre, sin pin.

### 5.3 Qué pasa y detalle de una señal (`#/territorio/:clave/pasa`, `#/senal/:id`)
- Lista con estado en palabras, nunca solo con color: los que ya usa la app (recibido, en evaluación, en gestión, resuelto, no corresponde, de `lib/estadosReporteVecino.ts`) más «observado», que se deriva en lectura. En pantalla la palabra es «reporte»; «señal» queda para el código.
- Detalle con historial público, justificación de cada cambio, corroboraciones («suma peso, no verifica») y bloque «¿Pasaste por ahí?» con tres respuestas.
- «Pocas confirmaciones» se presenta como proceso, no como fracaso; «sin confirmaciones» no significa «sin resolver».

### 5.4 Proponer y detalle de una propuesta (`#/proponer`, `#/propuesta/:id`)
- Arranca desde la convergencia o desde una señal; arma componentes con fichas del catálogo; la IA puede redactar un borrador rotulado.
- Respaldo de 3 vecinos distintos del lugar; cifras visibles desde 5.
- Elevación por partes: un pedido por organismo, cada uno con su sublínea en la línea de tiempo.
- **Oferta local declarada que podría atenderlo** (D-AR-13), en orden alfabético y sin recomendación; sin oferta, botón «registrar como oportunidad».
- Rótulo fijo: «propuesta, no compromiso».

### 5.5 Qué circula y Mercado (`#/territorio/:clave/circula`, `#/mercado`)
- Vitrina por lugar y rubro; cada oferta con disponibilidad honesta y origen declarado («hecho en el lugar», «en el departamento», «en San Juan»).
- Ciclos de pedido abiertos (patrón de ciclos de Open Food Network: la tienda abre por un período y se consolida la entrega).
- Lectura de circuito corto como «N de M ofertas con origen local declarado», sin comparar comercios ni lugares.
- La vitrina describe; no cobra ni entrega.

### 5.6 Mapa (`#/mapa`)
- Base Argenmap; capas por plano (qué hay, qué pasa, qué se hace, qué circula) que se prenden y se apagan.
- Alternativa textual accesible, paginada por lugar (no una lista de 7.800 px).
- El módulo de mapa se carga solo acá y en el expediente.

## 6. Componentes compartidos (la gramática de honestidad como interfaz)

| Componente | Qué garantiza |
|---|---|
| `SelectorLugar` y `MigasTerritoriales` | El lugar siempre visible y navegable por la escalera |
| `Cobertura` | Toda cifra dice «N de M» y el escalón |
| `VacioHonesto` | «Sin dato todavía», nunca un cero inventado |
| `DatoDelNivelSuperior` | Rótulo «dato del distrito» o «del departamento» |
| `EstadoEnPalabras` | Estados con texto, no solo color |
| `PocasConfirmaciones` | Por debajo del mínimo, sin cifra |
| `Abstencion` | El asistente dice que no sabe y ofrece una persona |
| `PropuestaNoCompromiso` | Rótulo fijo en propuestas y paquetes |
| `FuenteYFecha` | Procedencia y vencimiento visibles |
| `PuntoProtegido` | Encuadre sin pin para lugares sensibles |
| `OfertaDeclarada` | Disponibilidad y origen con estado «declarado» |

## 7. Dónde va cada pantalla de hoy

| Componente actual | Destino |
|---|---|
| `InicioNodoPanel`, `InicioAvisosPanel`, `ServicioInformativoPanel` | Mi lugar |
| `AtlasTerritorialPanel`, `NodoCapitalDashboard`, `FederatedNodeExplorer`, `ConteosTerritorialesPanel` | Expediente del lugar |
| `PatrimonioPublicoPanel`, `CorredoresPanel`, `SaludUrbanaPanel`, `InfraestructuraMovilidadPanel`, `VerifiedAssetsGalleryView`, `AmenazasPanel` (solo fuente oficial) | Qué hay |
| `ReportarDestino`, `MisReportesVecino` | Reportar y Mi cuenta |
| `PedidosDPVPanel`, `BancoPotencialidadesPanel`, `VialidadMovilidadPanel` | Qué se hace |
| `ComerciosPanel`, `OfertasPanel`, `ProductosOfrecidosPanel`, `ReclamarTitularidad`, `ComercioRelayForm` | Qué circula, Mercado y ficha del comercio |
| `MiComercioPanel`, `ProductoAltaPanel` | Mi comercio |
| `MediadoresPanel` | Quién lo cuida |
| `CuidadosPanel` | Qué circula o Quién lo cuida, solo si la capacidad está activa en el lugar |
| `A3GestorAdmin`, `GestionPedidosDPV` | Gestión |
| `A4AuditorDatosAbiertos`, `TraceabilityAndEvidenciasPanel` | Datos y auditoría |
| `MapaLecturaPanel`, `TerritoriosMap`, `ItinerarioNodoPanel` | Mapa |
| `PortalPanel`, `InicioQueEs`, `InstitucionPanel` | Portal |
| `TopBarHeader`, `NavDestinos`, `TerritorialNavStrip`, `SyntheticModeWarningBanner` | Carcasa |
| `FederatedCompareView` | Mapa: queda en el producto por decisión de la DH (P-1), con ficha propia que no compara ni ordena lugares |
| `ShowcaseRecorridoPanel` | Más: queda en el producto (P-1) |
| `lab/`, `stage-*`, lentes (SOST, CUEN, UCI, HQSL, MORF y otras), `WorkspacePanel`, `MontajePlataforma` | Laboratorio (`lab.html`) |

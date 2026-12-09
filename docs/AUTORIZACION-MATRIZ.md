# Matriz de autorización — RFC-006 (#577, épica #531)

> Espejo humano de `apps/api/src/lib/autorizacion.ts`. El diente anti-drift
> (`apps/api/src/obje-rfc006-autorizacion.test.ts`) contrasta esta tabla
> contra el código real de `apps/api/src/routes/` en cada corrida de CI:
> agregar una ruta, un guard o un archivo sin actualizar la matriz, el test
> y este documento hace fallar el build.

## Canon que la matriz custodia

- **R8 fail-closed**: sin `JWT_SECRET` (>= 16 chars) todo `requireJwt`
  responde 503 — la identidad queda CERRADA, nunca abierta por defecto.
- **ADR-031**: roles `ciudadano | visitante | moderador | admin`. El
  visitante es SOLO LECTURA v0.2 (la API es la compuerta: 403 real).
- **RFC-006 (#577)**: `requireJwt` valida además el epoch de sesión (claim
  `ses` del JWT contra la columna `usuarios.session_epoch`) cuando el
  token lo trae; `POST /api/me/logout-all` incrementa la columna y todo JWT
  emitido antes queda inválido (401), sin tabla de sesiones (stateless se
  conserva: la columna es un contador, no un registro de sesión).
- `jwtRefs` es un conteo de TEXTO (import + usos + menciones en comentario):
  su fuerza no es semántica, es que ningún cambio pasa desapercibido.

## Matriz (35 archivos de ruta)

| Archivo | Endpoints | Guard | Roles en escritura |
|---|---|---|---|
| `activos.ts` | 3 | `requireJwt` | `requireRole('admin', 'moderador')` |
| `amenazas.ts` | 2 | público | — |
| `apoyoLaboral.ts` | 5 | `requireJwt` | — |
| `atlas.ts` | 1 | público | — |
| `auth.ts` | 4 | `requireJwt` | — |
| `capacidades.ts` | 5 | `requireJwt` | — |
| `comercios.ts` | 11 | `requireJwt` | `requireRole('admin', 'moderador')` |
| `comunicacion.ts` | 3 | `requireJwt` | `requireRole('admin')` |
| `convenios.ts` | 5 | `requireJwt` | `requireRole('admin')` |
| `corredores.ts` | 2 | público | — |
| `curricular.ts` | 3 | `requireJwt` | `requireRole('admin')` |
| `destrezas.ts` | 4 | `requireJwt` | — |
| `events.ts` | 1 | público | — |
| `evidencias.ts` | 1 | público | — |
| `fichasValoracion.ts` | 3 | `requireJwt` | `requireRole('admin', 'moderador')` |
| `fuentes.ts` | 6 | `requireJwt` | `requireRole('admin')` |
| `health.ts` | 2 | público | — |
| `healthDetailed.ts` | 1 | `requireJwt` | `requireRole('admin')` |
| `me.ts` | 3 | `requireJwt` | `requireRole('admin', 'ciudadano', 'moderador')` |
| `mediadores.ts` | 2 | `requireJwt` | `requireRole('admin')` |
| `modeloFederado.ts` | 1 | público | — |
| `nodos.ts` | 12 | público | — |
| `oportunidades.ts` | 9 | `requireJwt` | `requireRole('admin', 'moderador')` |
| `patrimonio.ts` | 7 | `requireJwt` | `requireRole('admin', 'moderador')` |
| `pedidos.ts` | 4 | `requireJwt` | `requireRole('admin')` |
| `portafolios.ts` | 4 | `requireJwt` | `requireRole('admin', 'ciudadano', 'moderador')` |
| `pps.ts` | 3 | `requireJwt` | `requireRole('admin')` |
| `practicas.ts` | 1 | `requireJwt` | `requireRole('admin')` |
| `productos.ts` | 7 | `requireJwt` | `requireRole('admin', 'moderador')` |
| `reportes.ts` | 5 | `requireJwt` | `requireRole('admin', 'moderador')` |
| `salud.ts` | 2 | `requireJwt` | `requireRole('admin')` |
| `sellos.ts` | 2 | público | — |
| `showcase.ts` | 1 | público | — |
| `tallerTransito.ts` | 5 | `requireJwt` | — |
| `territorios.ts` | 5 | público | — |

## Notas por archivo

- `auth.ts`: register / register-visitante / login son públicos (rate
  limit R5a); `GET /api/auth/me` exige `requireJwt` con cualquier rol.
- `me.ts` (RFC-006): `PUT /residencia` ciudadano|moderador|admin (el
  visitante es solo lectura); `GET /export` y `POST /logout-all` aceptan
  cualquier rol autenticado — todo titular ejerce ARCO sobre SUS datos.
- `healthDetailed.ts`: admin (expone internals operativos, ADR-031).
- Los archivos `público` (sin jwt) son lectura anónima honesta: health,
  territorios, nodos/subnodos, corredores, atlas, amenazas, events,
  evidencias, modeloFederado, sellos, showcase.
- `actoresSociales.ts` (M0-S1 #482, épica #459 Plataforma Social León XIV): `GET /api/actores-sociales` público (lectura honesta, orden cronológico anti-ranking R5/ADR-036); `POST /api/actores-sociales` con `requireJwt` (cualquier rol autenticado — la escritura jamás es anónima) y `GET /api/actores-sociales/:id` ficha pública anónima. Anti-PII Ley 25.326 (ADR-027); mediación bilateral sin datos de contacto (ADR-041).
- `hogares.ts` (M0-S1 #482): `POST /api/hogares` con `requireJwt`; `GET /api/hogares/agregado` público k-anónimo con gate ≥5 (ADR-069). Sin geometría exacta (ADR-042): el domicilio individual jamás se lista.
- `referentes.ts` (M0-S2 #483): `GET /api/referentes` público (lectura honesta con estados `propuesto | ratificado`, orden cronológico anti-ranking R5/ADR-036); `POST /api/referentes` y `POST /api/referentes/:id/ratificar` SOLO admin — curaduría institucional del padrón y ratificación como acto de la DH (ADR-031/044): el mandato jamás se persiste (solo su hash sha256 truncado) y el alias es pseudónimo anti-PII (Ley 25.326/ADR-027).
- `referenciasExternas.ts` (M0-S3 #484): `GET /api/referencias-externas` público (lectura honesta con `estado_lectura` computado en lectura: `unverified | stale | verificada` — ADR-038; orden cronológico anti-ranking R5/ADR-036); `POST /api/referencias-externas` con `requireJwt` (cualquier rol autenticado — la escritura jamás es anónima): enlazar, jamás copiar (DL-7/ADR-043) — nace `unverified` (R15), idempotencia sha256 → 409, anti-PII sin eco (Ley 25.326/ADR-027) y guard `cor_*` → 400 (los corredores viven en su dominio, jamás se duplican — ADR-047/049).
- `conexiones.ts` (M1-S1 #487): `GET /api/conexiones` público (lectura honesta con `estado_lectura` computado en lectura: `propuesta | aceptada | expirada` — ADR-038; orden cronológico anti-ranking R5/ADR-036) y `GET /api/conexiones/sugerencias` público (reglas versionadas `v1` transparentes, jamás score); `POST /api/conexiones` y `POST /api/conexiones/:id/aceptar` con `requireJwt` (cualquier rol autenticado): aceptación SIEMPRE humana y bilateral en 2 pasos (ADR-046) — anti-PII sin eco (Ley 25.326/ADR-027), idempotencia `par_hash` → 409 (un vínculo por par) y en v1 solo actores no-persona (mediación bilateral, ADR-041).
- `scoringSocial.ts` (M1-S2 #486): `GET /api/scoring-social/formula` público (publicación única y anónima de la fórmula social v1 — ADR-047: sin fórmula pública no hay puntaje, R15; pesos explícitos que suman 1.0, jamás score opaco ni ranking — R5/ADR-036). Solo lectura: no hay escritura en este dominio.
- `cuidados.ts` (M4-S1 #491 + M4-S2 #489, épica #459 Plataforma Social León XIV): `POST /api/cuidados/perfil` con `requireJwt` (cualquier rol autenticado — la escritura jamás es anónima; anti-PII sin eco Ley 25.326/ADR-027, idempotencia sha256 → 409) y `GET /api/cuidados/perfil/agregado` público k-anónimo con gate ≥5 (ADR-069). Perfil funcional SIN diagnóstico (ADR-051): el contrato `.strict()` rechaza campos ajenos y el enum de categorías es cerrado; sin geometría (patrón hogares, ADR-042). M4-S2 (#489, ADR-052/D12) agrega `POST /api/cuidados/ofertas` + `POST /api/cuidados/ofertas/:id/estado` con `requireJwt` (oferta solo de actor no-persona, nodo del actor, referencia externa ENLAZADA, anti-PII sin eco, idempotencia → 409; estado honesto SOLO quien publicó — 403 si no) y lecturas públicas `GET /api/cuidados/ofertas` + `GET /api/cuidados/ofertas/:id` (cronológico anti-ranking, R5/ADR-036; 404 honesto sin eco). M4-S3 (#490, ADR-051/CDPD art.12) agrega `POST /api/cuidados/demandas` con `requireJwt` (consentimiento_confirmado LITERAL `true` — la persona declara su propia necesidad; anti-PII sin eco; idempotencia → 409) y `GET /api/cuidados/demandas/agregado` público k-anónimo con gate ≥5 (ADR-069, honesto `suficiente:false` con k<5). Visibilidad restringida: no existe listado ni ficha individual de demandas (CDPD art.12). M4-S4 (#488, ADR-053) agrega `POST /api/cuidados/vinculos`, `POST /api/cuidados/vinculos/:id/aceptacion` y `POST /api/cuidados/vinculos/:id/evaluacion` con `requireJwt`: propuesta oferta↔demanda del mismo nodo, DOBLE ACEPTACIÓN BILATERAL REAL (quien acepta jamás es quien propuso — 409 si no), revisión declarada a 30 días y evaluación participativa de la persona cuidada (CDPD art.12), con anti-PII sin eco e idempotencia → 409. M4-S5 (#492, ADR-053) agrega `POST /api/cuidados/indice/recompute` con `requireJwt` (recompute idempotente en `kpi_snapshots`, gate k≥5 ADR-069 → `insuficiente_datos`) y `GET /api/cuidados/indice` público (cartografía agregada sin geometría con fórmula publicada — ADR-047/R5: sin fórmula pública no hay puntaje).

- `reciprocidad.ts` (M3-S1 #493 + M3-S2 #498, épica #459 Plataforma Social León XIV): `POST /api/reciprocidad/acreditaciones` con `requireJwt` (cualquier rol autenticado — la escritura jamás es anónima): emisión SOLO contra actividad verificada (ADR-055: enum cerrado con evidencia obligatoria a nivel contrato; hoy `cuidado_vinculo` activo con revisión a 30 días vigente — los demás motivos quedan a la espera de sus dominios, fase 2 congelada tras `mutual_credit=false`, ADR-054); anti-PII sin eco (Ley 25.326/ADR-027), idempotencia sha256 → 409 y hash chain append-only (ECO-9): el rechazo NO se oculta — fila con `motivo_rechazo` visible (R15). `GET /api/reciprocidad/acreditaciones/mias` con `requireJwt` (solo el titular, pseudónimo sha32) y `GET /api/reciprocidad/ledger/verificacion` público (integridad del eslabonado sin exponer filas de personas — los saldos agregados k-anónimos llegan con M3-S3, ADR-069). M3-S2 agrega `tiempo_gastos` (ADR-056): `POST /api/reciprocidad/gastos` con `requireJwt` (propuesta de canje/intercambio/transferencia familiar; la transferencia exige hogares reales y respeta el tope mensual por hogar, default propuesto 20 h a ratificar con piloto), `POST /api/reciprocidad/gastos/:id/aceptar` y `POST /api/reciprocidad/gastos/:id/rechazar` con `requireJwt` SOLO para la contraparte (la doble aceptación jamás es unilateral; el rechazo exige motivo visible, R15), `GET /api/reciprocidad/gastos/mias` con `requireJwt` (solo emisor o contraparte) y `GET /api/reciprocidad/ledger/verificacion/gastos` público (cadena íntegra sin filas de personas). M3-S3 (#497) agrega `GET /api/reciprocidad/saldos/mi-saldo` con `requireJwt` (SOLO el saldo propio del titular, derivado en lectura del ledger — nunca escritura directa, ADR-054) y `GET /api/reciprocidad/saldos/resumen` público (agregado por nodo con compuerta k≥5 ADR-069: debajo, `insuficiente_datos` con null — null ≠ 0, R15; jamás filas de personas). M3-S4 (#495) agrega `tiempo_sumideros` (ADR-054, conexión C13 Índice de Acogida — rezago de reciprocidad): `POST /api/reciprocidad/sumideros` con `requireJwt` (alta en el catálogo de canje desde el día uno — anti-rezago IJCCR; anti-PII sin eco ADR-027; idempotencia sha256 → 409) y `PATCH /api/reciprocidad/sumideros/:id/estado` con `requireJwt` (activo | agotado | retirado con motivo visible — el agotamiento se declara, jamás se oculta, R15); `GET /api/reciprocidad/sumideros` y `GET /api/reciprocidad/sumideros/cobertura` públicos sin PII (jamás `publicado_por_hash`; regla honesta: subnodo sin ≥2 sumideros activos → `cumple_minimo: false`, no se activa).

- `comision.ts` (M3-S5 #494, épica #459 Plataforma Social León XIV — ADR-057, extensión D4): `POST /api/comision/mandatos` con `requireJwt` (el mandato de la comisión emisora del nodo nace `pendiente_ratificacion` — la firma real es acto de la DH, ADR-031/044; un solo mandato no derogado por nodo → 409) y `POST /api/comision/mandatos/:id/ratificar` con `requireJwt` (registro del acto, doble decisión jamás unilateral — R15); `POST /api/comision/resoluciones` con `requireJwt` SOLO con mandato ratificado (409 honesto si no — gobernanza ejecutora, nunca legisladora paralela, M7) con numeración secuencial por nodo y anti-PII (ADR-027); `POST /api/comision/resoluciones/:id/derogar` con `requireJwt` (motivo visible, el documento queda en el libro, R15); `GET /api/comision/documentos` y `GET /api/comision/cobertura` públicos sin PII (jamás `created_by_hash`; cobertura honesta: `sin_mandato` | `pendiente_ratificacion` | `ratificado`, `null ≠ 0`). Los saldos individuales jamás se tocan desde este dominio (ADR-057).

- `capacidades.ts` (M5-S1 #499, épica #459 Plataforma Social León XIV — ADR-058): `POST /api/capacidades/perfil` con `requireJwt` (UN perfil de fortalezas por persona: re-post → 409; anti-PII sin eco, Ley 25.326/ADR-027; sello `capacidades.perfil_declarado` sin PII con rollback R4/R15), `GET /api/capacidades/perfil/mi` con `requireJwt` (ficha del PROPIO perfil — el CUD aparece como booleano, jamás el documento) y `PATCH /api/capacidades/perfil` con `requireJwt` (la persona actualiza SUS fortalezas, SUS ajustes preferidos y SU visibilidad — NUNCA default público, ADR-058; sello `capacidades.perfil_actualizado` con rollback); `POST /api/capacidades/perfil/cud-enlace` con `requireJwt` (CUD como referencia externa OPT-IN, federación D3/C15: solo referencias declaradas por la misma persona — 403 si es ajena; el documento jamás viaja ni se copia, DL-7; sello `capacidades.cud_enlazado` con rollback); `GET /api/capacidades/agregado` público sin PII (por fortaleza, gate k≥5 ADR-069 → debajo `insuficiente_datos`, null ≠ 0; ajustes preferidos y CUD jamás entran al agregado; insumo C13 del Índice de Acogida — la fórmula v0 ADR-053 no se toca). Sin campo de limitaciones ni diagnóstico: el contrato .strict() los rechaza por construcción (Ley 25.326).

- `tallerTransito.ts` (M5-S3 #500, épica #459 Plataforma Social León XIV — ADR-060): `POST /api/talleres-transito/talleres` con `requireJwt` (alta del taller — organización/institución/cooperativa, JAMÁS persona, ADR-041; nace `en_taller` con plan null → `sin_plan_transito` VISIBLE, R15; federación C15: referencia externa ENLAZADA, jamás copiada, DL-7; anti-PII sin eco; idempotencia sha256 → 409; sello `taller_transito.alta` con rollback R4/R15), `PATCH /api/talleres-transito/talleres/:id/plan` con `requireJwt` (declara/reemplaza el plan de tránsito — SOLO quien publicó, 403 si no; sello `taller_transito.plan_declarado` con rollback) y `POST /api/talleres-transito/talleres/:id/estado` con `requireJwt` (transición por matriz CERRADA: en_taller → en_transito → insercion_inclusiva, Ley 26.816/Res. 213/2026 — 409 honesto si no; sello `taller_transito.estado` con rollback); `GET /api/talleres-transito/talleres` y `GET /api/talleres-transito/talleres/cobertura` públicos sin PII (jamás `created_by_hash`; `plan_estado` COMPUTADO en lectura — R15; «X de N» honesta; k≥5 no aplica: agregado sobre recursos institucionales, precedente sumideros M3-S4). La crítica CRPD es regla de diseño, NO exclusión.

- `destrezas.ts` (M5-S4 #501, épica #459 Plataforma Social León XIV — ADR-046/055): `POST /api/destrezas` con `requireJwt` (alta de la oferta de destreza — TODA persona puede ser oferente, modelo Nazaret, a diferencia de las ofertas M4 de organizaciones ADR-041; la destreza reusa el enum CERRADO de fortalezas de M5-S1; nace `activa`; anti-PII sin eco; idempotencia sha256 titular|destreza|nodo → 409; sello `destrezas.oferta_declarada` con rollback R4/R15), `PATCH /api/destrezas/:id/estado` con `requireJwt` (activa|pausada — SOLO el titular de la oferta, 403 si no; sello `destrezas.oferta_estado` con rollback); `GET /api/destrezas` público sin PII (jamás `titular_hash`/`created_by_hash`; solo ofertas `activa` — la pausada sale del catálogo; orden cronológico anti-ranking R5/ADR-036) y `GET /api/destrezas/agregado` público sin PII (por destreza, gate k≥5 ADR-069 → debajo `insuficiente_datos`, null ≠ 0; agregado sobre PERSONAS oferentes, precedente capacidades M5-S1; insumo C13 del Índice de Acogida). `costo_horas` null = sin costo declarado (R15): liquidable en horas vía M3 (ADR-054) — la emisión en el ledger entra cuando ADR-055 gane el motivo destreza_intercambio con su evidencia: nota C14 honesta, no se inventa la emisión aquí.

- `apoyoLaboral.ts` (M5-S2 #496, épica #459 Plataforma Social León XIV — ADR-059): `POST /api/apoyo-laboral` con `requireJwt` (la PERSONA declara su propia inserción laboral con apoyo — autodeterminación, patrón Ayho/ONCE; nace `ofrecida`, R15; el empleador opcional es organización JAMÁS persona, ADR-041; anti-PII sin eco; idempotencia sha256 titular|puesto|nodo → 409; sello `apoyo_laboral.ofrecida` con rollback R4/R15), `PATCH /api/apoyo-laboral/:id/estado` con `requireJwt` (matriz CERRADA: ofrecida → en_prueba → acompañada → consolidada, con `con_apoyos_permanentes` como FINAL DIGNO desde acompañada — el apoyo se sostiene, no se retira; SOLO el titular, 403; sello `apoyo_laboral.estado` con rollback), `PATCH /api/apoyo-laboral/:id/preparador` con `requireJwt` (el preparador laboral — extensión referentes R9/D4 — se autodeclara acompañante: acompaña y valida revisiones, NUNCA decide el estado; v0 sin padrón ratificado: queda SELLADO, nota honesta; sello `apoyo_laboral.preparador` con rollback) y `PATCH /api/apoyo-laboral/:id/revision` con `requireJwt` (revisión periódica cada 30 días, espejo M4 — titular O preparador; solo con apoyo activo: 409 en ofrecida/consolidada; la vencida se COMPUTA en lectura y se expone, ADR-038; sello `apoyo_laboral.revision` con rollback); `GET /api/apoyo-laboral/cobertura` público sin PII (por nodo, gate k≥5 ADR-069 — agregado sobre PERSONAS, precedente capacidades M5-S1; «X de N» honesta que nace insuficiente, DL-5/R15; `revision_vencidas` computado; insumo C13). NO hay lectura individual ni catálogo público de inserciones (Ley 25.326/ECO-1).

- `mercado.ts` (M2-S1 #503, épica #459 Plataforma Social León XIV — ADR-062/D22): `POST /api/mercado/ciclos` con `requireJwt` (el ciclo de pedido lo declara un actor organizacional — JAMÁS persona, ADR-041; nace `borrador`, R15; anti-PII sin eco; idempotencia sha256 nombre|nodo|subnodo|titular → 409; sello `mercado.ciclo_declarado` con rollback R4/R15), `PATCH /api/mercado/ciclos/:id/estado` con `requireJwt` (matriz CERRADA: borrador → abierto → cerrado → entregado; `cancelado` con motivo EXIGIDO desde borrador/abierto — D23: la deuda se declara, no se maquilla; SOLO quien declaró el ciclo, 403; sello `mercado.ciclo_estado` con rollback) y `GET /api/mercado/ciclos` público sin PII (catálogo honesto sin hashes + resumen por nodo: los ciclos son RECURSOS agregados, no personas — 0 honesto DL-5, sin gate k≥5 con precedente sumideros/taller_transito; sin pagos en v1 ADR-064). **M2-S2 #504:** suma `POST /pedidos`, `PATCH /pedidos/:id/estado` y `GET /pedidos` (misma matriz: quien produce declara su pedido en ciclos ABIERTOS con sesión — ADR-041; SOLO quien declaró mueve estado; `cancelado` exige motivo D23; `entregado` exige evidencia de liquidación externa — ADR-064 sin pagos; catálogo público sin hashes y JAMÁS orden por precio — R5/ADR-036).

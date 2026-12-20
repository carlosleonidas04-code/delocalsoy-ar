# ADR-088 — Hiperlocalidad recursiva: un solo contrato territorial a toda escala

| | |
|---|---|
| Estado | RATIFICADO por la DH 2026-12-19 (D-LR-1 a D-LR-4; D-LR-5 y D-LR-6 para más adelante) |
| Fecha | 16-dic-2026 |
| Autor | Claude (diseño y auditoría). Conformidad técnica R12 de agent-vibe dada el 19-dic-2026 en el PR #1055 |
| Base | Lectura de `main @ bb885ef` (PR #1028, Tanda 6). No ejecuté nada |
| Número | Confirmado al aterrizarlo en el repo: ADR-088 (PR #1054, 19-dic-2026). El último ADR ratificado que encontré es el 087 (29-nov-2026); el 086 figura solo como propuesta en `docs/INTER_TERR_DISENO_v0.1.md` |
| Alcance del PR | Solo docs: 0 rutas, 0 contratos, 0 migraciones |

> **Nota de verificación (19-dic-2026, `main @ 7ae3427`).** Este ADR todavía no está en el repo, pero el número 088 ya está en uso: lo citan seis archivos de `apps/api/src` (entre ellos `invariantes-territoriales.test.ts` y `conteos-esperados.ts`), `docs/EVIDENCIA.md`, la fila del ADR-090 en `docs/DECISIONES.md` y los ADR-089 a 092. Datos de hoy, sobre una base propia con las semillas de `seed.mjs`: 19 nodos y 1.443 subnodos, 166 de ellos con `parent_key`. El catálogo web tiene 1.396 entradas y todas apuntan a una clave que existe en la base (#1051). La especificación del slice S1 está en `docs/rediseno/`, I-1 a I-5 corren en CI desde el #1046 y los conteos de las pruebas viven en una sola fuente (`CONTEOS_ESPERADOS`, #1052). El estado no cambió: PROPUESTO, sin ratificar (D-LR-1).

## 1. Contexto (hechos leídos en main)

Entre el 14 y el 16-dic-2026 se cargó la red territorial de los 19 departamentos:

- PR #1014: 19 nodos y 238 subnodos (77 distritos, 129 parajes, 32 barrios), con mandato DH del 14/12.
- PR #1019: 11 altas y 198 entidades enriquecidas con id y centroide oficial desde el dump Georef `/asentamientos` (provincia 70, 282 registros). PR #1020 y #1021: centroides oficiales al catálogo web y `cod_ase` de los nodos.
- PR #1023 a #1028 (Tandas 1 a 6): barrios y asentamientos de GEOSanJuan, fuente alternativa ratificada por la DH el 15/12. Al cierre de la T3 el catálogo web tenía 976 entradas (19 nodos + 957 subnodos); sumando T4 (179), T5 (127) y T6 (114) dan unas 1.396 (suma mía, sin verificar contra la base).

El modelo ya es recursivo hacia abajo: `subnodos` se autorrelaciona por `parent_key`, cada fila lleva procedencia (`external_id`, `external_source`, `boundary_status`) y hasta el vínculo con el padre la lleva (`assignment_status`: directiva DH, cercanía provisional, sin verificar). En octubre la DH ratificó la Opción B (nodos + subnodos, VIG-R1, #167) frente a un árbol `TerritorialEntity`/`parentId`.

## 2. Problema

- El árbol arranca en el nodo: `nodos` son 19 filas sin padre ni estado de activación (solo `activo`), y `SanJuanNodeSlugSchema` es un enum cerrado.
- Tres contratos conservan copias de tres claves, hechas a propósito por un ciclo de imports: `ComercioNodoKeySchema` (`comercios.ts`), `ActorSocialNodoSchema` (`social.ts`) y `NodoKeyAtlasSchema` (`curricular.ts`). `plataformaTerritorial.ts` usa además ids propios (`nodo-…`). El contrato general dice 19; estos dicen 3.
- El registro de un lugar está partido por atributo: la identidad vive en la base (los seeds de barrios dejan `lat/lng` en NULL por ADR-036) y el punto con su ficha citada vive solo en el catálogo web estático (`nodosSubnodosCatalog*.ts`, un módulo por tanda). Ningún lado tiene el registro completo.
- Cada tanda cuesta un seed SQL, un módulo TypeScript, conteos fijos en tests (T5: 76/65/35/61) y un sello por alta (948 en la T3). En la T6 los tests del worker necesitaron timeout de 60 s por el backlog.
- Los veredictos de exclusión (Villa Aberastain, loteos «Casas de Campo», homónimos de Chimbas, etc.) viven en mensajes de commit.
- Varios documentos siguen citando el ADR-021 como «3 nodos».

## 3. Decisión

Se adoptan estos invariantes. Ninguno exige código por sí solo: ordenan los slices de la §7.

**I1. Un contrato por escala.** Provincia, departamento (nodo), distrito o localidad, barrio o paraje y subparaje responden las mismas cuatro preguntas: qué hay (activos), qué pasó (reportes y eventos), quién lo cuida (referentes y mediadores) y qué se hizo (historial y sellos). `type` es una etiqueta descriptiva; la profundidad no es estructural.

**I2. Opción B evolucionada, no revertida.** No se crea un árbol `TerritorialEntity`/`parentId`. El árbol completo se expone como vista de lectura que une `nodos` y `subnodos` (el padre de un subnodo es `COALESCE(parent_key, nodo_key)`), sin migrar datos. Una tabla física solo si la vista no alcanza, con evidencia (R4).

**I3. Una sola fuente por dato.** Cada atributo de un lugar vive en un solo sitio: la base. La web lo lee por API; el catálogo estático deja de crecer por tanda y se retira. Los puntos de barrios y su cita de ficha, hoy solo en el catálogo, pasan a la base (decisión D-LR-2).

**I4. Cargado no es activo.** El estado de activación se DERIVA en lectura, nunca se almacena (patrón ya usado: `sin_respuesta` de pedidos, `caducado` de avisos): `mapeado` (existe en el árbol) → `con_fuente` (hay fuente ingestada vigente que lo cita; en los docs, `fuente_registrada`) → `en_activacion` (al menos un referente o mediador con aval vigente) → `activo` (actividad orgánica sostenida varias semanas seguidas, no un pico; umbral a fijar por la DH, D-LR-3). Ningún lugar se declara activo sin persona real (Bloque 5, regla del agente territorial).

**I5. Toda cifra lleva escala y cobertura.** «N de M lugares», diciendo el nivel. Sin ranking ni comparación entre lugares ni entre niveles (R5/ADR-036). Las cantidades por departamento miden cuánto cubre la fuente, no el territorio (Rawson 207 altas y Angaco 11, en las tandas 3 y 4).

**I6. Agregados hacia arriba, contexto hacia abajo.** Los agregados respetan el mínimo de 5 (ADR-069): en lugares chicos el resultado es `insuficiente_datos` y se muestra el agregado del nivel superior, rotulado. Un lugar sin dato propio muestra lo del nivel de arriba como «dato del departamento…», nunca como suyo (R15).

**I7. Procedencia por fila, por vínculo y por exclusión.** Además de `external_source`, `external_id`, `boundary_status` y `assignment_status`, los veredictos de exclusión (homónimos, loteos, edificios) se registran como dato versionado, no solo en mensajes de commit (D-LR-5).

**I8. Nadie queda huérfano.** El reporte de un lugar sin referente sube al nivel superior hasta encontrar a una persona responsable. Quien valida no decide.

**I9. Vocabulario.** «Lugar» ya nombra la ficha patrimonial (`#lugar/:id`). En código y contratos el término genérico es `unidad_territorial`; en textos públicos se siguen usando nodo, barrio y paraje.

## 4. Relación con decisiones vigentes

| Decisión | Relación |
|---|---|
| ADR-021 (alcance v1: Capital, Caucete, Iglesia) | Se enmienda: la red posible pasa a 19 nodos (mandato DH 14/12). La activación sigue por evidencia (I4). Revisar los documentos que aún dicen «3 nodos» |
| VIG-R1 / Opción B (#167) | Se conserva (I2) |
| VIG-001 (`lat/lng` solo con punto público BAHRA/Georef) | Se enmienda solo si la DH ratifica D-LR-2 |
| ADR-035 (procedencia), ADR-036 (anti-ranking, punto público), ADR-069 (mínimo 5), ADR-084 (solo lectura), R15 | Se aplican sin cambios |
| ADR-085 (un solo catálogo de ofertas) | Mismo principio aplicado a lugares (I3) |
| R9 / R13 | Este ADR existe para no deshacer decisiones sin ADR |

## 5. Alternativas

- **A. Árbol `TerritorialEntity`/`parentId` (Opción A de VIG-R1).** Rechazada en octubre por duplicar dominio; sigue rechazada.
- **B. Seguir por tanda** (seed + módulo TS + conteos fijos). Rechazada: el costo crece con cada departamento y deja el registro partido.
- **C. Tabla física única `unidades_territoriales`.** Diferida: solo si la vista (I2) no alcanza, con medición.

## 6. Consecuencias y riesgos

- **Positivas:** sumar un lugar pasa a ser filas más una persona; una sola verdad por dato; la honestidad territorial se ve («N de M»).
- **Costos:** cambia contratos, así que cada slice pide mandato DH (R9); `App.tsx` exige orden M0; los tests de conteo se reescriben como invariantes.
- **Riesgos:** (1) mover los puntos GEOSanJuan a la base reabre la regla de VIG-001; (2) un estado derivado mal calculado mostraría «activo» sin serlo: se mitiga con tests de casos límite y vista de solo lectura; (3) mientras dure la transición catálogo y base pueden divergir: declarar la fecha desde la cual el catálogo no se edita.

## 7. Secuencia de slices (cada uno con mandato, PR y EV propios)

| S | Qué | Toca |
|---|---|---|
| S0 | Este ADR | docs |
| S1 | Una sola fuente (spec: `ESPECIFICACION_SLICE_UNA_SOLA_FUENTE.md`) | contrato, migración, web |
| S2 | Vocabulario único de nodos en un archivo hoja que importen comercios, social y curricular; decidir qué hacer con `NodoIdCanónicoSchema` (ids `nodo-…`, distintos de los slugs) | contratos |
| S3 | Vista `unidades_territoriales` (nodos ∪ subnodos), estado de activación derivado y «N de M» | migración (vista), API de lectura |
| S4 | Un sello por tanda (hash del manifiesto) en vez de uno por alta, y registro de exclusiones | sellos, scripts |
| S5 | Navegación recursiva: buscador, migas (paraje › distrito › departamento), «mi lugar» por ubicación, reportes que suben de nivel | web, enrutamiento |

S2 es independiente y puede ir primero. S1c y S5 tocan la navegación: conviene después de la ronda alfa OP-R3 (fechas a confirmar por la DH).

## 8. Decisiones para la DH

| ID | Decisión | Recomendación | Frena |
|---|---|---|---|
| D-LR-1 | Ratificar este ADR y confirmar su número | Ratificar | Todo |
| D-LR-2 | Dónde viven el punto y la ficha de los barrios GEOSanJuan | En `subnodos` (`lat/lng`, `external_source = geosanjuan`, `external_id` = n.º de ficha), enmendando la regla de VIG-001 | S1a |
| D-LR-3 | Umbral de «activo» | Fijar N y ventana; propuesta: 8 semanas seguidas con actividad orgánica y al menos un referente con aval | S3 |
| D-LR-4 | Etiqueta «barrios-gsn» en tandas de Caucete, Iglesia, Jáchal, Calingasta y otros fuera del Gran San Juan | Renombrar a «barrios y asentamientos (GEOSanJuan)» y revisar `zone` | S1a |
| D-LR-5 | Exclusiones como dato | Archivo versionado en `docs/` que lea el script de tandas (sin migración) | S4 |
| D-LR-6 | Sello por tanda | Nuevo tipo de sello con hash del manifiesto; actualiza la matriz de sellos | S4 |

**Ratificación (19-dic-2026, DH).** «Ratifico el ADR-088: D-LR-1 (el ADR y sus invariantes I1 a I9), D-LR-2 (puntos y fichas de GEOSanJuan en subnodos, enmendando VIG-001), D-LR-3 (umbral de «activo»: 8 semanas seguidas con actividad orgánica y al menos un referente con aval) y D-LR-4 (renombrar «barrios-gsn» a «barrios y asentamientos (GEOSanJuan)»). D-LR-5 y D-LR-6 quedan para más adelante.» Registrada también en la fila del ADR-088 de `docs/DECISIONES.md`. Los WP-1.5, WP-1.6 y WP-1.7 entran en la cola de la Ola 1 después del piloto; el orden fino lo fija la especificación de la Ola 3.

**Precisión del I1 (19-dic-2026, DH, pregunta P-2 del inventario de pantallas).** En pantalla, la escalera arranca en el departamento: San Juan entero no tiene expediente propio y se presenta en el Portal, con los 19 departamentos y su estado de activación. El I1 sigue valiendo para los datos.

## 9. Qué leí y qué no

Leí: `apps/api/src/routes/nodos.ts`; los mensajes de los commits #1014 a #1028; las definiciones de los enums de nodo en `comercios.ts`, `social.ts`, `curricular.ts` y `plataformaTerritorial.ts`; el schema Prisma (`nodos`, `subnodos`); los importadores del catálogo web.

No verifiqué: totales en la base, valores vigentes de `external_source` y `zone` en las tandas 4 a 6, peso del bundle web, resultado de CI, ni qué documentos siguen diciendo «3 nodos».

## 10. Fila para `docs/DECISIONES.md`

| ADR-088 | Hiperlocalidad recursiva: un solo contrato territorial a toda escala (unidad territorial = nodos ∪ subnodos; activación derivada; una sola fuente por dato; escala y cobertura en toda cifra) | Petición DH 2026-12-15 + ampliación a 19 departamentos (PR #1014–#1028) | RATIFICADA por la DH 2026-12-19 (D-LR-1 a D-LR-4: el ADR y sus invariantes I1 a I9; puntos y fichas de GEOSanJuan en subnodos, enmendando la regla de VIG-001; umbral de «activo»: 8 semanas seguidas con actividad orgánica y al menos un referente con aval; renombrar «barrios-gsn» a «barrios y asentamientos (GEOSanJuan)». D-LR-5 y D-LR-6 quedan para más adelante. Conformidad técnica R12 de agent-vibe registrada en el PR #1055. WP-1.5, WP-1.6 y WP-1.7 entran en la cola de la Ola 1 después del piloto; el orden fino lo fija la especificación de la Ola 3) |

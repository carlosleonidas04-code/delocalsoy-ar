# Inventario de supuestos: planificación territorial (contrastado con el repo)

Fecha: 18-dic-2026. Contrastado en lectura contra `carlosleonidas04-code/delocalsoy-ar`, rama principal, commit `bb885ef` (16-dic-2026). Solo leí `packages/db/prisma/schema.prisma`, `packages/contracts/src/index.ts`, `apps/api/src/lib/kanon.ts`, los seeds, `docs/DECISIONES.md`, `docs/REGISTRO_ADRS_RATIFICADOS.md` y `apps/web/src/styles.css`. No ejecuté nada ni vi las rutas de la API. Nada de lo propuesto existe todavía. Estado: ✅ confirmado en el repo · ⚠️ parcial · ❌ no está · ❓ no pude verificar.

| N.º | Supuesto | Estado | Qué encontré |
|---|---|---|---|
| S-1 | La escalera departamento › distrito › localidad › barrio/paraje › cuadra existe con esa relación | ⚠️ | `subnodos` tiene `type` = district, paraje, subparaje, locality, barrio, con `parent_key` jerárquico y `boundary_status`. No hay tipo «departamento» en el enum, aunque los 19 departamentos figuran como nodos. No existe «cuadra» ni «tramo» en esa tabla |
| S-2 | Existen categorías de reporte de iluminación, veredas y paradas | ⚠️ | `categorias` es por nodo y por `code`, con códigos como `insufficient_lighting`, `accessibility` (veredas, rampas y cruces), `waste_dumping`, `sewer_drainage`, `missing_shade_trees`, `active_mobility_risk`. La capa `parada_transporte` existe en Iglesia y nace vacía (sin padrón verificado). No hay categoría propia de parada de colectivo, ruido ni carteles |
| S-3 | No existe la figura «pedido a organismo» | ❌ (falso) | Existe la tabla `pedidos`: bloque A–E, destinatario, fecha real de presentación, plazo, estado (presentado, respondido en plazo, respondido tardío) y `evidencia_cluster_keys`. Hoy modela la nota a DPV; hay que ver si se generaliza |
| S-4 | El mínimo de 5 se calcula en servidor | ✅ | `apps/api/src/lib/kanon.ts`: `K_ANON_MINIMO = 5`, base < 5 devuelve `null` e `insuficiente_datos`, nunca 0, más auditoría anti-reidentificación (ADR-069) |
| S-5 | Compatibilidad con SPEC-RAG-001 | ❓ | No la busqué |
| S-6 | Se pueden guardar líneas y polígonos vinculados a varias unidades | ❌ | `features`, `territorios` y `reportes` son puntuales (`geometry(Point,4326)`). Los corredores no tienen geometría de línea: son cadenas de segmentos hito-a-hito o subnodo-a-subnodo |
| S-7 | Los cuatro estados de continuidad (continuo, cortado, ausente, sin dato) se pueden calcular | ⚠️ | `corredor_segmentos` tiene `secuencia`, `modos` (walk, bike, bus, car, unknown), `observaciones` de superficie y cruces, `observed_at` y `fuentes`; la API deriva «ok o ruptura» de la cadena. Hay base, pero no por elemento |
| S-8 | Las fotos se filtran contra personas y patentes | ❓ | Hay `detectaPII` en `anti-pii.ts` (texto). No vi filtro de imágenes |
| S-9 | El vínculo reporte–parada a 30 m sirve | ❓ | Hoy el servidor detecta duplicados a 100 m (ADR-039), como sugerencia y sin fusionar. Sirve de modelo para la sugerencia de vínculo |
| S-10 | Los colores de estado provisorios se pueden reemplazar por `--state-*` | ✅ | `styles.css` define `--state-verificado-fg`, `--state-pendiente-fg`, `--state-en-revision-fg`, `--state-publicado-fg`, `--state-rechazado-fg`, en claro y oscuro. El dorado y el celeste de las pantallas coinciden con `en-revision` y `publicado` en oscuro |
| S-11 | Las pantallas caben en 390 px | ❓ | No se probó en un dispositivo |
| S-12 | La matriz del ruido scrollea bien | ❓ | Ídem |
| S-13 | Los textos de derivación están bien dichos | ❓ | Los escribí yo; requieren revisión humana |
| S-14 | Los números y fechas de los tableros son de ejemplo | ✅ | Se rotulan así en cada tablero |

## Hallazgos nuevos que cambian el diseño
1. **La convergencia ya tiene un antecedente.** `reportes.cluster_key` agrupa por mismo dominio y categoría, ~500 m y 90 días (AMC). La convergencia de D-PI-26 es por **distintos temas en el mismo lugar**: se parece pero no es igual. Conviene reutilizar el cálculo y no duplicarlo.
2. **Los reportes ya tienen `dominio`.** Nueve valores (espacio_publico, infraestructura_vial, movilidad, agua_saneamiento, clima_ambiente, conectividad, servicios, produccion_rural, patrimonio). Los temas de planificación podrían colgar de esos dominios.
3. **`riesgo_inmediato` y `precision` ya existen** en `reportes`, útiles para derivar emergencias y respetar ADR-036.
4. **Los corredores existen** (`corredores`, `corredor_hitos`, `corredor_segmentos`) y exigen fuente por tramo (ADR-035). El corredor interurbano (Q3) debe apoyarse ahí y no crear una entidad paralela.
5. **Numeración de ADR.** En el repo el último ADR en `DECISIONES.md` es ADR-085, y el registro ratificado llega a ADR-087 (institución de la plataforma). Mis ADR-088 a 091 son consecutivos, así que no chocan; Vibe lo confirma al numerar.
6. **Las filas de `DECISIONES.md` usan otro formato** (ADR, decisión, origen, estado con R9 y fecha). La tabla de cierre debe adaptarse a ese formato antes de pegarse.

## Lo que sigue sin verificarse
Las rutas de la API, el filtro de imágenes, SPEC-RAG-001, el comportamiento de los tableros en un celular y la lectura de los textos de derivación por una persona.

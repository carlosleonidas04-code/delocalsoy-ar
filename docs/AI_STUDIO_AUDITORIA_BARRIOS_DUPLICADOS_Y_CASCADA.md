# [AI Studio] Auditoría de barrios duplicados, cascada de 3 niveles y pantallas sincronizadas

- **Base de referencia en GitHub:** `main @ a3f144cc`
- **Rama:** `ai-studio/docs-auditoria-barrios-duplicados-y-cascada`
- **Estado epistémico:** `staging_proposed_pending_ci` (sin labels automáticos; requiere veredicto DH y actualización coordinada de tests antes de modificar el catálogo en `main`).

## 1. Barrios duplicados verificados en `main @ a3f144cc` (15 pares GSN exactos)

Los siguientes 15 pares coexisten actualmente en `apps/web/src/lib/nodosSubnodosCatalog*.ts`. En el stage de AI Studio se pliegan en `matchIds` / `matchKeywords` del registro canónico para evitar duplicados visibles en desplegables sin romper identificadores históricos:

| Departamento | Alias a plegar | Registro canónico |
| --- | --- | --- |
| Capital | `sj_capital_b_san_martin` | `sj_capital_b_barrio_san_martin` |
| Calingasta | `sj_calingasta_b_barrio_centinela` | `sj_calingasta_b_barrio_centinela_barrio_centinela_iv` |
| Chimbas | `sj_chimbas_b_barrio_virgen_de_andacollo_i` | `sj_chimbas_b_barrio_andacollo_i` |
| Chimbas | `sj_chimbas_b_barrio_chimbas` | `sj_chimbas_b_barrio_chimbas_ii` |
| Pocito | `sj_pocito_b_barrio_el_cordillerano` | `sj_pocito_b_barrio_el_cordillerano_segunda_etapa` |
| Rawson | `sj_rawson_b_guemes` | `sj_rawson_b_barrio_martin_miguel_de_guemes` |
| Rawson | `sj_rawson_b_barrio_guillermo` | `sj_rawson_b_barrio_san_guillermo_loteo_san_guillermo` |
| Rivadavia | `sj_rivadavia_b_rivadavia_norte` | `sj_rivadavia_b_barrio_parque_rivadavia_norte` |
| San Martín | `sj_san_martin_b_barrio_sadop_sindicato_argentino_de_docentes_privados` | `sj_san_martin_barrio_sadop_bella_vista` |
| Santa Lucía | `sj_santa_lucia_b_las_moreras` | `sj_santa_lucia_b_barrio_las_moreras` |
| Santa Lucía | `sj_santa_lucia_b_alberdi` | `sj_santa_lucia_b_barrio_j_b_alberdi` |
| Santa Lucía | `sj_santa_lucia_b_la_don_arturo` | `sj_santa_lucia_b_villa_don_arturo` |
| Santa Lucía | `sj_santa_lucia_b_kennedy` | `sj_santa_lucia_b_barrio_kennedy` |
| Santa Lucía | `sj_santa_lucia_b_campodonico` | `sj_santa_lucia_b_barrio_campodonico_ex_barrio_gobernador_ingeniero_david_chavez` |
| Santa Lucía | `sj_santa_lucia_b_villa_maria` | `sj_santa_lucia_b_barrio_cooperativa_villa_maria` |

Adicionalmente, en el catálogo extendido del stage de AI Studio se consolidaron 7 alias complementarios (RedTulum / etapas previas): `sj_caucete_barrio_area_2`, `chimbas-barrio-las-calandrias`, `rivadavia-barrio-aramburu`, `rivadavia-barrio-huazihul`, `rivadavia-meglioli`, `rivadavia-barrio-natania-xv` y `valle-fertil-ischigualasto`. También se normalizó la grafía visible de `Barrio Aramburu` y `Barrio Huazihul`.

## 2. Impacto en pruebas de `main` (por qué NO se borró en este PR)

El test `apps/web/src/lib/nodosSubnodosCatalog.expansion.test.ts` verifica actualmente:
- `SUBNODOS_NAV_CATALOG.length === 19 + 1377` y conteos exactos por nodo en `PER_NODE`.
- `conPunto === 1370`.
- Spot-checks nominales por ID sobre `sj_capital_b_san_martin`, `sj_chimbas_b_barrio_chimbas` y `sj_chimbas_b_barrio_chimbas_ii`.

Para evitar romper CI ni pisar la conciliación catálogo-base `#1044`, el plegado de estos 15 IDs en `main` debe aplicarse en un PR dedicado una vez ratificado el recuento actualizado por la DH.

**Aplicado el 26-dic-2026 (EV-328).** La DH decidió ese día unir los 15 pares, también los seis que se le señalaron como dudosos (Virgen de Andacollo I, Guillermo, Centinela, SADOP, Chimbas y El Cordillerano). El catálogo pasa de 1.377 a 1.362 lugares, además de las 19 entradas históricas, y de 1.365 a 1.350 con punto. Las 15 entradas repetidas están en `apps/web/src/lib/nodosSubnodosRepetidos.ts`; la base conserva sus filas.

## 3. Cambios complementarios verificados en el stage de AI Studio

- **Cascada territorial estricta de 3 niveles** en los 19 departamentos: `1. Departamento (19)` → `2. Distrito / Localidad` → `3. Barrio / Paraje / Subparaje` (con sangría padre-hijo para subparajes y cubeta explícita para registros sin distrito padre en `null`).
- **Renombrado de «Valle de Iglesia» a «Iglesia»** (despachado en PR independiente `ai-studio/renombrar-iglesia`).
- **Sincronización de pantallas de stage**: módulos de Vecino (Inicio, avisos, mis reportes), Mercado (ofertas públicas, ficha y deep links), Social (cuidados, banco de horas y participación con privacidad k≥5) y Territorio/roles (lugares, DPV, moderación y auditoría).

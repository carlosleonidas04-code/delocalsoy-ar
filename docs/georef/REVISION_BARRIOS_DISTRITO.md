# Revisión de BARRIOS_DISTRITO.csv

- **Fecha:** 22-dic-2026. **Revisó:** Claude. **Base:** `main @ 4676387`.
- **Origen:** tabla armada por AI Studio y entregada por la DH el 22-dic-2026. Se sube sin cambios.
- **sha256:** `756a5cd773e8541dd7b5f3f0e0403e3229858c5a97061ee8fb6ca1bc41385edd`
- **Estado:** aceptada por la DH el 22-dic-2026, para cargar con las correcciones de este documento. La lista corregida es `BARRIOS_DISTRITO_CARGA.csv`.

## Qué trae

1.381 filas, una por barrio o paraje, sin claves repetidas.

| Certeza | Filas |
| --- | ---: |
| `por cercania` | 1.277 |
| `sin dato` | 96 |
| `confirmado` | 8 |

`por cercania` quiere decir que se eligió el distrito cuyo punto central queda más cerca. No es un límite oficial ni prueba que el barrio pertenezca a ese distrito.

## Qué se comprobó

- La `clave` de 1.335 filas existe en las semillas de `main`, incluidas todas las que proponen un distrito. Las otras 46 no están en la base y todas dicen `sin dato`.
- Los 15 barrios y parajes del catálogo web que faltan en la tabla son los 15 repetidos de `docs/AI_STUDIO_AUDITORIA_BARRIOS_DUPLICADOS_Y_CASCADA.md`.
- Se recalculó la distancia en 1.252 filas `por cercania` que tienen punto en el catálogo web. En 1.153 el distrito coincide con el más cercano. Las otras 99 usan puntos de distritos que no están en `main` o no coinciden.

## Qué se corrige al cargarla

### 1. Un distrito que no existe en la base (29 filas)

29 filas de Albardón apuntan a `albardon-campo-afuera`. Esa clave no existe. La decisión D5 ratificada (`packages/db/prisma/seed-subnodos-asentamientos-t1.sql`) dice que «Villa General San Martín - Campo Afuera» es `sj_albardon_villa_albardon`. Se carga así.

### 2. Filas que contradicen la base (28)

La base ya tiene un distrito para estos lugares y la tabla propone otro, o lo deja vacío. Tres de estas filas son también del punto 1. Queda el de la base.

| Departamento | Clave | En la base | En la tabla |
| --- | --- | --- | --- |
| 25 de Mayo | `sj_veinticinco_de_mayo_p_las_casuarinas` | `sj_veinticinco_de_mayo_villa_borjas_la_chimbera` | `sj_veinticinco_de_mayo_villa_santa_rosa` |
| Albardón | `sj_albardon_p_agua_amarga` | `sj_albardon_villa_albardon` | `albardon-campo-afuera` |
| Albardón | `sj_albardon_p_banos_del_salado` | `sj_albardon_villa_albardon` | `albardon-campo-afuera` |
| Albardón | `sj_albardon_p_banos_la_laja` | `sj_albardon_villa_albardon` | `albardon-campo-afuera` |
| Albardón | `sj_albardon_p_el_salado` | `sj_albardon_villa_albardon` | `sj_albardon_la_canada` |
| Angaco | `sj_angaco_p_el_bosque` | `sj_angaco_las_tapias` | `sj_angaco_villa_el_salvador_villa_sefair` |
| Angaco | `sj_angaco_p_punta_del_monte` | `sj_angaco_las_tapias` | `sj_angaco_villa_el_salvador_villa_sefair` |
| Calingasta | `sj_calingasta_p_villa_nueva` | `sj_calingasta_calingasta` | `sj_calingasta_tamberias` |
| Caucete | `sj_caucete_p_divisoria` | `sj_caucete_el_rincon` | `sj_caucete_las_talas_los_medanos` |
| Caucete | `sj_caucete_p_guayamas` | `sj_caucete_pie_de_palo` | `sj_caucete_las_talas_los_medanos` |
| Caucete | `sj_caucete_p_la_puntilla` | `sj_caucete_las_talas_los_medanos` | `sj_caucete_el_rincon` |
| Caucete | `sj_caucete_p_pozo_de_los_algarrobos` | `sj_caucete_pie_de_palo` | `sj_caucete_el_rincon` |
| Jáchal | `sj_jachal_p_gualcamayo` | `sj_jachal_villa_mercedes` | `sj_jachal_huaco` |
| Pocito | `sj_pocito_p_campo_de_batalla` | `sj_pocito_barrio_municipal` | `sj_pocito_villa_centenario` |
| Rawson | `sj_rawson_b_cgt_rawson` | `sj_rawson_rawson` | `sj_rawson_el_medanito` |
| Rawson | `sj_rawson_b_florencia_rawson` | `sj_rawson_rawson` | vacío |
| Rawson | `sj_rawson_b_hualilan` | `sj_rawson_rawson` | vacío |
| Rivadavia | `sj_rivadavia_b_camus` | `sj_rivadavia_rivadavia` | vacío |
| Rivadavia | `sj_rivadavia_p_banos_de_la_salud` | `sj_rivadavia_rivadavia` | `sj_rivadavia_quebrada_de_zonda` |
| Rivadavia | `sj_rivadavia_p_jardin_de_los_poetas` | `sj_rivadavia_rivadavia` | `sj_rivadavia_quebrada_de_zonda` |
| San Martín | `sj_san_martin_p_villa_lugano` | `sj_san_martin_barrio_sadop_bella_vista` | `sj_san_martin_villa_san_martin` |
| Sarmiento | `sj_sarmiento_p_cochagual` | `sj_sarmiento_punta_del_medano` | `sj_sarmiento_villa_media_agua` |
| Sarmiento | `sj_sarmiento_p_san_carlos` | `sj_sarmiento_las_lagunas` | `sj_sarmiento_villa_media_agua` |
| Sarmiento | `sj_sarmiento_p_tres_esquinas` | `sj_sarmiento_las_lagunas` | `sj_sarmiento_villa_media_agua` |
| Valle Fértil | `sj_valle_fertil_p_agua_cercada` | `sj_valle_fertil_astica` | `sj_valle_fertil_las_tumanas` |
| Zonda | `sj_zonda_p_agua_pinto` | `sj_zonda_villa_basilio_nievas` | `sj_zonda_sierras_azules` |
| Zonda | `sj_zonda_p_dique_los_caracoles` | `sj_zonda_villa_basilio_nievas` | `sj_zonda_sierras_azules` |
| Zonda | `sj_zonda_p_las_higueras` | `sj_zonda_villa_basilio_nievas` | `sj_zonda_sierras_azules` |

### 3. Parajes que la base deja sin distrito a propósito (17)

Las semillas los dejan como hijos directos del departamento, por estar lejos de cualquier distrito. La tabla les asigna uno por cercanía. Quedan sin distrito.

- `sj_veinticinco_de_mayo_p_la_tranca` (25 de Mayo)
- `sj_angaco_p_agua_bonita` (Angaco)
- `sj_calingasta_p_guanaquitos` (Calingasta)
- `sj_calingasta_p_laguna_blanca` (Calingasta)
- `sj_calingasta_p_laguna_erizos` (Calingasta)
- `sj_calingasta_p_los_azules` (Calingasta)
- `sj_calingasta_p_manantiales` (Calingasta)
- `sj_calingasta_p_mina_buenaventura` (Calingasta)
- `sj_calingasta_p_mina_el_pachon` (Calingasta)
- `sj_calingasta_p_placeta` (Calingasta)
- `sj_calingasta_p_portezuelo_de_la_totora` (Calingasta)
- `sj_calingasta_p_rincones_de_araya` (Calingasta)
- `sj_caucete_p_las_liebres` (Caucete)
- `sj_jachal_p_matias_sanchez` (Jáchal)
- `sj_jachal_p_porton_grande` (Jáchal)
- `sj_ullum_p_la_cienaga` (Ullum)
- `sj_ullum_p_la_invernada` (Ullum)

### 4. Lugares que ya son distritos (3)

`sj_pocito_barrio_municipal`, `sj_pocito_barrio_ruta_40` y `sj_san_martin_barrio_sadop_bella_vista` figuran en la base como distritos. La tabla los pone dentro de otro. Quedan como distritos.

### 5. Asignaciones dudosas

Se cargan como el resto de las filas por cercanía. Son las primeras que conviene confirmar.

- 246 filas `por cercania` están casi a igual distancia de dos distritos: el más cercano queda a más del 70 % de la distancia del segundo. Las que más tienen: Rawson (39), Santa Lucía (36), Capital (33), Albardón (27) y Caucete (22).
- 136 filas están a más de 5 km del distrito más cercano.

Las cuentas usan los puntos publicados en `nodosSubnodosCatalog*.ts`.

## Cómo se usa en el diseño del selector

El dibujo del selector de lugar toma la tabla con estas reglas: primero vale el distrito de la base; `albardon-campo-afuera` se lee como Villa Albardón; los parajes del punto 3 quedan sin distrito y los tres lugares del punto 4 siguen como distritos. Dentro de cada distrito se avisa «Agrupados por cercanía. Falta confirmar el distrito.».

## Cómo cargarla en la base

`BARRIOS_DISTRITO_CARGA.csv` tiene 1.108 filas, todas de barrios que hoy no tienen distrito. Columnas: `key`, `parent_key` y `assignment_status`. En 1.107 el estado es `nearest_district_provisional`; `sj_rivadavia_b_barrio_marquesado` lleva `dh_directive`.

Reglas para el PR de carga, que programa Vibe:

1. Va en una semilla nueva, después de las `seed-subnodos-*` actuales. Esas no se editan: usan `ON CONFLICT (key) DO NOTHING` y no cambiarían las filas ya creadas.
2. Actualiza `parent_key` y `assignment_status` solo donde `parent_key IS NULL`. Correrla dos veces no cambia nada la segunda vez.
3. No toca `lat`, `lng`, `boundary_status` ni los lugares que no están en la lista.
4. Los sellos `subnodo.creado` que ya existen no se reescriben. Cómo registrar el cambio de distrito se define en ese PR.
5. `apps/api/src/subnodos-capital-rutas.test.ts` espera `unverified` para el Barrio 12 de Octubre. Con la carga pasa a `nearest_district_provisional`, y la prueba se actualiza en el mismo PR. Hay que revisar también las cuentas de `subnodos-rutas.test.ts` y `subnodos-expansion-rutas.test.ts`.
6. Los lugares con distrito pasan de 166 a 1.274.
7. Donde se muestre el distrito de un barrio cargado por cercanía, se avisa que falta confirmarlo.
8. Los indicadores por distrito de `packages/db/src/kpi.ts` siguen `parent_key`, así que van a contar estos barrios dentro de su distrito provisional. El PR de carga tiene que mostrar ese cambio.
9. Los 15 registros repetidos no están en la lista. Se resuelven en el PR de barrios duplicados.

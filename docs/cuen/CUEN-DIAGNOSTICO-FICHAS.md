# CUEN-R3 — Diagnóstico de cuenca: ficha de caracterización

> Doc rector del módulo M-CUEN (épica #854). Formulación propia de DELocalSoy.AR (solo inspiración de diseño, patrón IICA). La ficha nace vacía de forma declarada: sin ingesta acreditada cada campo vale null con estado sin_ingesta (R15: el vacío no es un cero). Las anclas territoriales argentinas viven solo en CUEN-ANCLAS-AR.md, con estado unverified.

## 1. Qué es la ficha

La ficha de caracterización es el instrumento que ordena el diagnóstico de una cuenca o subcuenca en una sola lámina de lectura: qué es, qué jurisdicciones comparte, cómo está dividida, qué cursos y cuerpos tiene, dónde se mide, qué usos sostiene, qué potencialidades declara, qué conflictos documenta y qué actores participan. Es la base de la fase de diagnóstico y el insumo directo de la zonificación (CUEN-R2, sección 8).

## 2. Campos de la ficha y reglas de llenado

| Campo | Contenido | Regla de llenado |
| --- | --- | --- |
| denominacion | Nombre de la cuenca o subcuenca y su ubicación administrativa | Con fuente acreditada; sin ingesta, null. |
| comunas_compartidas | Jurisdicciones que comparten la cuenca | Lista declarada; alimenta la gobernanza compartida. |
| subcuencas | Subdivisiones internas y sus superficies | Superficies solo con fuente; nunca estimadas al vuelo. |
| cursos_y_cuerpos | Cursos principales, tributarios y cuerpos naturales o construidos | Federados de capas oficiales; jamás dibujados de memoria. |
| estaciones | Estaciones de medición de caudal y calidad dentro de la cuenca | Cada estación con su cobertura temporal declarada. |
| usos_por_categoria | Superficie, empleo, producto y demanda por categoría de uso | Cifras solo con fuente y fecha de corte; null ≠ 0. |
| potencialidades | Vocación y potencialidades territoriales declaradas | Se narran como lectura de aptitud, jamás como habilitación. |
| conflictos | Conflictos documentados con su estado de evidencia | Tipados según CUEN-R2 sección 6; evidencia declarada. |
| actores | Actores relevantes por rol y sector | Agregados (usuario / gestor × sectores); sin PII (Ley 25.326 / ADR-027). |

## 3. Estados honestos de cada campo

- **documentado con fuente:** existe ingesta acreditada con fecha de corte y cobertura.
- **declarado por actor:** testimonio o percepción (taller de percepción); se narra como testimonio, jamás como dato medido.
- **sin fuente ingerida:** el campo vale null y se muestra como «sin dato aún (no es un cero)».

## 4. Balance hídrico dentro del diagnóstico

La ficha incluye la lectura de balance (CUEN-R2, sección 5): oferta y demanda por periodo, disponibilidad legal separada de la física, agua superficial separada de la subterránea, y registro de eventos extremos. La diferencia entre disponibilidad legal y física se declara con fuente; nunca se calcula al vuelo ni se presenta como ranking de cuencas.

## 5. Actores en el diagnóstico

Los actores se relevan en la fase de preparación (identificación) y se consolidan en el diagnóstico:

- **Usuarios del agua:** requieren permiso según la normativa de asignación; su conocimiento empírico del caudal necesario es insumo del diagnóstico.
- **Gestores públicos:** autoridades de asignación, fiscalización y obras; la plataforma documenta sus roles y jamás sustituye sus decisiones.
- **Organizaciones de usuarios:** administran la distribución entre quienes tienen derechos; actores documentados, no habilitados por la plataforma («distinguido ≠ habilitado»).
- **Comunidad académica y técnica:** aporta medición, cartografía y método; se cita como fuente, no como actora institucional.
- **Comunidades y habitantes:** viven las consecuencias aguas abajo; su percepción entra por el taller de percepción como testimonio.

## 6. Del diagnóstico a la zonificación

La ficha completa habilita la lectura de aptitud: los tres criterios (suelo, hídrica, áreas valiosas) se evalúan sobre la información de la ficha y la matriz de decisión produce las categorías (protección / desarrollo con manejo / desarrollo productivo). La ficha nunca produce rankings ni asignaciones de uso.

## 7. Trazabilidad

- Lib: apps/web/src/lib/cuen.ts (FICHAS_CARACTERIZACION_CUENCA, campos nacidos null).
- Docs hermanos: CUEN-ZONIFICACION-METODO.md (R2), CUEN-OBJETIVOS-CONEXIONES.md (R4), CUEN-ANCLAS-AR.md (R5).

# C2 · Propuesta de tablas y vistas para el callejero INDEC (borrador de decisión)

- **Estado: PROPUESTA.** Nada de este documento está decidido ni aplicado. Cada punto termina en una decisión `D-C2-*` que la DH ratifica, cambia o rechaza. Sin migración, sin sellos, sin tocar la base (regla del carril C, plan 20-24 dic).
- **Mandato:** DH, chat del 20-dic-2026 («Runbook de fusión + propuesta C2»). C2 avanza como propuesta mientras llega la auditoría del jue 24.
- **EV:** EV-272. **Base de datos:** hallazgos del C1 (PR #1094), informe `docs/georef/C1_VALIDADOR_SECO_CALLES.md` con validador embebido (sha256 `5a006927…`). La ruta se resuelve al fusionar #1094; el orden de fusión está declarado en la cola #1085. **Todos los números citados abajo salen de ese único validador.**
- **Recorte:** San Juan, 7.257 entidades, sha256 `7e0604fb…9bd7` (manifiesto C0, PR #1087). Seeds verificados contra main: `seed.sql` `73b863d4…`, `seed-subnodos.sql` `9246f68d…`.

## 1. Objetivo

Definir el modelo de datos (tablas + vistas) con el que el recorte de calles INDEC se sirve a la plataforma (paso «Dónde» de Reportar, refes de ubicación, mapa), y dejar resueltas las cuatro decisiones que el C1 dejó abiertas. C3 materializa esto como migración borrador, sin sellos por alta.

## 2. Decisiones para la DH

### D-C2-1 · Deduplicación de los 39 pares de vías replicadas entre departamentos

**Hallazgo C1:** 39 pares con geometría IDÉNTICA que cruzan departamentos (la misma vía servida dos veces, una por cada departamento que atraviesa): Capital↔Rawson 13, Capital↔Rivadavia 12, Capital↔9 de Julio 10, 9 de Julio↔Rawson 2, Rawson↔Rivadavia 2; anillos del Gran San Juan (AV CIRCUNVALACIÓN, ACCESO ESTE, RUTA NAC 40). 0 pares dentro de la misma localidad censal.

- **A (recomendada).** Conservar AMBAS filas fuente (el id INDEC de cada lado sigue existiendo) y deduplicar en la vista `calles_unicas`: una fila por vía física, `id_canonico` = id menor del grupo (regla determinista), columnas `ids_miembros` y `departamentos` con todo el grupo. Trazable, reversible, el recorte queda reproducible byte a byte contra el manifiesto, y la atribución INDEC por departamento no se pierde.
- **B.** Fusionar físicamente en la migración (una sola fila por vía). Menos filas, pero pierde la atribución por departamento del dataset y complica re-verificar contra el manifiesto.
- **C.** No deduplicar. Los duplicados quedan visibles en listados y recorridos.

**Impacto de A:** el conteo público de vías pasa de 7.257 filas fuente a **7.218 vías físicas** (39 menos).

**Qué NO se deduplica:** los 483 nombres repetidos entre departamentos con geometría DISTINTA (homónimos: son vías distintas) y los 231 grupos con el mismo nombre en la misma localidad censal (fragmentos normales de una misma vía). Los fragmentos siguen como filas distintas; si un listado los quiere agrupar, se agrupan por (nombre, localidad censal) en la vista de lectura, sin fusión física.

### D-C2-2 · «CALLE S N»: 79 entidades sin nombre propio

**Hallazgo C1:** 79 entidades se llaman «CALLE S N».

- **A (recomendada).** El nombre fuente se conserva tal cual en la tabla; la vista `calles_etiquetas` agrega la columna `etiqueta` legible («calle sin nombre») y todo lo que se muestra al vecino sale por la vista; los listados de refes las agrupan bajo esa etiqueta.
- **B.** Reescribir el nombre a vacío en la tabla definitiva y etiquetar solo en pantalla.
- **C.** Dejar «CALLE S N» tal cual a la vista.

### D-C2-3 · Punto territorial de Caucete: dos definiciones distintas

**Hallazgo C1:** el centro del nodo caucete (corrección NODO-CAU R6, issue #145) queda a **0,556 km** del centroide de la localidad censal Caucete del dataset: la corrección del seed queda VALIDADA. En cambio `territorios.geom` de caucete está a **79 km** de ese centroide, sin una sola calle en 25 km a la redonda (12 entidades del borde este): dos puntos que dicen cosas distintas.

- **A (recomendada).** Re-definir `territorios.geom` de caucete al punto validado del nodo (la corrección R6 queda alineada entre nodo y territorio). Viaja como corrección de seed en el paquete C3 (borrador, sin sellos), declarada.
- **B.** Mantener el punto actual y documentar la divergencia. Riesgo: cualquier función «cerca del territorio» da mal.
- **C.** Usar el centroide de la localidad censal Caucete del dataset.

### D-C2-4 · Polígono departamental

**Hallazgo C1:** el repo NO tiene polígonos departamentales (`territorios.geom` son PUNTOS): la pertenencia estricta de una calle a un departamento por geometría es imposible hoy.

- **A (recomendada).** C3 usa la pertenencia por CAMPO del dataset (departamento INDEC, ya bien formado: 18 departamentos con calles, Santa Lucía sin ninguna). Los polígonos oficiales quedan como paquete aparte post-alfa si la DH los quiere.
- **B.** Incorporar polígonos INDEC ahora: agrega una dependencia de datos externos a la semana y frena el carril.
- **C.** Derivar polígonos aproximados de las calles. No recomendado: bordes sin cobertura, Santa Lucía quedaría vacía.

## 3. Propuesta de tablas y vistas (la materializa C3 como migración borrador)

Sigue el patrón existente del repo: Prisma no tipa `geometry`, la columna vive en la migración SQL versionada con índice GiST (mismo patrón que `geom Unsupported("geometry(Point,4326)")` de territorios/nodos).

### 3.1 Tabla única `calles` (sin tabla espejo)

La reproducibilidad la garantizan el manifiesto C0 y el sha256 del recorte, no una tabla espejo. Columnas:

| Columna | Tipo / nota |
|---|---|
| `id` | PK interno |
| `external_id` | id INDEC, UNIQUE (C1: 0 ids duplicados en el recorte) |
| `nombre` | fuente, tal cual (D-C2-2 se resuelve en vista) |
| `categoria` | CALLE 6.957 / PASAJE 117 / RUTA 74 / AV 90 / CJON 6 / ACC 13 |
| `departamento_id`, `departamento_nombre` | pertenencia por campo (D-C2-4) |
| `localidad_censal_id`, `localidad_censal_nombre` | 87 lcs; `localidad` del dataset viene null en el 100 % del recorte: NO se modela |
| `altura_inicio_derecha` … `altura_fin_izquierda` | 4 columnas previstas; en SJ vienen en cero todas |
| `geometria` | `geometry(MultiLineString, 4326)` (C1: 100 % MLS WGS84, 32.644 segmentos, 0 inválidos, 0 degenerados) |
| `hash_geometria` | sha256 de la geometría canónica: llave de la deduplicación D-C2-1 (la calcula el validador del C1) |
| `fuente` | INDEC; `etl_version` 13.0.0 del recorte; `fecha_carga` |

### 3.2 Vistas

- **`calles_unicas`** (D-C2-1): GROUP BY `hash_geometria`; `id_canonico` = id menor del grupo; `ids_miembros` y `departamentos` como arreglos. 7.218 filas esperadas.
- **`calles_etiquetas`** (D-C2-2): `calles` + `etiqueta` legible («calle sin nombre» para las 79 «CALLE S N»; el resto, nombre tal cual).
- **`calles_por_nodo`**: asocia calles a nodos/subnodos sembrados por proximidad al centro validado del nodo (C1: 617 Capital, 447 Caucete, 252 Iglesia dentro de los nodos sembrados; 5.941 fuera, esperado; Santa Lucía sin calles). El radio por nodo lo propone C3 con números; lo fija la DH.

### 3.3 Índices

UNIQUE en `external_id`; btree en `hash_geometria`, `departamento_id`, `localidad_censal_id`; GiST en `geometria`.

### 3.4 Reglas de C3 (citadas del plan)

- Migración BORRADOR: no se aplica sin veredicto; sin sellos por alta (regla del carril C).
- Carga idempotente (upsert por `external_id`), verificada contra el manifiesto C0: conteo 7.257, sha256 del recorte.
- D-C2-3 (si se ratifica la A) viaja como corrección de seed en el mismo paquete, declarada.

## 4. Verificación de este PR

- Docs puro: no toca código, pruebas, migraciones ni base. `compuerta` en failure esperado (CODEOWNERS docs/ sin label `r9-ratificado`).
- `docs/EVIDENCIA.md`: fila EV-272 solo-agregar; base verificada antes de editar (blob sha `4e70b85a…`, 382.885 B, contra el listado del directorio de main) y re-verificada tras el push (byte a byte).
- Números citados: todos del validador del C1 (sha256 `5a006927…`), re-ejecutable.

## 5. Matriz para la DH

| Decisión | Recomendación | Alternativas | Decide |
|---|---|---|---|
| D-C2-1 · deduplicación de los 39 pares | A: deduplicar en vista `calles_unicas` | B fusión física / C no hacer nada | DH |
| D-C2-2 · «CALLE S N» (79) | A: nombre fuente + etiqueta en vista | B vaciar nombre / C tal cual | DH |
| D-C2-3 · punto territorial caucete | A: punto validado del nodo (en C3) | B mantener / C centroide lc | DH |
| D-C2-4 · polígono departamental | A: pertenencia por campo; polígonos post-alfa | B ahora / C derivarlos | DH |

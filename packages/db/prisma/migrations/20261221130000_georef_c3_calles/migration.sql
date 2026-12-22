-- Carril C · C3 (BORRADOR, sin sellos por alta — regla del carril C, plan
-- 20-24 dic): callejero INDEC San Juan. Decisiones D-C2-1..4 ratificadas por
-- la DH el 21-dic-2026, opción A en las cuatro (matriz y hallazgos en
-- docs/georef/C2_PROPUESTA_TABLAS_VISTAS.md; números del C1, PR #1094).
--
-- Patrón del repo: Prisma no tipa `geometry`, la columna vive en la migración
-- SQL versionada con índice GiST (mismo patrón que territorios.geom,
-- Aterrizaje PR 2, issue #21). La carga NO viaja en el seed:
-- packages/db/scripts/cargar-calles.mjs (upsert idempotente por external_id,
-- ejecución posterior al veredicto de la auditoría).
--
-- Verificación ejecutable: los jobs `test` y `vertical` del CI aplican esta
-- migración con `db:deploy` sobre una base PostGIS 16-3.4 vacía en cada PR.

-- 1 · Tabla única `calles` (C2 §3.1: sin tabla espejo; la reproducibilidad la
--     garantizan el manifiesto C0 y el sha256 del recorte, no una copia)
CREATE TABLE "calles" (
    "id" TEXT NOT NULL,
    "external_id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "departamento_id" TEXT NOT NULL,
    "departamento_nombre" TEXT NOT NULL,
    "localidad_censal_id" TEXT NOT NULL,
    "localidad_censal_nombre" TEXT NOT NULL,
    "altura_inicio_derecha" INTEGER NOT NULL DEFAULT 0,
    "altura_fin_derecha" INTEGER NOT NULL DEFAULT 0,
    "altura_inicio_izquierda" INTEGER NOT NULL DEFAULT 0,
    "altura_fin_izquierda" INTEGER NOT NULL DEFAULT 0,
    "geometria" geometry(MultiLineString,4326) NOT NULL,
    "hash_geometria" TEXT NOT NULL,
    "fuente" TEXT NOT NULL,
    "etl_version" TEXT NOT NULL,
    "fecha_carga" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "calles_pkey" PRIMARY KEY ("id")
);

-- 2 · Índices (C2 §3.3): UNIQUE por external_id (idempotencia de la carga;
--     C1: 0 ids duplicados), btree por hash_geometria (deduplicación D-C2-1
--     y GROUP BY de la vista), pertenencia por campo (D-C2-4), GiST espacial
CREATE UNIQUE INDEX "calles_external_id_key" ON "calles"("external_id");
CREATE INDEX "calles_hash_geometria_idx" ON "calles"("hash_geometria");
CREATE INDEX "calles_departamento_id_idx" ON "calles"("departamento_id");
CREATE INDEX "calles_localidad_censal_id_idx" ON "calles"("localidad_censal_id");
CREATE INDEX "idx_calles_geometria_gist" ON "calles" USING GIST ("geometria");

-- 3 · Vista `calles_unicas` (D-C2-1, opción A ratificada): una fila por vía
--     física. Las 7.257 filas fuente se conservan TODAS en la tabla; la vista
--     agrupa por hash_geometria con id_canonico = id menor del grupo (regla
--     determinista) y expone el grupo completo (ids_miembros, departamentos):
--     trazable, reversible, reproducible contra el manifiesto C0.
--     Esperadas tras la carga: 7.218 filas (39 pares replicados entre
--     departamentos, hallazgo C1). NO se deduplican homónimos de geometría
--     distinta ni fragmentos intra-localidad (vías distintas).
CREATE VIEW "calles_unicas" AS
WITH "grupos" AS (
    SELECT
        "hash_geometria",
        MIN("id") AS "id_canonico",
        ARRAY_AGG("id" ORDER BY "id") AS "ids_miembros",
        COUNT(*) AS "entidades",
        ARRAY_AGG(DISTINCT "departamento_nombre" ORDER BY "departamento_nombre") AS "departamentos"
    FROM "calles"
    GROUP BY "hash_geometria"
)
SELECT
    g."id_canonico",
    c."external_id",
    c."nombre",
    c."categoria",
    g."ids_miembros",
    g."entidades",
    g."departamentos",
    c."departamento_id",
    c."departamento_nombre",
    c."localidad_censal_id",
    c."localidad_censal_nombre",
    c."geometria",
    g."hash_geometria",
    c."fuente",
    c."etl_version"
FROM "grupos" g
JOIN "calles" c ON c."id" = g."id_canonico";

-- 4 · Vista `calles_etiquetas" (D-C2-2, opción A ratificada): el nombre fuente
--     se conserva tal cual en la tabla; la vista agrega la etiqueta legible.
--     «CALLE S N» (3.655 entidades, 50,4 % del recorte — corrección de la
--     cifra «79» del C1: aquella contaba GRUPOS intra-localidad) se muestra
--     como «calle sin nombre». Las «PJE S N» (29) quedan fuera del alcance
--     ratificado, declaradas en el doc C3.
CREATE VIEW "calles_etiquetas" AS
SELECT
    c.*,
    CASE
        WHEN UPPER(TRIM(c."nombre")) IN ('CALLE S N', 'CALLE SN', 'S N')
            THEN 'calle sin nombre'
        ELSE c."nombre"
    END AS "etiqueta"
FROM "calles" c;

-- 5 · Vista `calles_por_nodo" (C2 §3.2): calles a distancia del centro
--     sembrado de cada nodo (nodos.centro_lat/centro_lng; C1 validó los de
--     capital y caucete contra el dataset). Radios 15 km en los TRES nodos y
--     centro corregido de iglesia, RATIFICADOS por la DH el 21-dic-2026
--     (opción «corregir el centro estilo NODO-CAU R6 #145»): el centro del
--     nodo iglesia pasa al centroide de la lc «Iglesia - Bella Vista» del
--     dataset (id 70049030; corrección de seed en este paquete): calle más
--     cercana a 0,22 km y 86 calles a ≤15 km, todas del propio departamento
--     (números: docs/georef/C3_MIGRACION_BORRADOR_CALLES.md §5).
CREATE VIEW "calles_por_nodo" AS
WITH "radios"("nodo_key", "radio_m") AS (
    VALUES
        ('capital', 15000::double precision),
        ('caucete', 15000::double precision),
        ('iglesia', 15000::double precision)
)
SELECT
    r."nodo_key",
    c."id" AS "calle_id",
    c."external_id",
    c."nombre",
    c."categoria",
    c."departamento_id",
    c."departamento_nombre",
    c."hash_geometria",
    ST_Distance(
        ST_SetSRID(ST_MakePoint(n."centro_lng", n."centro_lat"), 4326)::geography,
        c."geometria"::geography
    ) AS "distancia_m"
FROM "radios" r
JOIN "nodos" n ON n."key" = r."nodo_key"
JOIN "calles" c
  ON r."radio_m" IS NOT NULL
 AND ST_DWithin(
        ST_SetSRID(ST_MakePoint(n."centro_lng", n."centro_lat"), 4326)::geography,
        c."geometria"::geography,
        r."radio_m"
     );

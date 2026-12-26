-- WP-1.7 (ADR-088, S3): un solo árbol de lugares. Los 19 departamentos viven en
-- `nodos` y todo lo de adentro en `subnodos`; quien quería leer un lugar tenía
-- que saber en cuál de las dos tablas estaba. La vista las junta y dice, para
-- cada lugar, cuál es el de arriba: el distrito si lo tiene y, si no, el
-- departamento.
--
-- El estado de activación NO está acá: se calcula al leer, en
-- apps/api/src/lib/territorio.ts, y no se guarda en ningún lado (I4).
--
-- `punto_fuente` dice de dónde salió el punto. En los departamentos queda en
-- NULL porque la tabla `nodos` no lo anota.
CREATE VIEW "unidades_territoriales" AS
SELECT
    n."key"          AS "clave",
    n."nombre"       AS "nombre",
    'departamento'   AS "escalon",
    NULL::text       AS "padre",
    n."key"          AS "nodo_key",
    n."centro_lat"   AS "lat",
    n."centro_lng"   AS "lng",
    NULL::text       AS "punto_fuente"
FROM "nodos" n
UNION ALL
SELECT
    s."key",
    s."label",
    CASE s."type"
        WHEN 'district' THEN 'distrito'
        WHEN 'locality' THEN 'localidad'
        ELSE s."type"
    END,
    COALESCE(s."parent_key", s."nodo_key"),
    s."nodo_key",
    s."lat",
    s."lng",
    s."external_source"
FROM "subnodos" s;

-- La actividad se busca por tipo de sello y por fecha. Sin este índice, leer un
-- lugar recorre todos los sellos.
CREATE INDEX "events_raw_type_occurred_at_idx" ON "events_raw" ("type", "occurred_at");

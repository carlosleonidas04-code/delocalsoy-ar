-- WP-3.3 (D-AR-4): los reportes de cada lugar, como modelo de lectura. Una fila
-- por reporte publicable, con todos los lugares que lo contienen, para leer los
-- de cualquier escalón con un solo índice. La escribe el worker; las tablas de
-- escritura no cambian.
CREATE TABLE "senales" (
    "reporte_id"      TEXT NOT NULL,
    "categoria"       TEXT NOT NULL,
    "estado"          TEXT NOT NULL,
    "nodo_key"        TEXT NOT NULL,
    "clave"           TEXT NOT NULL,
    "ancestros"       TEXT[] NOT NULL,
    "creado_en"       TIMESTAMP(3) NOT NULL,
    "cambio_en"       TIMESTAMP(3) NOT NULL,
    "corroboraciones" INTEGER NOT NULL,
    CONSTRAINT "senales_pkey" PRIMARY KEY ("reporte_id"),
    CONSTRAINT "senales_reporte_id_fkey" FOREIGN KEY ("reporte_id") REFERENCES "reportes"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "senales_ancestros_idx" ON "senales" USING GIN ("ancestros");

-- Los sellos de un reporte se buscan por su código.
CREATE INDEX "events_raw_reporte_id_idx" ON "events_raw" ((payload->>'reporte_id')) WHERE (payload->>'reporte_id') IS NOT NULL;

-- Cómo se calcula cada fila, en un solo lugar: lo usan el worker, el control que
-- repara y esta migración. No entran los reportes de muestra ni los que la
-- moderación descartó, que tampoco se publican (ADR-038).
CREATE VIEW "senales_calculadas" AS
SELECT
    r."id"                                          AS "reporte_id",
    r."categoria"                                   AS "categoria",
    r."estado"                                      AS "estado",
    n."key"                                         AS "nodo_key",
    COALESCE(s."key", n."key")                      AS "clave",
    arriba."claves"                                 AS "ancestros",
    r."created_at"                                  AS "creado_en",
    GREATEST(r."created_at", sellos."ultimo_cambio") AS "cambio_en",
    sellos."corroboraciones"                        AS "corroboraciones"
FROM "reportes" r
JOIN "nodos" n ON n."id" = r."nodo_id"
LEFT JOIN "subnodos" s ON s."key" = r."subnodo_key" AND s."nodo_key" = n."key"
CROSS JOIN LATERAL (
    -- UNION sin ALL: un padre que se repitiera por error corta la vuelta.
    WITH RECURSIVE camino AS (
        SELECT COALESCE(s."key", n."key") AS "clave"
        UNION
        SELECT u."padre" FROM "unidades_territoriales" u JOIN camino c ON c."clave" = u."clave" WHERE u."padre" IS NOT NULL
    )
    SELECT array_agg(c."clave" ORDER BY c."clave") AS "claves" FROM camino c
) arriba
CROSS JOIN LATERAL (
    SELECT max(e."occurred_at") FILTER (WHERE e."type" = 'reporte.estado_cambiado') AS "ultimo_cambio",
           (count(*) FILTER (WHERE e."type" = 'reporte.corroborado'))::int          AS "corroboraciones"
    FROM "events_raw" e
    WHERE e."payload"->>'reporte_id' = r."id"
) sellos
WHERE r."is_synthetic" = false AND r."estado" <> 'descartado';

INSERT INTO "senales" SELECT * FROM "senales_calculadas";

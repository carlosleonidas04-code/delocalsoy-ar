-- WP-3.4a: «¿Pasaste por ahí?». Una persona, una respuesta sobre cada cosa
-- (D-O3-5). No hay lugar para la ubicación: el teléfono la compara y solo dice
-- si estaba cerca. `objeto_tipo` queda abierto para la planificación (ola 4).
CREATE TABLE "confirmaciones" (
    "id"               TEXT NOT NULL,
    "objeto_tipo"      TEXT NOT NULL,
    "objeto_id"        TEXT NOT NULL,
    "respuesta"        TEXT NOT NULL,
    "estaba_cerca"     BOOLEAN,
    "nota"             VARCHAR(280),
    "confirmante_hash" TEXT NOT NULL,
    "es_autor"         BOOLEAN NOT NULL DEFAULT false,
    "creado_en"        TIMESTAMP(3) NOT NULL,
    CONSTRAINT "confirmaciones_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "confirmaciones_respuesta_check" CHECK ("respuesta" IN ('se_arreglo', 'sigue_igual', 'cambio_parcial'))
);
CREATE UNIQUE INDEX "confirmaciones_una_por_persona" ON "confirmaciones" ("objeto_tipo", "objeto_id", "confirmante_hash");
CREATE INDEX "confirmaciones_confirmante_hash_idx" ON "confirmaciones" ("confirmante_hash");

-- «Reportes que seguís» busca lo que corroboró una persona.
CREATE INDEX "events_raw_corroborado_por_idx" ON "events_raw" ((payload->>'reportante_hash')) WHERE "type" = 'reporte.corroborado';

-- Observado no es un estado: es un «sigue igual» posterior al último cambio de
-- estado y a la última revisión de quien modera.
CREATE VIEW "reportes_observados" AS
SELECT c."objeto_id" AS "reporte_id", max(c."creado_en") AS "desde"
FROM "confirmaciones" c
WHERE c."objeto_tipo" = 'reporte' AND c."respuesta" = 'sigue_igual'
  AND NOT EXISTS (
    SELECT 1 FROM "events_raw" e
    WHERE e."payload"->>'reporte_id' = c."objeto_id"
      AND e."type" IN ('reporte.estado_cambiado', 'reporte.observacion_revisada')
      AND e."occurred_at" >= c."creado_en"
  )
GROUP BY c."objeto_id";

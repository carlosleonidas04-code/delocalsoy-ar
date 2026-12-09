-- Plataforma Social León XIV — M6-S3 (#515, épica #459): anti-burnout por
-- diseño (ADR-072): tope de convocatorias activas por persona (default 2),
-- revisiones_sosten cada 30 días (patrón M4), pausa_activa sin penalización,
-- reconocimiento no competitivo. Anti-PII sin eco (ADR-027). NACE VACÍA (R15).

ALTER TABLE "voluntariado_postulaciones" ADD COLUMN "acreditada_desde" TEXT;

CREATE TABLE "voluntariado_revisiones_sosten" (
    "id" TEXT NOT NULL,
    "postulacion_id" TEXT NOT NULL,
    "resultado" TEXT NOT NULL,
    "motivo" TEXT,
    "realizada_por_hash" TEXT NOT NULL,
    "proxima_revision_fecha" TEXT,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "voluntariado_revisiones_sosten_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "voluntariado_revisiones_sosten_hash_key" ON "voluntariado_revisiones_sosten"("hash");
CREATE INDEX "voluntariado_revisiones_sosten_postulacion_id_idx" ON "voluntariado_revisiones_sosten"("postulacion_id");
CREATE INDEX "voluntariado_revisiones_sosten_resultado_idx" ON "voluntariado_revisiones_sosten"("resultado");

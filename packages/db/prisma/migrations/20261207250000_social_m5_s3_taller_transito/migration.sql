-- Plataforma Social León XIV — M5-S3 (#500, épica #459): taller_transitos
-- (ADR-060) — ciclo en_taller → en_transito → insercion_inclusiva (Ley
-- 26.816, Res. 213/2026). El taller es de una organización/institución/
-- cooperativa (JAMÁS persona, ADR-041); el plan de tránsito null es el
-- estado honesto `sin_plan_transito` VISIBLE (R15); la crítica CRPD es
-- regla de diseño, no exclusión; federación C15 (ENLAZAR jamás copiar,
-- DL-7). Sellos en events_raw sin PII. Tabla NACE VACÍA (R15).

CREATE TABLE "taller_transitos" (
    "id" TEXT NOT NULL,
    "actor_social_id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "plan_transito" TEXT,
    "plan_declarado_at" TIMESTAMP(3),
    "estado" TEXT NOT NULL DEFAULT 'en_taller',
    "referencia_externa_id" TEXT,
    "created_by_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "taller_transitos_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "taller_transitos_hash_key" ON "taller_transitos"("hash");
CREATE INDEX "taller_transitos_nodo_key_idx" ON "taller_transitos"("nodo_key");
CREATE INDEX "taller_transitos_estado_idx" ON "taller_transitos"("estado");

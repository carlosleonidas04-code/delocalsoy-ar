-- Plataforma Social León XIV — M8-S5 (#527, épica #459): lectura fácil +
-- evaluación anti-adversarial semestral (ADR-078/081): accesibilidad cognitiva
-- (C3 LIC-02 / WCAG 2.2 AA), OWASP LLM Top 10 como anexo (ECO-10), alto
-- riesgo EU AI Act evitado por construcción (ADR-080), monitoreo 5953-D-2026.
-- Anti-PII sin eco (ADR-027). NACEN VACÍAS (R15).

CREATE TABLE "adaptaciones_lectura_facil" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "contenido_ref" TEXT NOT NULL,
    "texto_facil" TEXT NOT NULL,
    "publicada_por_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "adaptaciones_lectura_facil_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "adaptaciones_lectura_facil_hash_key" ON "adaptaciones_lectura_facil"("hash");
CREATE INDEX "adaptaciones_lectura_facil_nodo_key_idx" ON "adaptaciones_lectura_facil"("nodo_key");

CREATE TABLE "evaluaciones_antiadversariales" (
    "id" TEXT NOT NULL,
    "periodo" TEXT NOT NULL,
    "modulo" TEXT NOT NULL,
    "riesgos" JSONB NOT NULL,
    "monitoreo_5953d" TEXT NOT NULL,
    "nota" TEXT NOT NULL,
    "evaluada_por_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "evaluaciones_antiadversariales_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "evaluaciones_antiadversariales_hash_key" ON "evaluaciones_antiadversariales"("hash");
CREATE UNIQUE INDEX "evaluaciones_antiadversariales_periodo_modulo_key" ON "evaluaciones_antiadversariales"("periodo", "modulo");
CREATE INDEX "evaluaciones_antiadversariales_modulo_idx" ON "evaluaciones_antiadversariales"("modulo");

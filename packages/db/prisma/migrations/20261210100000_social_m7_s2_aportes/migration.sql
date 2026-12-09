-- Plataforma Social León XIV — M7-S2 (#519, épica #459): aportes_deliberacion
-- (ADR-074): argumentos y preguntas de la deliberación digital; argumentos
-- minoritarios NUNCA se borran (sin ruta de borrado); sin métricas de autor.
-- Anti-PII sin eco (ADR-027). NACE VACÍA (R15).

CREATE TABLE "participacion_aportes" (
    "id" TEXT NOT NULL,
    "proceso_id" TEXT NOT NULL,
    "afirmacion_id" TEXT,
    "texto" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "aportado_por_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "participacion_aportes_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "participacion_aportes_hash_key" ON "participacion_aportes"("hash");
CREATE INDEX "participacion_aportes_proceso_id_idx" ON "participacion_aportes"("proceso_id");

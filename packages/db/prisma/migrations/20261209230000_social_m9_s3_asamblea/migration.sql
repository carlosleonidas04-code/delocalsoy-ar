-- Plataforma Social León XIV — M9-S3 (#510, épica #459): asamblea_metrica —
-- gobernanza asamblearia del Índice (ADR-068): revisión anual por nodo,
-- propuestas visibles 30 días antes, resolución numerada que versiona la
-- fórmula; la DH ratifica, la comisión ejecuta. Anti-PII sin eco (ADR-027).
-- NACE VACÍA (R15).

CREATE TABLE "asamblea_metrica_sesiones" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "anio" INTEGER NOT NULL,
    "sesion_fecha" TEXT NOT NULL,
    "propuesta" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'propuestas_abiertas',
    "resolucion_numero" TEXT,
    "formula_version" TEXT,
    "resolucion" TEXT,
    "resuelta_at" TIMESTAMP(3),
    "abierta_por_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "asamblea_metrica_sesiones_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "asamblea_metrica_sesiones_hash_key" ON "asamblea_metrica_sesiones"("hash");
CREATE UNIQUE INDEX "asamblea_metrica_sesiones_nodo_key_anio_key" ON "asamblea_metrica_sesiones"("nodo_key", "anio");
CREATE INDEX "asamblea_metrica_sesiones_nodo_key_idx" ON "asamblea_metrica_sesiones"("nodo_key");
CREATE INDEX "asamblea_metrica_sesiones_estado_idx" ON "asamblea_metrica_sesiones"("estado");

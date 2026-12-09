-- Plataforma Social León XIV — M9-S2 (#509, épica #459): informes de
-- visibilización SOLO en horas (ADR-067): las horas como unidad de valor
-- propia, nunca monetizadas; sin ratios financieros ni equivalentes
-- monetarios (SROI rechazado, validador anti-monetización a nivel contrato);
-- versionado + teoría del cambio. Anti-PII sin eco (Ley 25.326/ADR-027).
-- NACE VACÍA (R15).

CREATE TABLE "informes_visibilizacion" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "titulo" TEXT NOT NULL,
    "teoria_cambio" TEXT NOT NULL,
    "horas_acreditadas" INTEGER NOT NULL,
    "horas_gastadas" INTEGER NOT NULL,
    "acreditaciones" INTEGER NOT NULL,
    "gastos" INTEGER NOT NULL,
    "participaciones_activas" INTEGER NOT NULL,
    "convocatorias_abiertas" INTEGER NOT NULL,
    "publicado_por_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "informes_visibilizacion_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "informes_visibilizacion_hash_key" ON "informes_visibilizacion"("hash");
CREATE UNIQUE INDEX "informes_visibilizacion_nodo_key_version_key" ON "informes_visibilizacion"("nodo_key", "version");
CREATE INDEX "informes_visibilizacion_nodo_key_idx" ON "informes_visibilizacion"("nodo_key");

-- Plataforma Social León XIV — M8-S2 (#524, épica #459): fuentes_autorizadas
-- del RAG único (C7), versionadas con stale VISIBLE (ADR-080, ADR-043).
-- C6 catálogo de fuentes · C15 federación por referencia externa. Anti-PII
-- sin eco (ADR-027). NACEN VACÍAS (R15).

CREATE TABLE "fuentes_autorizadas" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "dominio" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "referencia_externa" TEXT,
    "registrada_por_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fuentes_autorizadas_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "fuentes_autorizadas_hash_key" ON "fuentes_autorizadas"("hash");
CREATE INDEX "fuentes_autorizadas_nodo_key_idx" ON "fuentes_autorizadas"("nodo_key");
CREATE INDEX "fuentes_autorizadas_dominio_idx" ON "fuentes_autorizadas"("dominio");

CREATE TABLE "fuentes_versiones" (
    "id" TEXT NOT NULL,
    "fuente_id" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "nota_cambio" TEXT NOT NULL,
    "stale" BOOLEAN NOT NULL DEFAULT false,
    "registrada_por_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fuentes_versiones_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "fuentes_versiones_hash_key" ON "fuentes_versiones"("hash");
CREATE UNIQUE INDEX "fuentes_versiones_fuente_id_version_key" ON "fuentes_versiones"("fuente_id", "version");
CREATE INDEX "fuentes_versiones_fuente_id_idx" ON "fuentes_versiones"("fuente_id");

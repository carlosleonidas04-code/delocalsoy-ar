-- Plataforma Social León XIV — M9-S1 (#508, épica #459): Índice de Acogida v1
-- núcleo de 5 + panel ampliado (ADR-053/066): historia NUNCA sobrescrita
-- (append-only), fórmula publicada en contracts, recompute idempotente,
-- k-anonimato ≥5 → insuficiente_datos (nunca 0). Anti-PII sin eco (ADR-027).
-- NACE VACÍA (R15).

CREATE TABLE "indice_acogida_versiones" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "nucleo" JSONB NOT NULL,
    "panel" JSONB NOT NULL,
    "indice_valor" DOUBLE PRECISION,
    "fuente_nota" TEXT NOT NULL,
    "computed_by_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "indice_acogida_versiones_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "indice_acogida_versiones_hash_key" ON "indice_acogida_versiones"("hash");
CREATE UNIQUE INDEX "indice_acogida_versiones_nodo_key_version_key" ON "indice_acogida_versiones"("nodo_key", "version");
CREATE INDEX "indice_acogida_versiones_nodo_key_idx" ON "indice_acogida_versiones"("nodo_key");

-- Plataforma Social León XIV — M0-S1 (#482, épica #459): actores_sociales de
-- primera clase (ADR-041/D1) + hogares sin geometría exacta (ADR-042/D2).
-- Dominio social con namespace propio (ECO-1). Tablas NACEN VACÍAS (R15):
-- 0 filas hasta alta real con evidencia. Sin FKs cross-dominio: created_by_hash
-- es pseudónimo sha256(32), jamás FK a usuarios (ADR-027/Ley 25.326).
-- Sellos asociados en events_raw sin PII (ADR-045/D5).

CREATE TABLE "actores_sociales" (
    "id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "nombre_publico" TEXT,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "descripcion" TEXT,
    "verificacion" TEXT NOT NULL DEFAULT 'declarado',
    "origen" TEXT NOT NULL DEFAULT 'alta_directa',
    "created_by_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "actores_sociales_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "actores_sociales_hash_key" ON "actores_sociales"("hash");
CREATE INDEX "actores_sociales_nodo_key_idx" ON "actores_sociales"("nodo_key");
CREATE INDEX "actores_sociales_tipo_idx" ON "actores_sociales"("tipo");

CREATE TABLE "hogares" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "ubicacion_referencia" TEXT,
    "composicion" JSONB,
    "created_by_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hogares_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "hogares_hash_key" ON "hogares"("hash");
CREATE INDEX "hogares_nodo_key_idx" ON "hogares"("nodo_key");

-- Plataforma Social León XIV — M4-S3 (#490, épica #459): cuidado_demandas
-- (ADR-051/D11, CDPD art.12): consentimiento literal true; visibilidad
-- restringida — jamás listado ni ficha individual, solo agregado k-anónimo
-- (ADR-069, k≥5). Sello social.cuidado_demanda_declarada en events_raw sin
-- PII (ADR-045).

CREATE TABLE "cuidado_demandas" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "categoria" TEXT NOT NULL,
    "modalidad" TEXT,
    "consentimiento_confirmado" BOOLEAN NOT NULL,
    "descripcion" TEXT,
    "created_by_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cuidado_demandas_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "cuidado_demandas_hash_key" ON "cuidado_demandas"("hash");
CREATE INDEX "cuidado_demandas_nodo_key_idx" ON "cuidado_demandas"("nodo_key");
CREATE INDEX "cuidado_demandas_categoria_idx" ON "cuidado_demandas"("categoria");

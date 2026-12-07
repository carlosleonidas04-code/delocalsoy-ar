-- Plataforma Social León XIV — M5-S1 (#499, épica #459): dominio `capacidades`
-- (ADR-058): capacidad_perfiles — perfiles de FORTALEZAS primero, sin campo
-- de limitaciones (el contrato .strict() lo rechaza por construcción);
-- ajustes preferidos con visibilidad controlada por la persona (nunca
-- default público); CUD solo como referencia externa opt-in (federación
-- D3/C15: jamás copia del documento, funciona con o sin CUD). Sellos
-- asociados en events_raw sin PII. Tabla NACE VACÍA (R15).

CREATE TABLE "capacidad_perfiles" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "fortalezas" JSONB NOT NULL,
    "ajustes_preferidos" JSONB,
    "visibilidad_ajustes" TEXT NOT NULL DEFAULT 'privado',
    "descripcion" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'activo',
    "cud_referencia_id" TEXT,
    "titular_hash" TEXT NOT NULL,
    "created_by_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "capacidad_perfiles_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "capacidad_perfiles_hash_key" ON "capacidad_perfiles"("hash");
CREATE UNIQUE INDEX "capacidad_perfiles_titular_hash_key" ON "capacidad_perfiles"("titular_hash");
CREATE INDEX "capacidad_perfiles_nodo_key_idx" ON "capacidad_perfiles"("nodo_key");
CREATE INDEX "capacidad_perfiles_estado_idx" ON "capacidad_perfiles"("estado");

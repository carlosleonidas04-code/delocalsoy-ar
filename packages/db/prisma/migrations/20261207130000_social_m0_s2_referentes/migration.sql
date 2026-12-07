-- Plataforma Social León XIV — M0-S2 (#483, épica #459): padrón de referentes
-- territoriales (ADR-044/D4): validan, no deciden. El referente es un ALIAS
-- público pseudónimo — jamás nombre real ni contacto (Ley 25.326 / ADR-027).
-- La ratificación es acto institucional de la DH (patrón ADR-031): el mandato
-- NUNCA se persiste, solo su hash sha256 truncado. Tabla NACE VACÍA (R15).
-- Sello asociado en events_raw sin PII (referente.ratificado, ADR-045/D5).

CREATE TABLE "referentes" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "alias" TEXT NOT NULL,
    "ambito" TEXT NOT NULL,
    "descripcion" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'propuesto',
    "mandato_hash" TEXT,
    "ratificado_en" TIMESTAMP(3),
    "propuesto_por_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "referentes_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "referentes_hash_key" ON "referentes"("hash");
CREATE INDEX "referentes_nodo_key_idx" ON "referentes"("nodo_key");
CREATE INDEX "referentes_estado_idx" ON "referentes"("estado");

-- Plataforma Social León XIV — M0-S3 (#484, épica #459): referencias
-- externas federadas (ADR-043/047/049): ENLAZAR, jamás copiar (DL-7) —
-- cada fila apunta a la fuente externa (INAES, RUPEPYS, catálogo Dirección
-- de Economía Social SJ, IGN) sin duplicar su contenido. Estado honesto:
-- nace 'unverified' (R15); 'stale' se deriva EN LECTURA (ADR-038), jamás se
-- borra. created_by_hash = pseudónimo sha32, sin FK (ECO-1).
-- Sello asociado en events_raw sin PII (social.referencia_enlazada, ADR-045).

CREATE TABLE "referencias_externas" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT,
    "fuente" TEXT NOT NULL,
    "referencia_externa" TEXT NOT NULL,
    "descripcion" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'unverified',
    "last_checked_at" TIMESTAMP(3),
    "created_by_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "referencias_externas_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "referencias_externas_hash_key" ON "referencias_externas"("hash");
CREATE INDEX "referencias_externas_fuente_idx" ON "referencias_externas"("fuente");
CREATE INDEX "referencias_externas_nodo_key_idx" ON "referencias_externas"("nodo_key");
CREATE INDEX "referencias_externas_estado_idx" ON "referencias_externas"("estado");

-- Plataforma Social León XIV — M5-S4 (#501, épica #459): destrezas de
-- intercambio (Nazaret, ADR-046/055) — TODA persona puede ser oferente;
-- destreza con enum cerrado de fortalezas (M5-S1); costo_horas null =
-- sin costo declarado (R15); liquidable en horas vía M3 (C14: la emisión
-- entra por el ledger cuando ADR-055 gane el motivo — no se inventa aquí).
-- Sellos en events_raw sin PII. Tabla NACE VACÍA (R15).

CREATE TABLE "destrezas_intercambio" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "destreza" TEXT NOT NULL,
    "descripcion" TEXT,
    "costo_horas" INTEGER,
    "modalidad" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'activa',
    "titular_hash" TEXT NOT NULL,
    "created_by_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "destrezas_intercambio_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "destrezas_intercambio_hash_key" ON "destrezas_intercambio"("hash");
CREATE INDEX "destrezas_intercambio_nodo_key_idx" ON "destrezas_intercambio"("nodo_key");
CREATE INDEX "destrezas_intercambio_destreza_idx" ON "destrezas_intercambio"("destreza");
CREATE INDEX "destrezas_intercambio_estado_idx" ON "destrezas_intercambio"("estado");

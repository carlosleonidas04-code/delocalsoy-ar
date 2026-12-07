-- `comision_emisora` M3-S5 (#494, ADR-057): comisión emisora comunitaria
-- por nodo con mandato ratificado por la DH (extensión D4). Gobernanza
-- ejecutora, nunca legisladora paralela (M7): resoluciones numeradas y
-- selladas sin PII; los saldos individuales jamás se tocan desde aquí.
-- El mandato nace pendiente_ratificacion (la firma real es acto de la
-- DH, ADR-031/044); sin mandato ratificado no hay resolución. Sellos sin
-- PII (comision.mandato_registrado / mandato_ratificado /
-- resolucion_registrada / resolucion_derogada) en events_raw.

CREATE TABLE "comision_emisoras" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "numero" INTEGER,
    "titulo" TEXT NOT NULL,
    "contenido" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'pendiente_ratificacion',
    "motivo_estado" TEXT,
    "ratificado_at" TIMESTAMP(3),
    "created_by_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "comision_emisoras_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "comision_emisoras_hash_key" ON "comision_emisoras"("hash");
CREATE UNIQUE INDEX "comision_emisoras_nodo_key_tipo_numero_key" ON "comision_emisoras"("nodo_key", "tipo", "numero");
CREATE INDEX "comision_emisoras_nodo_key_idx" ON "comision_emisoras"("nodo_key");
CREATE INDEX "comision_emisoras_estado_idx" ON "comision_emisoras"("estado");

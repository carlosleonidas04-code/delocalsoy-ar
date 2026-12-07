-- Plataforma Social León XIV — M3-S1 (#493, épica #459): dominio
-- `reciprocidad` — banco de tiempo fase 1 (ADR-054/055): ledger INMUTABLE
-- append-only con hash chain (ECO-9); emisión SOLO contra actividad
-- verificada (enum cerrado, evidencia obligatoria a nivel contrato); el
-- rechazo se registra con motivo visible. Sello asociado en events_raw sin
-- PII (reciprocidad.acreditacion_registrada / acreditacion_rechazada, ADR-045).

CREATE TABLE "tiempo_acreditaciones" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "actividad" TEXT NOT NULL,
    "actividad_ref" TEXT NOT NULL,
    "horas" INTEGER NOT NULL,
    "evidencia" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'registrada',
    "motivo_rechazo" TEXT,
    "titular_hash" TEXT NOT NULL,
    "created_by_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "hash_previo" TEXT,
    "hash_propio" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tiempo_acreditaciones_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "tiempo_acreditaciones_hash_key" ON "tiempo_acreditaciones"("hash");
CREATE UNIQUE INDEX "tiempo_acreditaciones_hash_propio_key" ON "tiempo_acreditaciones"("hash_propio");
CREATE INDEX "tiempo_acreditaciones_nodo_key_idx" ON "tiempo_acreditaciones"("nodo_key");
CREATE INDEX "tiempo_acreditaciones_titular_hash_idx" ON "tiempo_acreditaciones"("titular_hash");
CREATE INDEX "tiempo_acreditaciones_actividad_idx" ON "tiempo_acreditaciones"("actividad");

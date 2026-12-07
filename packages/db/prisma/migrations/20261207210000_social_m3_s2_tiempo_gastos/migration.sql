-- `reciprocidad` M3-S2 (#498, ADR-056): tiempo_gastos — canje/intercambio
-- con doble aceptación + transferencia familiar con tope mensual por hogar
-- (default propuesto 20 h, a ratificar con piloto). Registro auditable: hash
-- chain append-only en la creación (ECO-9); las transiciones de estado
-- (aceptada/rechazada por la contraparte) quedan selladas en events_raw sin
-- PII (reciprocidad.gasto_propuesto / gasto_aceptado / gasto_rechazado).

CREATE TABLE "tiempo_gastos" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "tipo" TEXT NOT NULL,
    "horas" INTEGER NOT NULL,
    "motivo" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'propuesta',
    "motivo_rechazo" TEXT,
    "emisor_hash" TEXT NOT NULL,
    "contraparte_hash" TEXT NOT NULL,
    "hogar_origen_id" TEXT,
    "hogar_destino_id" TEXT,
    "decidido_at" TIMESTAMP(3),
    "hash" TEXT NOT NULL,
    "hash_previo" TEXT,
    "hash_propio" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tiempo_gastos_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "tiempo_gastos_hash_key" ON "tiempo_gastos"("hash");
CREATE UNIQUE INDEX "tiempo_gastos_hash_propio_key" ON "tiempo_gastos"("hash_propio");
CREATE INDEX "tiempo_gastos_nodo_key_idx" ON "tiempo_gastos"("nodo_key");
CREATE INDEX "tiempo_gastos_emisor_hash_idx" ON "tiempo_gastos"("emisor_hash");
CREATE INDEX "tiempo_gastos_contraparte_hash_idx" ON "tiempo_gastos"("contraparte_hash");
CREATE INDEX "tiempo_gastos_tipo_idx" ON "tiempo_gastos"("tipo");

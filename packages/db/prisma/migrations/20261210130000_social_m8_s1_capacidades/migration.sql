-- Plataforma Social León XIV — M8-S1 (#523, épica #459): capacidades_asistente
-- con activación asamblearia (ADR-081, *M.H.* 154): registro público, apagado
-- visible con motivo, evaluación semestral (¿aumenta la acogida? Si no acoge,
-- se pausa). Anti-PII sin eco (ADR-027). NACEN VACÍAS (R15).

CREATE TABLE "capacidades_asistente" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "modulo_capacidad" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'activa',
    "motivo_estado" TEXT,
    "mandato_resolucion" TEXT NOT NULL,
    "registrada_por_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "capacidades_asistente_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "capacidades_asistente_hash_key" ON "capacidades_asistente"("hash");
CREATE INDEX "capacidades_asistente_nodo_key_idx" ON "capacidades_asistente"("nodo_key");
CREATE INDEX "capacidades_asistente_estado_idx" ON "capacidades_asistente"("estado");

CREATE TABLE "evaluaciones_capacidad" (
    "id" TEXT NOT NULL,
    "capacidad_id" TEXT NOT NULL,
    "periodo" TEXT NOT NULL,
    "aumenta_acogida" BOOLEAN,
    "nota" TEXT NOT NULL,
    "evaluada_por_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "evaluaciones_capacidad_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "evaluaciones_capacidad_hash_key" ON "evaluaciones_capacidad"("hash");
CREATE UNIQUE INDEX "evaluaciones_capacidad_capacidad_id_periodo_key" ON "evaluaciones_capacidad"("capacidad_id", "periodo");
CREATE INDEX "evaluaciones_capacidad_capacidad_id_idx" ON "evaluaciones_capacidad"("capacidad_id");

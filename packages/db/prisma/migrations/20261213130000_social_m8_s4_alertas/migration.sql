-- Plataforma Social León XIV — M8-S4 (#526, épica #459): alertas_red (ADR-078):
-- señales de vacíos de la red SOLO a referentes, atención/descarte CON ACTA.
-- La IA NUNCA decide sobre personas ni delibera ni modera (M7). Anti-PII
-- sin eco (ADR-027). NACEN VACÍAS (R15).

CREATE TABLE "alertas_red" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "vacio" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "referencia_metrica" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'abierta',
    "acta_resolucion" TEXT,
    "acta_resumen" TEXT,
    "registrada_por_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "alertas_red_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "alertas_red_hash_key" ON "alertas_red"("hash");
CREATE INDEX "alertas_red_nodo_key_idx" ON "alertas_red"("nodo_key");
CREATE INDEX "alertas_red_estado_idx" ON "alertas_red"("estado");

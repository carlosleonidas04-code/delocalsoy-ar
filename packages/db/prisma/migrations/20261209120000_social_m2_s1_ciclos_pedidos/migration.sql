-- Plataforma Social León XIV — M2-S1 (#503, épica #459): dominio mercado —
-- ciclos_pedido (ADR-062/D22, patrón OFN/Katuma): pedidos POR CICLO
-- (borrador → abierto → cerrado → entregado; cancelado con motivo exigido)
-- con demanda agregada y consolidación logística por subnodo. NO marketplace
-- de stock individual. Sin pagos en v1 (ADR-064). El ciclo lo declara un
-- actor organizacional con sesión (ADR-041); transiciones selladas sin PII
-- (ADR-038/027). Tabla NACE VACÍA (R15).

CREATE TABLE "ciclos_pedidos" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'borrador',
    "motivo_cancelacion" TEXT,
    "titular_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ciclos_pedidos_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ciclos_pedidos_hash_key" ON "ciclos_pedidos"("hash");
CREATE INDEX "ciclos_pedidos_nodo_key_idx" ON "ciclos_pedidos"("nodo_key");
CREATE INDEX "ciclos_pedidos_estado_idx" ON "ciclos_pedidos"("estado");

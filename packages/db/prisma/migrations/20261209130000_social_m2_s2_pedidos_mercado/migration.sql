-- Plataforma Social León XIV — M2-S2 (#504, épica #459): dominio mercado —
-- pedidos del ciclo (monetaria|mixta, ADR-062/064): quien produce declara su
-- pedido dentro de un ciclo ABIERTO; el precio lo declara quien produce
-- (jamás sugerido ni comparado, R5/ADR-036); mixta liquida horas M3 (C14);
-- sin pagos en v1 (ADR-064): la entrega se registra con evidencia de
-- liquidación EXTERNA; sin comisión ni fees. Anti-PII sin eco (ADR-027),
-- transiciones selladas (ADR-038). Tabla NACE VACÍA (R15).

CREATE TABLE "mercado_pedidos" (
    "id" TEXT NOT NULL,
    "ciclo_id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "modo" TEXT NOT NULL,
    "precio_declarado" TEXT,
    "horas_comprometidas" INTEGER,
    "estado" TEXT NOT NULL DEFAULT 'declarado',
    "motivo_cancelacion" TEXT,
    "evidencia_liquidacion" TEXT,
    "productor_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mercado_pedidos_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "mercado_pedidos_hash_key" ON "mercado_pedidos"("hash");
CREATE INDEX "mercado_pedidos_ciclo_id_idx" ON "mercado_pedidos"("ciclo_id");
CREATE INDEX "mercado_pedidos_nodo_key_idx" ON "mercado_pedidos"("nodo_key");
CREATE INDEX "mercado_pedidos_estado_idx" ON "mercado_pedidos"("estado");

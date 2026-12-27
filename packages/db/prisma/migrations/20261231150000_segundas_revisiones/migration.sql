-- 5.13, parte B (ADR-095, D-MA-33): pedir que otra persona mire una decisión.
-- Guarda cómo era la primera, porque la fila de donde salió puede cambiar.
CREATE TABLE "segundas_revisiones" (
    "id" TEXT NOT NULL,
    "decision_tipo" TEXT NOT NULL,
    "decision_id" TEXT NOT NULL,
    "decidida_en" TIMESTAMP(3) NOT NULL,
    "decidida_por" TEXT,
    "que_se_decidio" TEXT NOT NULL,
    "motivo_primero" TEXT,
    "objeto_tipo" TEXT NOT NULL,
    "objeto_id" TEXT NOT NULL,
    "activo_id" TEXT NOT NULL,
    "usuario_id" TEXT,
    "por_que" TEXT NOT NULL,
    "detalle" TEXT NOT NULL,
    "contestar_hasta" TIMESTAMP(3) NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'espera',
    "motivo" TEXT,
    "contestada_por" TEXT,
    "contestada_en" TIMESTAMP(3),
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "segundas_revisiones_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "segundas_revisiones_activo_id_fkey" FOREIGN KEY ("activo_id") REFERENCES "activos"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "segundas_revisiones_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "segundas_revisiones_decidida_por_fkey" FOREIGN KEY ("decidida_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "segundas_revisiones_contestada_por_fkey" FOREIGN KEY ("contestada_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
-- Una por decisión, para siempre. La misma fila se puede decidir más de una vez: cada vez es otra decisión.
CREATE UNIQUE INDEX "segundas_revisiones_una_por_decision" ON "segundas_revisiones"("decision_tipo", "decision_id", "decidida_en");
CREATE INDEX "segundas_revisiones_estado_contestar_hasta_idx" ON "segundas_revisiones"("estado", "contestar_hasta");
CREATE INDEX "segundas_revisiones_activo_id_idx" ON "segundas_revisiones"("activo_id");
CREATE INDEX "segundas_revisiones_usuario_id_idx" ON "segundas_revisiones"("usuario_id");
CREATE INDEX "segundas_revisiones_decidida_por_idx" ON "segundas_revisiones"("decidida_por");
CREATE INDEX "segundas_revisiones_contestada_por_idx" ON "segundas_revisiones"("contestada_por");

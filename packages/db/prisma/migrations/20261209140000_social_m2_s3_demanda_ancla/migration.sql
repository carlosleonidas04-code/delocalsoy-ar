-- Plataforma Social León XIV — M2-S3 (#505, épica #459): dominio mercado —
-- demanda_ancla institucional (ADR-063, patrón Preston/CLES): la institución
-- ancla publica demanda con plazo; los emprendimientos federados responden;
-- adjudicación humana bilateral; estados honestos sin_ofertas/sin_respuesta
-- COMPUTADOS en lectura (la deuda institucional se declara). C15:
-- referencia_externa a institución federada. Sin pagos en v1 (ADR-064).
-- Anti-PII sin eco (ADR-027), transiciones selladas (ADR-038). Tablas NACEN
-- VACÍAS (R15).

CREATE TABLE "mercado_anclas" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "plazo_fecha" TEXT NOT NULL,
    "referencia_externa" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'publicada',
    "respuesta_adjudicada_id" TEXT,
    "motivo_cancelacion" TEXT,
    "publicador_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mercado_anclas_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "mercado_anclas_hash_key" ON "mercado_anclas"("hash");
CREATE INDEX "mercado_anclas_nodo_key_idx" ON "mercado_anclas"("nodo_key");
CREATE INDEX "mercado_anclas_estado_idx" ON "mercado_anclas"("estado");

CREATE TABLE "mercado_anclas_respuestas" (
    "id" TEXT NOT NULL,
    "ancla_id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "propuesta" TEXT NOT NULL,
    "respondedor_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mercado_anclas_respuestas_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "mercado_anclas_respuestas_hash_key" ON "mercado_anclas_respuestas"("hash");
CREATE INDEX "mercado_anclas_respuestas_ancla_id_idx" ON "mercado_anclas_respuestas"("ancla_id");
CREATE INDEX "mercado_anclas_respuestas_nodo_key_idx" ON "mercado_anclas_respuestas"("nodo_key");

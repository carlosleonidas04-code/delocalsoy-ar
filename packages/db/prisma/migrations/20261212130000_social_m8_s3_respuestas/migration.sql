-- Plataforma Social León XIV — M8-S3 (#525, épica #459): respuestas_asistente
-- (ADR-079): grounding con citas visibles y abribles, abstención explícita con
-- derivación al referente, humano responsable visible, validador de salida a
-- nivel contrato, consultas sin PII almacenada. NACEN VACÍAS (R15).

CREATE TABLE "consultas_asistente" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "pregunta" TEXT NOT NULL,
    "consultada_por_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "consultas_asistente_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "consultas_asistente_hash_key" ON "consultas_asistente"("hash");
CREATE INDEX "consultas_asistente_nodo_key_idx" ON "consultas_asistente"("nodo_key");

CREATE TABLE "respuestas_asistente" (
    "id" TEXT NOT NULL,
    "consulta_id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "citas" JSONB,
    "responsable_humano" TEXT NOT NULL,
    "derivacion_referente" TEXT,
    "respondida_por_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "respuestas_asistente_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "respuestas_asistente_hash_key" ON "respuestas_asistente"("hash");
CREATE UNIQUE INDEX "respuestas_asistente_consulta_id_key" ON "respuestas_asistente"("consulta_id");

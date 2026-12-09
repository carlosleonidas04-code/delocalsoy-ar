-- Plataforma Social León XIV — M7-S3 (#520, épica #459): mesas_redactoras —
-- sorteo cívico verificable (ADR-075): algoritmo público SORTEO-v1 con
-- semilla pública desde el alta; sorteo estratificado; sin KYC invasivo.
-- Anti-PII sin eco (ADR-027). NACEN VACÍAS (R15).

CREATE TABLE "mesas_redactoras" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "cupos" INTEGER NOT NULL,
    "cupos_por_estrato" JSONB NOT NULL,
    "semilla_publica" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'convocatoria_abierta',
    "resultado_seleccion" JSONB,
    "sorteada_at" TIMESTAMP(3),
    "abierta_por_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mesas_redactoras_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "mesas_redactoras_hash_key" ON "mesas_redactoras"("hash");
CREATE INDEX "mesas_redactoras_nodo_key_idx" ON "mesas_redactoras"("nodo_key");
CREATE INDEX "mesas_redactoras_estado_idx" ON "mesas_redactoras"("estado");

CREATE TABLE "mesa_postulaciones" (
    "id" TEXT NOT NULL,
    "mesa_id" TEXT NOT NULL,
    "postulante_hash" TEXT NOT NULL,
    "estrato" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mesa_postulaciones_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "mesa_postulaciones_mesa_id_postulante_hash_key" ON "mesa_postulaciones"("mesa_id", "postulante_hash");
CREATE INDEX "mesa_postulaciones_mesa_id_idx" ON "mesa_postulaciones"("mesa_id");

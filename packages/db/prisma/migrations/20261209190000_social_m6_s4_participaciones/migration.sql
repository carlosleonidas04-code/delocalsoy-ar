-- Plataforma Social León XIV — M6-S4 (#516, épica #459): participaciones con
-- doble aceptación y evaluación bilateral (ADR-046/071): el voluntariado no
-- sustituye empleo (Ley 25.855) ni tapa al Estado (listas de espera visibles);
-- personas cuidadas o con discapacidad pueden ser voluntarias con apoyos
-- (C19, sin datos de salud ADR-027). Anti-PII sin eco (Ley 25.326).
-- NACE VACÍA (R15).

CREATE TABLE "voluntariado_participaciones" (
    "id" TEXT NOT NULL,
    "convocatoria_id" TEXT NOT NULL,
    "postulacion_id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "persona_hash" TEXT NOT NULL,
    "organizacion_hash" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'activa',
    "evaluacion_persona" TEXT,
    "comentario_persona" TEXT,
    "evaluacion_organizacion" TEXT,
    "comentario_organizacion" TEXT,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "voluntariado_participaciones_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "voluntariado_participaciones_postulacion_id_key" ON "voluntariado_participaciones"("postulacion_id");
CREATE UNIQUE INDEX "voluntariado_participaciones_hash_key" ON "voluntariado_participaciones"("hash");
CREATE INDEX "voluntariado_participaciones_nodo_key_idx" ON "voluntariado_participaciones"("nodo_key");
CREATE INDEX "voluntariado_participaciones_estado_idx" ON "voluntariado_participaciones"("estado");

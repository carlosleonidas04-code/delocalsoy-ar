-- Plataforma Social León XIV — M6-S2 (#514, épica #459): ABC Ley 25.855 digital
-- como consentimiento granular por convocatoria (ADR-071): sin aceptación
-- versionada registrada no hay participación. C19 fichas DDHH; patrón DL-12.
-- Anti-PII sin eco (ADR-027): pseudónimos, sin FK a personas. NACE VACÍA (R15).

CREATE TABLE "voluntariado_aceptaciones_abc" (
    "id" TEXT NOT NULL,
    "convocatoria_id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "persona_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "voluntariado_aceptaciones_abc_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "voluntariado_aceptaciones_abc_hash_key" ON "voluntariado_aceptaciones_abc"("hash");
CREATE INDEX "voluntariado_aceptaciones_abc_convocatoria_id_idx" ON "voluntariado_aceptaciones_abc"("convocatoria_id");
CREATE INDEX "voluntariado_aceptaciones_abc_persona_hash_idx" ON "voluntariado_aceptaciones_abc"("persona_hash");

-- Plataforma Social León XIV — M1-S1 (#487, épica #459): conexiones
-- (ADR-046): sugerencia por reglas transparentes, aceptación SIEMPRE humana
-- y bilateral (2 pasos), expiración DERIVADA EN LECTURA (ADR-038) — jamás se
-- borra. Persona sobre algoritmo: el matching jamás automatiza la decisión.
-- par_hash único: un vínculo por par de actores (idempotencia honesta).
-- Sellos asociados en events_raw sin PII (social.conexion_propuesta /
-- social.conexion_aceptada, ADR-045).

CREATE TABLE "conexiones" (
    "id" TEXT NOT NULL,
    "actor_a_id" TEXT NOT NULL,
    "actor_b_id" TEXT NOT NULL,
    "par_hash" TEXT NOT NULL,
    "origen" TEXT NOT NULL DEFAULT 'directa',
    "estado" TEXT NOT NULL DEFAULT 'propuesta',
    "descripcion" TEXT,
    "propuesta_por_hash" TEXT NOT NULL,
    "aceptada_por_hash" TEXT,
    "aceptada_en" TIMESTAMP(3),
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "conexiones_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "conexiones_par_hash_key" ON "conexiones"("par_hash");
CREATE UNIQUE INDEX "conexiones_hash_key" ON "conexiones"("hash");
CREATE INDEX "conexiones_estado_idx" ON "conexiones"("estado");
CREATE INDEX "conexiones_actor_a_id_idx" ON "conexiones"("actor_a_id");
CREATE INDEX "conexiones_actor_b_id_idx" ON "conexiones"("actor_b_id");

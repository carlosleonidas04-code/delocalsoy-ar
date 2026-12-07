-- Plataforma Social León XIV — M4-S1 (#491, épica #459): dominio `cuidados`
-- (ADR-050/D10) + perfil funcional SIN diagnóstico (ADR-051/D11): enum
-- cerrado de 10 categorías de apoyo; salud = dato sensible PROHIBIDO en
-- todo el dominio (Ley 25.326). Sin geometría (patrón hogares, ADR-042).
-- Sello asociado en events_raw sin PII (social.perfil_cuidados_declarado,
-- ADR-045). Tabla NACE VACÍA (R15).

CREATE TABLE "cuidado_perfiles" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "categorias_apoyo" JSONB NOT NULL,
    "descripcion" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'activo',
    "titular_hash" TEXT NOT NULL,
    "created_by_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cuidado_perfiles_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "cuidado_perfiles_hash_key" ON "cuidado_perfiles"("hash");
CREATE INDEX "cuidado_perfiles_nodo_key_idx" ON "cuidado_perfiles"("nodo_key");
CREATE INDEX "cuidado_perfiles_estado_idx" ON "cuidado_perfiles"("estado");

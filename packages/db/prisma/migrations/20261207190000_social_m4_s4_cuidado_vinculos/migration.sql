-- Plataforma Social León XIV — M4-S4 (#488, épica #459): cuidado_vinculos
-- (ADR-053): nace 'propuesto'; se activa SOLO con doble aceptación bilateral
-- real (hash distinto — corrige el hallazgo de conexiones M1-S1). Revisión
-- declarada cada 30 días + evaluación participativa de la persona cuidada
-- (CDPD art.12). Sellos en events_raw sin PII (ADR-045).

CREATE TABLE "cuidado_vinculos" (
    "id" TEXT NOT NULL,
    "oferta_id" TEXT NOT NULL,
    "demanda_id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'propuesto',
    "propuesto_por_hash" TEXT NOT NULL,
    "aceptado_por_hash" TEXT,
    "proxima_revision_at" TIMESTAMP(3),
    "evaluacion_participativa" TEXT,
    "evaluacion_at" TIMESTAMP(3),
    "created_by_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cuidado_vinculos_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "cuidado_vinculos_hash_key" ON "cuidado_vinculos"("hash");
CREATE INDEX "cuidado_vinculos_nodo_key_idx" ON "cuidado_vinculos"("nodo_key");
CREATE INDEX "cuidado_vinculos_estado_idx" ON "cuidado_vinculos"("estado");
CREATE INDEX "cuidado_vinculos_oferta_id_idx" ON "cuidado_vinculos"("oferta_id");
CREATE INDEX "cuidado_vinculos_demanda_id_idx" ON "cuidado_vinculos"("demanda_id");

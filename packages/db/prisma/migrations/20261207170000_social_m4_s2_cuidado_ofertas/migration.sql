-- Plataforma Social León XIV — M4-S2 (#489, épica #459): cuidado_ofertas
-- federadas (ADR-052/D12): cooperativas ANSOL y organizaciones publican como
-- actores_sociales; la oferta ENLAZA su referencia externa INAES (jamás la
-- copia, DL-7/C15, ADR-043). Estados honestos: nace 'activa'; 'saturada' se
-- DECLARA (R15). Sello asociado en events_raw sin PII
-- (social.cuidado_oferta_publicada / social.cuidado_oferta_estado, ADR-045).

CREATE TABLE "cuidado_ofertas" (
    "id" TEXT NOT NULL,
    "actor_social_id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "categoria" TEXT NOT NULL,
    "modalidad" TEXT NOT NULL,
    "cupo_declarado" INTEGER,
    "formacion_acreditada" BOOLEAN NOT NULL DEFAULT false,
    "formacion_fuente" TEXT,
    "referencia_externa_id" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'activa',
    "descripcion" TEXT,
    "created_by_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cuidado_ofertas_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "cuidado_ofertas_hash_key" ON "cuidado_ofertas"("hash");
CREATE INDEX "cuidado_ofertas_nodo_key_idx" ON "cuidado_ofertas"("nodo_key");
CREATE INDEX "cuidado_ofertas_categoria_idx" ON "cuidado_ofertas"("categoria");
CREATE INDEX "cuidado_ofertas_estado_idx" ON "cuidado_ofertas"("estado");
CREATE INDEX "cuidado_ofertas_actor_social_id_idx" ON "cuidado_ofertas"("actor_social_id");

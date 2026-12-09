-- Plataforma Social León XIV — M7-S1 (#518, épica #459): participacion —
-- procesos híbridos (ADR-074): deliberación digital (mapeo de consensos
-- tipo Pol.is, se votan afirmaciones no personas) + asamblea presencial
-- obligatoria; anti-astroturfing un voto por miembro (ADR-076). Anti-PII
-- sin eco (ADR-027). NACEN VACÍAS (R15).

CREATE TABLE "procesos_participacion" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "asamblea_fecha" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'deliberacion_digital',
    "resolucion" TEXT,
    "resuelto_at" TIMESTAMP(3),
    "abierto_por_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "procesos_participacion_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "procesos_participacion_hash_key" ON "procesos_participacion"("hash");
CREATE INDEX "procesos_participacion_nodo_key_idx" ON "procesos_participacion"("nodo_key");
CREATE INDEX "procesos_participacion_estado_idx" ON "procesos_participacion"("estado");

CREATE TABLE "participacion_afirmaciones" (
    "id" TEXT NOT NULL,
    "proceso_id" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "agregada_por_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "participacion_afirmaciones_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "participacion_afirmaciones_hash_key" ON "participacion_afirmaciones"("hash");
CREATE INDEX "participacion_afirmaciones_proceso_id_idx" ON "participacion_afirmaciones"("proceso_id");

CREATE TABLE "participacion_votos" (
    "id" TEXT NOT NULL,
    "proceso_id" TEXT NOT NULL,
    "afirmacion_id" TEXT NOT NULL,
    "votante_hash" TEXT NOT NULL,
    "posicion" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "participacion_votos_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "participacion_votos_hash_key" ON "participacion_votos"("hash");
CREATE UNIQUE INDEX "participacion_votos_afirmacion_id_votante_hash_key" ON "participacion_votos"("afirmacion_id", "votante_hash");
CREATE INDEX "participacion_votos_proceso_id_idx" ON "participacion_votos"("proceso_id");

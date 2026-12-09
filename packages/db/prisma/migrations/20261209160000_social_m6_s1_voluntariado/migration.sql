-- Plataforma Social León XIV — M6-S1 (#513, épica #459): dominio voluntariado
-- unificado al ledger M3 (ADR-070/071): organizaciones publican convocatorias
-- como actores sociales con cupo y lista de espera visible; toda acción
-- acredita como trabajo_comunitario validado por referente; sin aceptación
-- versionada de la base común (Ley 25.855) no hay participación. Anti-PII sin
-- eco (ADR-027), transiciones selladas (ADR-038). Tablas NACEN VACÍAS (R15).

CREATE TABLE "voluntariado_convocatorias" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "organizacion_nombre" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "cupo" INTEGER NOT NULL,
    "plazo_fecha" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'publicada',
    "publicador_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "voluntariado_convocatorias_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "voluntariado_convocatorias_hash_key" ON "voluntariado_convocatorias"("hash");
CREATE INDEX "voluntariado_convocatorias_nodo_key_idx" ON "voluntariado_convocatorias"("nodo_key");
CREATE INDEX "voluntariado_convocatorias_estado_idx" ON "voluntariado_convocatorias"("estado");

CREATE TABLE "voluntariado_postulaciones" (
    "id" TEXT NOT NULL,
    "convocatoria_id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "mensaje" TEXT,
    "base_comun_version" TEXT NOT NULL DEFAULT 'L25.855-ABC-v1',
    "estado" TEXT NOT NULL DEFAULT 'postulada',
    "referente" TEXT,
    "motivo_resolucion" TEXT,
    "postulante_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "voluntariado_postulaciones_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "voluntariado_postulaciones_hash_key" ON "voluntariado_postulaciones"("hash");
CREATE INDEX "voluntariado_postulaciones_convocatoria_id_idx" ON "voluntariado_postulaciones"("convocatoria_id");
CREATE INDEX "voluntariado_postulaciones_nodo_key_idx" ON "voluntariado_postulaciones"("nodo_key");
CREATE INDEX "voluntariado_postulaciones_estado_idx" ON "voluntariado_postulaciones"("estado");

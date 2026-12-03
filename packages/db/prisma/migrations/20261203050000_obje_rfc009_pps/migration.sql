-- OBJE-CAMPUS RFC-009 (#579, épica #531) — proyectos de práctica
-- profesional supervisada (PPS) sobre la red de convenios LIC-R9 (#456):
-- ficha institucional GENÉRICA (nombre institucional + rol — jamás datos
-- personales de contrapartes, Ley 25.326 / ADR-027). Sin convenio = 
-- 'sin_instrumento' honesto (convenio_id null ≠ 0, R15). Anti-ranking: sin
-- columnas de score/puntaje — la evaluación está fuera de alcance v1.
--
-- Nace VACÍA (R15): 0 filas, sin seed — declarar la estructura NO es
-- simular datos. FK → convenios con SET NULL (archivar un convenio no
-- borra la historia de las prácticas).

CREATE TABLE "proyectos_pps" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "convenio_id" TEXT,
    "institucion_nombre" TEXT NOT NULL,
    "institucion_rol" TEXT NOT NULL,
    "horas_declaradas" INTEGER,
    "referencia_corpus" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'propuesto',
    "created_by_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "proyectos_pps_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "proyectos_pps_hash_key" ON "proyectos_pps"("hash");
CREATE INDEX "proyectos_pps_estado_idx" ON "proyectos_pps"("estado");

ALTER TABLE "proyectos_pps" ADD CONSTRAINT "proyectos_pps_convenio_id_fkey" FOREIGN KEY ("convenio_id") REFERENCES "convenios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- OBJE-CAMPUS RFC-034 (#601, épica #531): enlaces D3 sobre convenios —
-- enlazar jamás copiar (criterio estructural #149). Tabla NACE VACÍA (R15):
-- 0 filas hasta enlaces institucionales reales verificados por la DH.

CREATE TABLE "convenio_referencias" (
    "id" TEXT NOT NULL,
    "convenio_id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "entidad" TEXT NOT NULL,
    "fecha_verificacion" TEXT NOT NULL,
    "estado_enlace" TEXT NOT NULL DEFAULT 'verificado',
    "nota" TEXT,
    "created_by_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "convenio_referencias_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "convenio_referencias_url_key" ON "convenio_referencias"("url");
CREATE UNIQUE INDEX "convenio_referencias_hash_key" ON "convenio_referencias"("hash");
CREATE INDEX "convenio_referencias_convenio_id_idx" ON "convenio_referencias"("convenio_id");

ALTER TABLE "convenio_referencias" ADD CONSTRAINT "convenio_referencias_convenio_id_fkey" FOREIGN KEY ("convenio_id") REFERENCES "convenios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

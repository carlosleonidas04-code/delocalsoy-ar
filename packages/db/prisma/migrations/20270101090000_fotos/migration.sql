-- 5.9, parte A (y 7.10): las fotos. El archivo vive en el depósito; acá, lo que se dice de él.
CREATE TABLE "fotos" (
    "id" TEXT NOT NULL,
    "uso" TEXT NOT NULL,
    "activo_id" TEXT,
    "producto_id" TEXT,
    "orden" INTEGER,
    "que_se_ve" TEXT,
    "ancho" INTEGER NOT NULL,
    "alto" INTEGER NOT NULL,
    "estado" TEXT NOT NULL,
    "creada_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "borrar_en" TIMESTAMP(3),

    CONSTRAINT "fotos_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "fotos_uso_chk" CHECK ("uso" IN ('oferta')),
    CONSTRAINT "fotos_estado_chk" CHECK ("estado" IN ('suelta', 'en_revision', 'puesta', 'oculta', 'borrada')),
    -- Lo que no está puesto en nada siempre tiene fecha para irse.
    CONSTRAINT "fotos_plazo_chk" CHECK ("estado" NOT IN ('suelta', 'borrada') OR "borrar_en" IS NOT NULL),
    CONSTRAINT "fotos_puesta_chk" CHECK ("estado" <> 'puesta' OR "que_se_ve" IS NOT NULL),
    CONSTRAINT "fotos_orden_chk" CHECK ("orden" IS NULL OR "orden" BETWEEN 1 AND 3),
    -- Sin la oferta o el comercio, el worker la borra: el archivo no se va solo con la fila.
    CONSTRAINT "fotos_activo_id_fkey" FOREIGN KEY ("activo_id") REFERENCES "activos"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "fotos_producto_id_fkey" FOREIGN KEY ("producto_id") REFERENCES "productos"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "fotos_activo_id_estado_idx" ON "fotos"("activo_id", "estado");
CREATE INDEX "fotos_producto_id_idx" ON "fotos"("producto_id");
CREATE INDEX "fotos_borrar_en_idx" ON "fotos"("borrar_en");

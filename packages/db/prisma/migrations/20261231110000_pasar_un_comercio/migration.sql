-- 5.7, parte E (ADR-095, D-MA-32): pasar un comercio a otra persona. Uno por
-- comercio: crear otro reemplaza al de antes. Se guarda solo la huella, y la
-- fila se borra al usarlo, al anularlo o al vencer.
CREATE TABLE "comercio_pases" (
    "activo_id" TEXT NOT NULL,
    "titular_id" TEXT NOT NULL,
    "codigo_huella" TEXT NOT NULL,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "vence_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "comercio_pases_pkey" PRIMARY KEY ("activo_id"),
    CONSTRAINT "comercio_pases_activo_id_fkey" FOREIGN KEY ("activo_id") REFERENCES "activos"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "comercio_pases_titular_id_fkey" FOREIGN KEY ("titular_id") REFERENCES "comercio_titulares"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "comercio_pases_codigo_huella_key" ON "comercio_pases"("codigo_huella");
CREATE INDEX "comercio_pases_titular_id_idx" ON "comercio_pases"("titular_id");
CREATE INDEX "comercio_pases_vence_en_idx" ON "comercio_pases"("vence_en");

-- Un reclamo que entró con el código de quien es titular. Mientras está abierto,
-- el comercio no vende; uno ajeno no lo frena.
ALTER TABLE "comercio_titulares" ADD COLUMN "con_codigo" BOOLEAN NOT NULL DEFAULT false;

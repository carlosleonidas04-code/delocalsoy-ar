-- 5.8, parte D: el teléfono del comercio, en su propia tabla. Ninguna lectura
-- pública la junta con la ficha.
CREATE TABLE "comercio_contacto" (
  "activo_id" TEXT NOT NULL,
  "titular_id" TEXT NOT NULL,
  "telefono" TEXT NOT NULL,
  "mostrar_whatsapp" BOOLEAN NOT NULL DEFAULT false,
  "cambiado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "comercio_contacto_pkey" PRIMARY KEY ("activo_id"),
  CONSTRAINT "comercio_contacto_telefono_check" CHECK ("telefono" ~ '^[123][0-9]{9}$')
);
CREATE INDEX "comercio_contacto_titular_id_idx" ON "comercio_contacto"("titular_id");
ALTER TABLE "comercio_contacto" ADD CONSTRAINT "comercio_contacto_activo_id_fkey" FOREIGN KEY ("activo_id") REFERENCES "activos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "comercio_contacto" ADD CONSTRAINT "comercio_contacto_titular_id_fkey" FOREIGN KEY ("titular_id") REFERENCES "comercio_titulares"("id") ON DELETE CASCADE ON UPDATE CASCADE;

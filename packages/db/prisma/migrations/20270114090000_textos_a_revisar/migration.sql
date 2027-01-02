-- 8.4: los textos que quedaron al borrar una cuenta y que esa persona pidió revisar.
-- No guarda de quién son. La fila se borra al revisarla.
CREATE TABLE "textos_a_revisar" (
  "id" TEXT NOT NULL,
  "donde" TEXT NOT NULL,
  "tabla" TEXT NOT NULL,
  "fila_id" TEXT NOT NULL,
  "campo" TEXT NOT NULL,
  "vence_el" TEXT NOT NULL,
  CONSTRAINT "textos_a_revisar_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "textos_a_revisar_tabla_fila_id_campo_key" ON "textos_a_revisar"("tabla", "fila_id", "campo");
CREATE INDEX "textos_a_revisar_vence_el_id_idx" ON "textos_a_revisar"("vence_el", "id");

-- De quién son la descripción y el horario de un comercio cuando los escribió su titular, que
-- puede no ser quien lo sumó. De lo escrito antes no hay registro: cuenta como de quien lo sumó.
ALTER TABLE "comercio_ficha" ADD COLUMN "descripcion_por" TEXT, ADD COLUMN "horario_por" TEXT;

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

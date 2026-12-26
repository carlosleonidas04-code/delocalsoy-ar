-- 5.7, parte E (D-MA-32): desde cuándo son de quien es titular hoy los mensajes de
-- los vecinos. Va en el comercio: la fila de quien terminó se borra a los 3 años y
-- los mensajes no.
ALTER TABLE "comercio_ficha" ADD COLUMN "mensajes_desde" TIMESTAMP(3);
UPDATE "comercio_ficha" cf
   SET "mensajes_desde" = t.cuando
  FROM (SELECT "activo_id", max("terminado_en") AS cuando FROM "comercio_titulares" WHERE "estado" = 'terminado' GROUP BY "activo_id") t
 WHERE t."activo_id" = cf."activo_id";

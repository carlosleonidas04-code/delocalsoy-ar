-- 5.7, parte C: se retira la ruta de antes, que dejaba reclamar sin los cuatro
-- datos. Esos reclamos ya no se pueden comprobar así: vuelven a quien los hizo,
-- que los completa en «Mis datos de quien vende». Si no lo hace en 90 días, se
-- borran como cualquier reclamo sin comprobar. Los titulares ya comprobados
-- siguen: completan sus datos cuando quieran vender.
UPDATE "comercio_titulares"
   SET "estado" = 'a_corregir',
       "motivo" = 'Faltan los datos que ve quien compra: nombre o razón social, CUIT, domicilio y correo de atención.',
       "por_revisar_desde" = NULL,
       "borrar_en" = CURRENT_TIMESTAMP + INTERVAL '90 days'
 WHERE "estado" = 'reclamado'
   AND ("nombre_legal" IS NULL OR "cuit" IS NULL OR "domicilio" IS NULL OR "correo_atencion" IS NULL);

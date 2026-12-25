-- Quién dijo que el comercio tiene local a la calle (seudónimo del titular).
-- Vacío: el punto exacto no se publica. No lleva valor para lo ya cargado: el
-- punto lo pudo poner cualquiera y puede ser la casa de quien vende.
ALTER TABLE "comercio_ficha" ADD COLUMN "local_a_la_calle_por" TEXT;

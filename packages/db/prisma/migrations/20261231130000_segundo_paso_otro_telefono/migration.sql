-- 8.1: cambiar de teléfono sin quitar el segundo paso. La clave nueva espera
-- acá, cifrada, hasta que se prueba un código suyo; mientras tanto vale la otra.
ALTER TABLE "segundo_paso" ADD COLUMN "clave_nueva_cifrada" TEXT;

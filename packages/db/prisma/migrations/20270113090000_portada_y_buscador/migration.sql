-- 5.10, parte A: buscar y ordenar las ofertas.

-- La versión cuenta los cambios de una oferta. «busqueda» la calcula la base y todavía está
-- vacía cuando corre este disparador: sin nombrarla, todo sería un cambio. Va primero, para
-- que completar «publicada_en» no le suba la versión a nadie.
CREATE OR REPLACE FUNCTION "productos_subir_version"() RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE no_cuentan CONSTANT TEXT[] := ARRAY['hoy', 'hoy_confirmado_en', 'updated_at', 'version', 'busqueda', 'publicada_en'];
BEGIN
  NEW."version" := OLD."version" + (CASE WHEN to_jsonb(NEW) - no_cuentan IS DISTINCT FROM to_jsonb(OLD) - no_cuentan THEN 1 ELSE 0 END);
  -- Volvió a verse, la publique quien la publique: ya no está retirada.
  IF NEW."estado" <> 'archivado' THEN NEW."retirada_en" := NULL; END IF;
  RETURN NEW;
END $$;

-- La primera vez que se publicó. Para «Más nuevo»: retirar y volver a publicar no la
-- hace nueva. La cuida la base, porque publican varias rutas.
ALTER TABLE "productos" ADD COLUMN "publicada_en" TIMESTAMP(3);
-- De lo que ya estaba no hay un registro completo: el primer precio a la vista o, si no,
-- cuándo se cargó.
UPDATE "productos" p SET "publicada_en" = COALESCE(
    (SELECT min(op."desde") FROM "oferta_precios" op WHERE op."producto_id" = p."id" AND op."desde" <= now() AT TIME ZONE 'UTC'), p."created_at")
  WHERE p."estado" = 'aprobado' OR p."retirada_en" IS NOT NULL OR EXISTS (SELECT 1 FROM "oferta_precios" op WHERE op."producto_id" = p."id");

CREATE FUNCTION "productos_publicada_en"() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND OLD."publicada_en" IS NOT NULL THEN
    NEW."publicada_en" := OLD."publicada_en";
  ELSIF NEW."estado" = 'aprobado' THEN
    NEW."publicada_en" := clock_timestamp() AT TIME ZONE 'UTC';
  ELSE
    NEW."publicada_en" := NULL;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER "productos_publicada" BEFORE INSERT OR UPDATE ON "productos" FOR EACH ROW EXECUTE FUNCTION "productos_publicada_en"();

-- «jardineria» encuentra «Jardinería», y «bano» encuentra «baño».
CREATE FUNCTION "sin_acentos"(texto TEXT) RETURNS TEXT LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
  SELECT lower(translate(normalize(texto, NFC), 'áàäâãéèëêíìïîóòöôõúùüûñçÁÀÄÂÃÉÈËÊÍÌÏÎÓÒÖÔÕÚÙÜÛÑÇ', 'aaaaaeeeeiiiiooooouuuuncAAAAAEEEEIIIIOOOOOUUUUNC'))
$$;
CREATE FUNCTION "para_buscar"(texto TEXT) RETURNS TSVECTOR LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
  SELECT to_tsvector('spanish'::regconfig, public."sin_acentos"(texto))
$$;

-- Prisma no conoce este tipo: la columna vive solo acá, como la de «rag_index».
ALTER TABLE "productos" ADD COLUMN "busqueda" TSVECTOR GENERATED ALWAYS AS ("para_buscar"("nombre" || ' ' || COALESCE("descripcion", ''))) STORED;
CREATE INDEX "productos_busqueda_idx" ON "productos" USING GIN ("busqueda");
CREATE INDEX "activos_titulo_busqueda_idx" ON "activos" USING GIN ("para_buscar"("titulo"));

-- Palabras parecidas («panderia»), cuando buscar no encuentra nada. Viene con PostgreSQL.
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX "productos_nombre_parecido_idx" ON "productos" USING GIN ("sin_acentos"("nombre") gin_trgm_ops);
CREATE INDEX "activos_titulo_parecido_idx" ON "activos" USING GIN ("sin_acentos"("titulo") gin_trgm_ops);

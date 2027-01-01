-- 5.8, parte A: publicar al instante. Lo que dice una oferta, cuánto costó y un solo lugar para leerla.
ALTER TABLE "productos"
  ADD COLUMN "tipo" TEXT,
  ADD COLUMN "descripcion" TEXT,
  ADD COLUMN "unidad" TEXT,
  ADD COLUMN "contenido_cantidad" DOUBLE PRECISION,
  ADD COLUMN "contenido_medida" TEXT,
  ADD COLUMN "sin_cargo" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "precio_sin_impuestos_centavos" INTEGER,
  ADD COLUMN "arrepentimiento" TEXT,
  ADD COLUMN "sin_arrepentimiento_por" TEXT,
  ADD COLUMN "condicion" TEXT,
  ADD COLUMN "cuotas" JSONB,
  ADD COLUMN "formas" TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN "anticipacion_dias" INTEGER,
  ADD COLUMN "grande" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "hoy" TEXT,
  ADD COLUMN "hoy_confirmado_en" TIMESTAMP(3),
  ADD COLUMN "se_hace_en" TEXT,
  ADD COLUMN "detalle" JSONB,
  ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN "clave_alta" TEXT,
  ADD COLUMN "a_cargo_de" TEXT,
  ADD COLUMN "retirada_en" TIMESTAMP(3),
  ADD CONSTRAINT "productos_a_cargo_de_fkey" FOREIGN KEY ("a_cargo_de") REFERENCES "comercio_titulares"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT "productos_tipo_chk" CHECK ("tipo" IN ('producto', 'comida', 'trabajo')),
  ADD CONSTRAINT "productos_hoy_chk" CHECK ("hoy" IN ('disponible', 'a_pedido', 'no_hay')),
  ADD CONSTRAINT "productos_sin_cargo_chk" CHECK (NOT "sin_cargo" OR "precio_centavos" IS NULL),
  ADD CONSTRAINT "productos_sin_impuestos_chk" CHECK ("precio_sin_impuestos_centavos" BETWEEN 1 AND "precio_centavos"),
  ADD CONSTRAINT "productos_retirada_chk" CHECK ("retirada_en" IS NULL OR "estado" = 'archivado'),
  -- Con el tipo puesto está completa. Sin él, es de las que cargó otra persona.
  ADD CONSTRAINT "productos_completa_chk" CHECK (
    "tipo" IS NULL OR (
      cardinality("formas") > 0 AND "arrepentimiento" IS NOT NULL
      AND ("tipo" <> 'producto' OR "condicion" IS NOT NULL)
      AND ("precio_centavos" IS NULL OR ("unidad" IS NOT NULL AND "precio_sin_impuestos_centavos" IS NOT NULL))
    )
  );
CREATE UNIQUE INDEX "productos_activo_id_clave_alta_key" ON "productos"("activo_id", "clave_alta");
CREATE INDEX "productos_a_cargo_de_idx" ON "productos"("a_cargo_de");

-- La versión sube con cada cambio, lo haga quien lo haga. Decir cómo está hoy no
-- cuenta: si no, le voltearía el formulario a quien la está editando.
CREATE FUNCTION "productos_subir_version"() RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE no_cuentan CONSTANT TEXT[] := ARRAY['hoy', 'hoy_confirmado_en', 'updated_at', 'version'];
BEGIN
  NEW."version" := OLD."version" + (CASE WHEN to_jsonb(NEW) - no_cuentan IS DISTINCT FROM to_jsonb(OLD) - no_cuentan THEN 1 ELSE 0 END);
  -- Volvió a verse, la publique quien la publique: ya no está retirada.
  IF NEW."estado" <> 'archivado' THEN NEW."retirada_en" := NULL; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER "productos_version" BEFORE UPDATE ON "productos" FOR EACH ROW EXECUTE FUNCTION "productos_subir_version"();

-- A cuánto estuvo a la vista, y desde cuándo hasta cuándo. De acá sale el precio
-- tachado (D-MA-2). La escribe la base: publican, pausan y sacan varias rutas, y
-- una que se olvide dejaría un tachado falso.
CREATE TABLE "oferta_precios" (
    "id" BIGSERIAL PRIMARY KEY,
    "producto_id" TEXT NOT NULL REFERENCES "productos"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "precio_centavos" INTEGER NOT NULL,
    "unidad" TEXT,
    "desde" TIMESTAMP(3) NOT NULL,
    "hasta" TIMESTAMP(3)
);
CREATE INDEX "oferta_precios_producto_id_desde_idx" ON "oferta_precios"("producto_id", "desde");
CREATE UNIQUE INDEX "oferta_precios_uno_abierto" ON "oferta_precios"("producto_id") WHERE "hasta" IS NULL;

CREATE FUNCTION "productos_anotar_precio"() RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
  ahora CONSTANT TIMESTAMP(3) := clock_timestamp() AT TIME ZONE 'UTC';
  se_veia CONSTANT BOOLEAN := TG_OP = 'UPDATE' AND OLD."estado" = 'aprobado' AND OLD."precio_centavos" IS NOT NULL;
  se_ve CONSTANT BOOLEAN := NEW."estado" = 'aprobado' AND NEW."precio_centavos" IS NOT NULL;
BEGIN
  IF se_veia AND se_ve AND (OLD."precio_centavos", OLD."unidad") IS NOT DISTINCT FROM (NEW."precio_centavos", NEW."unidad") THEN
    RETURN NULL;
  END IF;
  IF se_veia THEN
    UPDATE "oferta_precios" SET "hasta" = ahora WHERE "producto_id" = NEW."id" AND "hasta" IS NULL;
  END IF;
  IF se_ve THEN
    INSERT INTO "oferta_precios" ("producto_id", "precio_centavos", "unidad", "desde") VALUES (NEW."id", NEW."precio_centavos", NEW."unidad", ahora);
  END IF;
  RETURN NULL;
END $$;
CREATE TRIGGER "productos_precio" AFTER INSERT OR UPDATE OF "estado", "precio_centavos", "unidad" ON "productos"
  FOR EACH ROW EXECUTE FUNCTION "productos_anotar_precio"();
INSERT INTO "oferta_precios" ("producto_id", "precio_centavos", "desde")
  SELECT "id", "precio_centavos", now() AT TIME ZONE 'UTC' FROM "productos" WHERE "estado" = 'aprobado' AND "precio_centavos" IS NOT NULL;

-- Hasta cuándo se ofrece, o null. Los días son los de San Juan (UTC-3): «hasta el
-- 20» vale hasta las 23:59 del 20.
CREATE FUNCTION "oferta_termina_en"(vigencia_hasta TIMESTAMP, detalle JSONB) RETURNS TIMESTAMPTZ LANGUAGE sql STABLE AS $$
  SELECT LEAST(
    (vigencia_hasta::date + 1 + INTERVAL '3 hours') AT TIME ZONE 'UTC',
    ((detalle ->> 'para_el')::date + (detalle ->> 'pedir_hasta')::time + INTERVAL '3 hours') AT TIME ZONE 'UTC'
  )
$$;

-- Lo que cualquiera puede leer de una oferta de un comercio, con las cuentas
-- hechas. La leen todas las rutas públicas: ninguna vuelve a calcular.
CREATE VIEW "ofertas_publicas" AS
SELECT
  p."id", p."activo_id", p."slug", p."nombre", p."categoria", p."temporada_meses", p."estado", p."created_at",
  p."tipo", p."descripcion", p."unidad", p."contenido_cantidad", p."contenido_medida", p."sin_cargo",
  p."precio_centavos", p."precio_sin_impuestos_centavos", p."arrepentimiento", p."sin_arrepentimiento_por", p."condicion",
  p."cuotas", p."formas", p."anticipacion_dias", p."grande", p."hoy", p."se_hace_en", p."detalle",
  p."vigencia_desde"::date AS "vigencia_desde", p."vigencia_hasta"::date AS "vigencia_hasta",
  m."precio_por_medida_centavos", m."precio_por_medida",
  COALESCE(p."hoy_confirmado_en" > (now() AT TIME ZONE 'UTC') - INTERVAL '15 days', false) AS "hoy_confirmado",
  t."termina_en",
  COALESCE(t."termina_en" <= now(), false) AS "termino",
  t."falta_para_empezar",
  p."tipo" IS NOT NULL AND (p."precio_centavos" IS NOT NULL OR p."sin_cargo") AND p."hoy" IS DISTINCT FROM 'no_hay'
    AND NOT COALESCE(t."termina_en" <= now(), false) AND NOT t."falta_para_empezar"
    -- Solo obliga a quien la publicó o la revisó: si cambió el titular, espera a que la revise.
    AND EXISTS (SELECT 1 FROM "comercio_titulares" ct WHERE ct."id" = p."a_cargo_de" AND ct."estado" = 'comprobado') AS "se_puede_pedir",
  a."titulo" AS "comercio", a."nodo_key", a."subnodo_key", cf."rubro_id"
FROM "productos" p
JOIN "activos" a ON a."id" = p."activo_id" AND a."estado" = 'aprobado' AND a."visibilidad" = 'public'
JOIN "comercio_ficha" cf ON cf."activo_id" = a."id"
CROSS JOIN LATERAL (
  SELECT "oferta_termina_en"(p."vigencia_hasta", p."detalle") AS "termina_en",
         COALESCE((p."vigencia_desde"::date + INTERVAL '3 hours') AT TIME ZONE 'UTC' > now(), false) AS "falta_para_empezar"
) t
-- Resolución 4/2025, artículo 2: cuánto sale el kilo, el litro o el metro. Hasta 50 g o ml, cada 10.
LEFT JOIN LATERAL (
  -- Muy poco contenido a mucho precio no entra en un entero, y tampoco dice nada. La
  -- cuenta va en el CASE: en el WHERE, PostgreSQL convierte antes de filtrar, y una sola
  -- oferta haría fallar la lectura de todas. Sin dividir, que también se puede pasar.
  SELECT CASE WHEN e."entra" THEN round(p."precio_centavos" / c."cuanto" * c."por")::int END AS "precio_por_medida_centavos",
         CASE WHEN NOT e."entra" THEN NULL WHEN c."por" = 10 THEN '10 ' || c."base" ELSE CASE c."base" WHEN 'g' THEN 'kilo' WHEN 'ml' THEN 'litro' ELSE 'metro' END END AS "precio_por_medida"
  FROM (
    SELECT b."base", b."cuanto", CASE WHEN b."base" = 'cm' THEN 100 WHEN b."cuanto" <= 50 THEN 10 ELSE 1000 END AS "por"
    FROM (
      SELECT CASE p."contenido_medida" WHEN 'kg' THEN 'g' WHEN 'l' THEN 'ml' WHEN 'm' THEN 'cm' ELSE p."contenido_medida" END AS "base",
             p."contenido_cantidad" * CASE p."contenido_medida" WHEN 'kg' THEN 1000 WHEN 'l' THEN 1000 WHEN 'm' THEN 100 ELSE 1 END AS "cuanto"
    ) b
  ) c
  CROSS JOIN LATERAL (
    SELECT COALESCE(p."unidad" IN ('unidad', 'docena') AND p."precio_centavos"::float8 * c."por" < 2147483647::float8 * c."cuanto", false) AS "entra"
  ) e
) m ON true
WHERE p."estado" = 'aprobado';

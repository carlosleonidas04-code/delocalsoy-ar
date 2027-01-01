-- Promociones (5.8, parte C; D-MA-2): las pone quien vende, con fecha de fin. Se
-- apagan solas porque la vista mira la fecha: no hay tarea programada.
CREATE TABLE "promociones" (
    "id" TEXT PRIMARY KEY,
    "producto_id" TEXT NOT NULL REFERENCES "productos"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "forma" TEXT NOT NULL,
    "precio_centavos" INTEGER,
    "lleva" INTEGER,
    "paga" INTEGER,
    "limite" TEXT,
    -- El tachado. Lo calcula el servidor al publicarla, de «oferta_precios».
    "precio_antes_centavos" INTEGER,
    "desde" DATE NOT NULL,
    "hasta" DATE NOT NULL,
    "apagada_en" TIMESTAMP(3),
    "creada_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "promociones_forma_chk" CHECK (
      ("forma" = 'precio' AND "precio_centavos" >= 1 AND "precio_antes_centavos" IS NOT NULL AND "precio_antes_centavos" > "precio_centavos" AND "lleva" IS NULL AND "paga" IS NULL)
      OR ("forma" = 'llevas_pagas' AND "precio_centavos" IS NULL AND "precio_antes_centavos" IS NULL AND "lleva" IS NOT NULL AND "paga" IS NOT NULL
          AND "lleva" BETWEEN 2 AND 12 AND "paga" >= 1 AND "paga" < "lleva")
    ),
    CONSTRAINT "promociones_limite_chk" CHECK (char_length("limite") BETWEEN 1 AND 60),
    CONSTRAINT "promociones_fechas_chk" CHECK ("hasta" BETWEEN "desde" AND "desde" + 29)
);
CREATE INDEX "promociones_producto_id_desde_idx" ON "promociones"("producto_id", "desde");

-- Los días son los de San Juan (UTC-3): «hasta el 20» vale hasta las 23:59 del 20.
CREATE FUNCTION "promocion_termina_en"(hasta DATE) RETURNS TIMESTAMPTZ LANGUAGE sql STABLE AS $$
  SELECT (hasta + 1 + INTERVAL '3 hours') AT TIME ZONE 'UTC'
$$;
CREATE FUNCTION "promocion_en_curso"(desde DATE, hasta DATE, apagada_en TIMESTAMP, ahora TIMESTAMPTZ) RETURNS BOOLEAN LANGUAGE sql STABLE AS $$
  SELECT apagada_en IS NULL AND ahora >= (desde + INTERVAL '3 hours') AT TIME ZONE 'UTC' AND ahora < "promocion_termina_en"(hasta)
$$;

-- Apagar la que esté sin terminar. La llama la base y no cada ruta: retirar, sacar,
-- aplicar un cambio que esperaba y cambiar de titular pasan por lugares distintos, y
-- uno que se olvide dejaría una promoción sobre un precio que ya no es.
CREATE FUNCTION "productos_apagar_promocion"() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW."estado" = 'archivado' OR (OLD."precio_centavos", OLD."precio_sin_impuestos_centavos", OLD."unidad", OLD."sin_cargo")
       IS DISTINCT FROM (NEW."precio_centavos", NEW."precio_sin_impuestos_centavos", NEW."unidad", NEW."sin_cargo") THEN
    UPDATE "promociones" SET "apagada_en" = clock_timestamp() AT TIME ZONE 'UTC'
      WHERE "producto_id" = NEW."id" AND "apagada_en" IS NULL AND "promocion_termina_en"("hasta") > now();
  END IF;
  RETURN NULL;
END $$;
CREATE TRIGGER "productos_promocion" AFTER UPDATE ON "productos" FOR EACH ROW EXECUTE FUNCTION "productos_apagar_promocion"();

CREATE FUNCTION "titulares_apagar_promociones"() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF OLD."estado" = 'comprobado' AND (NEW."estado" <> 'comprobado' OR NEW."usuario_id" IS DISTINCT FROM OLD."usuario_id") THEN
    UPDATE "promociones" pr SET "apagada_en" = clock_timestamp() AT TIME ZONE 'UTC'
      FROM "productos" p
      WHERE p."id" = pr."producto_id" AND p."activo_id" = NEW."activo_id" AND pr."apagada_en" IS NULL AND "promocion_termina_en"(pr."hasta") > now();
  END IF;
  RETURN NULL;
END $$;
CREATE TRIGGER "titulares_promociones" AFTER UPDATE ON "comercio_titulares" FOR EACH ROW EXECUTE FUNCTION "titulares_apagar_promociones"();

-- La misma vista de la parte A, con el precio de hoy, el tachado y la promoción.
DROP VIEW "ofertas_publicas";
CREATE VIEW "ofertas_publicas" AS
SELECT
  p."id", p."activo_id", p."slug", p."nombre", p."categoria", p."temporada_meses", p."estado", p."created_at",
  p."tipo", p."descripcion", p."unidad", p."contenido_cantidad", p."contenido_medida", p."sin_cargo",
  h."precio_centavos", h."precio_sin_impuestos_centavos", p."arrepentimiento", p."sin_arrepentimiento_por", p."condicion",
  -- Las cuotas están calculadas sobre el precio de siempre.
  CASE WHEN pr."forma" = 'precio' THEN NULL ELSE p."cuotas" END AS "cuotas", p."formas", p."anticipacion_dias", p."grande", p."hoy", p."se_hace_en", p."detalle",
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
  a."titulo" AS "comercio", a."nodo_key", a."subnodo_key", cf."rubro_id",
  pr."precio_antes_centavos",
  CASE WHEN pr."id" IS NOT NULL THEN jsonb_build_object('forma', pr."forma", 'lleva', pr."lleva", 'paga', pr."paga", 'limite', pr."limite", 'desde', pr."desde", 'hasta', pr."hasta") END AS "promocion"
FROM "productos" p
JOIN "activos" a ON a."id" = p."activo_id" AND a."estado" = 'aprobado' AND a."visibilidad" = 'public'
JOIN "comercio_ficha" cf ON cf."activo_id" = a."id"
LEFT JOIN "promociones" pr ON pr."producto_id" = p."id" AND "promocion_en_curso"(pr."desde", pr."hasta", pr."apagada_en", now())
-- El precio de hoy. El precio sin impuestos baja en la misma proporción.
CROSS JOIN LATERAL (
  SELECT CASE WHEN pr."forma" = 'precio' THEN pr."precio_centavos" ELSE p."precio_centavos" END AS "precio_centavos",
         CASE WHEN pr."forma" = 'precio' THEN GREATEST(1, round(p."precio_sin_impuestos_centavos"::numeric * pr."precio_centavos" / p."precio_centavos"))::int
              ELSE p."precio_sin_impuestos_centavos" END AS "precio_sin_impuestos_centavos"
) h
CROSS JOIN LATERAL (
  SELECT "oferta_termina_en"(p."vigencia_hasta", p."detalle") AS "termina_en",
         COALESCE((p."vigencia_desde"::date + INTERVAL '3 hours') AT TIME ZONE 'UTC' > now(), false) AS "falta_para_empezar"
) t
-- Resolución 4/2025, artículo 2: cuánto sale el kilo, el litro o el metro. Hasta 50 g o ml, cada 10.
LEFT JOIN LATERAL (
  -- Muy poco contenido a mucho precio no entra en un entero, y tampoco dice nada. La
  -- cuenta va en el CASE: en el WHERE, PostgreSQL convierte antes de filtrar, y una sola
  -- oferta haría fallar la lectura de todas. Sin dividir, que también se puede pasar.
  SELECT CASE WHEN e."entra" THEN round(h."precio_centavos" / c."cuanto" * c."por")::int END AS "precio_por_medida_centavos",
         CASE WHEN NOT e."entra" THEN NULL WHEN c."por" = 10 THEN '10 ' || c."base" ELSE CASE c."base" WHEN 'g' THEN 'kilo' WHEN 'ml' THEN 'litro' ELSE 'metro' END END AS "precio_por_medida"
  FROM (
    SELECT b."base", b."cuanto", CASE WHEN b."base" = 'cm' THEN 100 WHEN b."cuanto" <= 50 THEN 10 ELSE 1000 END AS "por"
    FROM (
      SELECT CASE p."contenido_medida" WHEN 'kg' THEN 'g' WHEN 'l' THEN 'ml' WHEN 'm' THEN 'cm' ELSE p."contenido_medida" END AS "base",
             p."contenido_cantidad" * CASE p."contenido_medida" WHEN 'kg' THEN 1000 WHEN 'l' THEN 1000 WHEN 'm' THEN 100 ELSE 1 END AS "cuanto"
    ) b
  ) c
  CROSS JOIN LATERAL (
    SELECT COALESCE(p."unidad" IN ('unidad', 'docena') AND h."precio_centavos"::float8 * c."por" < 2147483647::float8 * c."cuanto", false) AS "entra"
  ) e
) m ON true
WHERE p."estado" = 'aprobado';

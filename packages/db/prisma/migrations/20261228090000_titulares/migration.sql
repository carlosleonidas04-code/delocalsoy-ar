-- 5.7, parte A: quién es titular de cada comercio (ADR-095, D-MA-1 y D-MA-15).
-- Dos tablas aparte de "comercio_ficha": ninguna lectura pública trae un dato
-- personal de arrastre.
CREATE TABLE "comercio_titulares" (
    "id" TEXT NOT NULL,
    "activo_id" TEXT NOT NULL,
    "usuario_id" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'reclamado',
    "metodo" TEXT NOT NULL,
    "expediente_huella" TEXT,
    "nombre_legal" TEXT,
    "cuit" TEXT,
    "domicilio" TEXT,
    "domicilio_es_para_reclamos" BOOLEAN NOT NULL DEFAULT false,
    "correo_atencion" TEXT,
    "data_fiscal_url" TEXT,
    "ok_cuit" BOOLEAN,
    "ok_comercio" BOOLEAN,
    "ok_persona" BOOLEAN,
    "persona_como" TEXT,
    "motivo" TEXT,
    "por_revisar_desde" TIMESTAMP(3),
    "correccion_pedida" BOOLEAN NOT NULL DEFAULT false,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "comprobado_en" TIMESTAMP(3),
    "terminado_en" TIMESTAMP(3),
    "borrar_en" TIMESTAMP(3),

    CONSTRAINT "comercio_titulares_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "comercio_titulares_estado_check" CHECK ("estado" IN ('reclamado', 'a_corregir', 'comprobado', 'no_comprobado', 'desistido', 'terminado')),
    CONSTRAINT "comercio_titulares_metodo_check" CHECK ("metodo" IN ('expediente', 'cuit')),
    CONSTRAINT "comercio_titulares_activo_id_fkey" FOREIGN KEY ("activo_id") REFERENCES "activos"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "comercio_titulares_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
-- Un solo titular comprobado por comercio, y un solo reclamo abierto por cuenta
-- y comercio. Son parciales: Prisma no los escribe, viven acá.
CREATE UNIQUE INDEX "comercio_titulares_un_comprobado" ON "comercio_titulares"("activo_id") WHERE "estado" = 'comprobado';
CREATE UNIQUE INDEX "comercio_titulares_un_reclamo_abierto" ON "comercio_titulares"("activo_id", "usuario_id") WHERE "estado" IN ('reclamado', 'a_corregir');
CREATE INDEX "comercio_titulares_activo_id_idx" ON "comercio_titulares"("activo_id");
CREATE INDEX "comercio_titulares_usuario_id_idx" ON "comercio_titulares"("usuario_id");
CREATE INDEX "comercio_titulares_por_revisar_desde_idx" ON "comercio_titulares"("por_revisar_desde");
CREATE INDEX "comercio_titulares_borrar_en_idx" ON "comercio_titulares"("borrar_en");

-- Quién miró un dato personal. Solo se agrega; se borra al año (D-MA-23).
CREATE TABLE "accesos_a_datos" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "objeto_tipo" TEXT NOT NULL,
    "objeto_id" TEXT NOT NULL,
    "campos" TEXT[] NOT NULL,
    "en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "accesos_a_datos_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "accesos_a_datos_objeto_idx" ON "accesos_a_datos"("objeto_tipo", "objeto_id");
CREATE INDEX "accesos_a_datos_en_idx" ON "accesos_a_datos"("en");

-- Lo que ya estaba: el JSON guarda un seudónimo, así que se busca la cuenta que
-- lo produce. Entra sin los cuatro datos: ese comercio no vende hasta cargarlos.
INSERT INTO "comercio_titulares" ("id", "activo_id", "usuario_id", "estado", "metodo", "por_revisar_desde", "creado_en", "comprobado_en")
SELECT 'mig-' || cf."activo_id", cf."activo_id", u."id",
       CASE cf."titularidad" ->> 'estado' WHEN 'verificada' THEN 'comprobado' ELSE 'reclamado' END,
       CASE cf."titularidad" ->> 'metodo' WHEN 'expediente' THEN 'expediente' ELSE 'cuit' END,
       CASE cf."titularidad" ->> 'estado' WHEN 'reclamada' THEN r."entro" END,
       r."entro",
       CASE cf."titularidad" ->> 'estado' WHEN 'verificada' THEN COALESCE(v."cuando", r."entro") END
  FROM "comercio_ficha" cf
  JOIN "usuarios" u ON left(encode(sha256(convert_to(u."id", 'UTF8')), 'hex'), 32) = cf."titularidad" ->> 'reclamado_por_hash'
  CROSS JOIN LATERAL (
    SELECT COALESCE((SELECT max(e."occurred_at") FROM "events_raw" e
                      WHERE e."type" = 'comercio.titularidad_reclamada' AND e."payload" ->> 'comercio_id' = cf."activo_id"), cf."updated_at") AS "entro") r
  CROSS JOIN LATERAL (
    SELECT (SELECT max(e."occurred_at") FROM "events_raw" e
             WHERE e."type" = 'comercio.titularidad_verificada' AND e."payload" ->> 'comercio_id' = cf."activo_id") AS "cuando") v
 WHERE cf."titularidad" ->> 'estado' IN ('reclamada', 'verificada');

-- Sin una cuenta detrás, nadie puede responder por el reclamo: vuelve al principio.
UPDATE "comercio_ficha" cf SET "titularidad" = '{"estado": "sin_reclamo"}'::jsonb
 WHERE cf."titularidad" ->> 'estado' IN ('reclamada', 'verificada')
   AND NOT EXISTS (SELECT 1 FROM "comercio_titulares" t WHERE t."activo_id" = cf."activo_id");

-- El seudónimo queda solo en los comprobados: lo usa la regla del punto exacto.
UPDATE "comercio_ficha" SET "titularidad" = ("titularidad" - 'reclamado_por_hash')
 WHERE "titularidad" ->> 'estado' <> 'verificada' AND "titularidad" ? 'reclamado_por_hash';

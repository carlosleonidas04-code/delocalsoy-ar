-- 3.10: murales y arte del lugar. Agrega tablas y tres columnas a «fotos»; no borra nada.
-- AlterTable
ALTER TABLE "fotos" ADD COLUMN     "mural_id" TEXT,
ADD COLUMN     "reclamo_id" TEXT,
ADD COLUMN     "usuario_id" TEXT;

-- CreateTable
CREATE TABLE "murales" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "donde" TEXT NOT NULL,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "nombre" TEXT,
    "artista_dicho" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'espera',
    "dominio_publico" BOOLEAN NOT NULL DEFAULT false,
    "autor" TEXT,
    "sin_foto" BOOLEAN NOT NULL DEFAULT false,
    "sumado_por" TEXT,
    "motivo" TEXT,
    "decidido_por" TEXT,
    "decidido_en" TIMESTAMP(3),
    "movido_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "murales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mural_reclamos" (
    "id" TEXT NOT NULL,
    "mural_id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'espera',
    "nombre_artistico" TEXT NOT NULL,
    "otras_personas" TEXT,
    "palabras" TEXT,
    "sin_palabras" BOOLEAN NOT NULL DEFAULT false,
    "pruebas" TEXT[],
    "aclaracion" TEXT,
    "muestra_foto" BOOLEAN NOT NULL DEFAULT false,
    "recibe_mensajes" BOOLEAN NOT NULL DEFAULT false,
    "recibe_aportes" BOOLEAN NOT NULL DEFAULT false,
    "nombre_completo" TEXT,
    "alias" TEXT,
    "alias_estado" TEXT,
    "alias_cargado_en" TIMESTAMP(3),
    "alias_comprobado_en" TIMESTAMP(3),
    "alias_visible_desde" TIMESTAMP(3),
    "motivo" TEXT,
    "otra_revision" TEXT,
    "otra_revision_en" TIMESTAMP(3),
    "decidido_por" TEXT,
    "decidido_en" TIMESTAMP(3),
    "comprobado_en" TIMESTAMP(3),
    "movido_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mural_reclamos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mural_gracias" (
    "mural_id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mural_gracias_pkey" PRIMARY KEY ("mural_id","usuario_id")
);

-- CreateTable
CREATE TABLE "mural_mensajes" (
    "id" TEXT NOT NULL,
    "reclamo_id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "firma" TEXT NOT NULL,
    "no_llega" BOOLEAN NOT NULL DEFAULT false,
    "texto" TEXT NOT NULL,
    "respuesta" TEXT,
    "respondido_en" TIMESTAMP(3),
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mural_mensajes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mural_bloqueos" (
    "artista_id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mural_bloqueos_pkey" PRIMARY KEY ("artista_id","usuario_id")
);

-- CreateTable
CREATE TABLE "mural_avisos" (
    "id" TEXT NOT NULL,
    "mural_id" TEXT NOT NULL,
    "mensaje_id" TEXT,
    "que_tiene" TEXT NOT NULL,
    "detalle" TEXT,
    "usuario_id" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'espera',
    "accion" TEXT,
    "motivo" TEXT,
    "decidido_por" TEXT,
    "decidido_en" TIMESTAMP(3),
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mural_avisos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "murales_nodo_key_estado_idx" ON "murales"("nodo_key", "estado");

-- CreateIndex
CREATE INDEX "murales_estado_movido_en_idx" ON "murales"("estado", "movido_en");

-- CreateIndex
CREATE INDEX "murales_sumado_por_idx" ON "murales"("sumado_por");

-- CreateIndex
CREATE INDEX "murales_decidido_por_idx" ON "murales"("decidido_por");

-- CreateIndex
CREATE INDEX "mural_reclamos_usuario_id_idx" ON "mural_reclamos"("usuario_id");

-- CreateIndex
CREATE INDEX "mural_reclamos_estado_movido_en_idx" ON "mural_reclamos"("estado", "movido_en");

-- CreateIndex
CREATE INDEX "mural_reclamos_alias_estado_alias_cargado_en_idx" ON "mural_reclamos"("alias_estado", "alias_cargado_en");

-- CreateIndex
CREATE INDEX "mural_reclamos_decidido_por_idx" ON "mural_reclamos"("decidido_por");

-- CreateIndex
CREATE UNIQUE INDEX "mural_reclamos_mural_id_usuario_id_key" ON "mural_reclamos"("mural_id", "usuario_id");

-- CreateIndex
CREATE INDEX "mural_gracias_usuario_id_idx" ON "mural_gracias"("usuario_id");

-- CreateIndex
CREATE INDEX "mural_mensajes_reclamo_id_creado_en_idx" ON "mural_mensajes"("reclamo_id", "creado_en");

-- CreateIndex
CREATE INDEX "mural_mensajes_usuario_id_idx" ON "mural_mensajes"("usuario_id");

-- CreateIndex
CREATE INDEX "mural_bloqueos_usuario_id_idx" ON "mural_bloqueos"("usuario_id");

-- CreateIndex
CREATE INDEX "mural_avisos_estado_creado_en_idx" ON "mural_avisos"("estado", "creado_en");

-- CreateIndex
CREATE INDEX "mural_avisos_mural_id_idx" ON "mural_avisos"("mural_id");

-- CreateIndex
CREATE INDEX "mural_avisos_mensaje_id_idx" ON "mural_avisos"("mensaje_id");

-- CreateIndex
CREATE INDEX "mural_avisos_usuario_id_idx" ON "mural_avisos"("usuario_id");

-- CreateIndex
CREATE INDEX "mural_avisos_decidido_por_idx" ON "mural_avisos"("decidido_por");

-- CreateIndex
CREATE INDEX "fotos_mural_id_idx" ON "fotos"("mural_id");

-- CreateIndex
CREATE INDEX "fotos_reclamo_id_idx" ON "fotos"("reclamo_id");

-- CreateIndex
CREATE INDEX "fotos_usuario_id_estado_idx" ON "fotos"("usuario_id", "estado");

-- AddForeignKey
ALTER TABLE "fotos" ADD CONSTRAINT "fotos_mural_id_fkey" FOREIGN KEY ("mural_id") REFERENCES "murales"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fotos" ADD CONSTRAINT "fotos_reclamo_id_fkey" FOREIGN KEY ("reclamo_id") REFERENCES "mural_reclamos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fotos" ADD CONSTRAINT "fotos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "murales" ADD CONSTRAINT "murales_sumado_por_fkey" FOREIGN KEY ("sumado_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "murales" ADD CONSTRAINT "murales_decidido_por_fkey" FOREIGN KEY ("decidido_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mural_reclamos" ADD CONSTRAINT "mural_reclamos_mural_id_fkey" FOREIGN KEY ("mural_id") REFERENCES "murales"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mural_reclamos" ADD CONSTRAINT "mural_reclamos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mural_reclamos" ADD CONSTRAINT "mural_reclamos_decidido_por_fkey" FOREIGN KEY ("decidido_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mural_gracias" ADD CONSTRAINT "mural_gracias_mural_id_fkey" FOREIGN KEY ("mural_id") REFERENCES "murales"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mural_gracias" ADD CONSTRAINT "mural_gracias_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mural_mensajes" ADD CONSTRAINT "mural_mensajes_reclamo_id_fkey" FOREIGN KEY ("reclamo_id") REFERENCES "mural_reclamos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mural_mensajes" ADD CONSTRAINT "mural_mensajes_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mural_bloqueos" ADD CONSTRAINT "mural_bloqueos_artista_id_fkey" FOREIGN KEY ("artista_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mural_bloqueos" ADD CONSTRAINT "mural_bloqueos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mural_avisos" ADD CONSTRAINT "mural_avisos_mural_id_fkey" FOREIGN KEY ("mural_id") REFERENCES "murales"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mural_avisos" ADD CONSTRAINT "mural_avisos_mensaje_id_fkey" FOREIGN KEY ("mensaje_id") REFERENCES "mural_mensajes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mural_avisos" ADD CONSTRAINT "mural_avisos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mural_avisos" ADD CONSTRAINT "mural_avisos_decidido_por_fkey" FOREIGN KEY ("decidido_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- La foto de un mural y las pruebas de que es de quien dice son dos usos más de una foto (5.9, §2).
ALTER TABLE "fotos" DROP CONSTRAINT "fotos_uso_chk";
ALTER TABLE "fotos" ADD CONSTRAINT "fotos_uso_chk" CHECK ("uso" IN ('oferta', 'mural', 'prueba_mural'));
ALTER TABLE "fotos" ADD CONSTRAINT "fotos_de_que_chk" CHECK (
  CASE "uso"
    WHEN 'oferta' THEN "mural_id" IS NULL AND "reclamo_id" IS NULL
    WHEN 'mural' THEN "activo_id" IS NULL AND "producto_id" IS NULL AND "reclamo_id" IS NULL
    ELSE "activo_id" IS NULL AND "producto_id" IS NULL AND "mural_id" IS NULL
  END);

ALTER TABLE "murales" ADD CONSTRAINT "murales_estado_chk" CHECK ("estado" IN ('espera', 'otra_foto', 'publicado', 'no_publicado', 'sacado'));
ALTER TABLE "murales" ADD CONSTRAINT "murales_punto_chk" CHECK (("lat" IS NULL) = ("lng" IS NULL));
ALTER TABLE "murales" ADD CONSTRAINT "murales_autor_chk" CHECK (NOT "dominio_publico" OR "autor" IS NOT NULL);
ALTER TABLE "mural_reclamos" ADD CONSTRAINT "mural_reclamos_estado_chk" CHECK ("estado" IN ('espera', 'pide_mas', 'comprobado', 'no_comprobado'));
ALTER TABLE "mural_reclamos" ADD CONSTRAINT "mural_reclamos_alias_chk" CHECK (
  ("alias_estado" IS NULL AND "alias" IS NULL AND "nombre_completo" IS NULL)
  OR ("alias_estado" = 'por_comprobar' AND "alias" IS NOT NULL AND "nombre_completo" IS NOT NULL)
  -- El nombre completo se usa solo para comprobar: decidida la cuenta, no se guarda más.
  OR ("alias_estado" = 'comprobado' AND "alias" IS NOT NULL AND "nombre_completo" IS NULL)
  OR ("alias_estado" = 'no_coincide' AND "alias" IS NULL AND "nombre_completo" IS NULL));
ALTER TABLE "mural_avisos" ADD CONSTRAINT "mural_avisos_estado_chk" CHECK ("estado" IN ('espera', 'decidido') AND ("accion" IS NULL OR "accion" IN ('dejar', 'sacar')));
-- Una cuenta avisa una sola vez de lo mismo mientras se mira.
CREATE UNIQUE INDEX "mural_avisos_uno_por_cuenta" ON "mural_avisos"("mural_id", "usuario_id", COALESCE("mensaje_id", '')) WHERE "estado" = 'espera';

-- WP-8.2: correos por mandar y enlaces de un solo uso. Del enlace se guarda el
-- sha256; el secreto va solo en el correo.
ALTER TABLE "usuarios" ADD COLUMN "correo_confirmado_en" TIMESTAMP(3);
CREATE TABLE "correos" (
  "id" TEXT NOT NULL,
  "clase" TEXT NOT NULL,
  "usuario_id" TEXT,
  "para" TEXT NOT NULL,
  "huella" TEXT,
  "vence_en" TIMESTAMP(3),
  "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "probar_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "intentos" INTEGER NOT NULL DEFAULT 0,
  "mandado_en" TIMESTAMP(3),
  CONSTRAINT "correos_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "correos_huella_key" ON "correos"("huella");
CREATE INDEX "correos_mandado_en_probar_en_idx" ON "correos"("mandado_en", "probar_en");
CREATE INDEX "correos_usuario_id_idx" ON "correos"("usuario_id");
CREATE INDEX "correos_para_idx" ON "correos"("para");
ALTER TABLE "correos" ADD CONSTRAINT "correos_usuario_id_fkey"
  FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

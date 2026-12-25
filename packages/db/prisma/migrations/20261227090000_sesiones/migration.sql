-- WP-8.1 (ADR-097): la sesión larga, que solo sirve para pedir otro pase de 15
-- minutos. Se guarda el sha256 del secreto; el secreto vive en la cookie. Sin
-- IP ni modelo del teléfono.
CREATE TABLE "sesiones" (
  "huella" TEXT NOT NULL,
  "usuario_id" TEXT NOT NULL,
  "rol" TEXT NOT NULL,
  "session_epoch" INTEGER NOT NULL,
  "creada_en" TIMESTAMP(3) NOT NULL,
  "vence_en" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "sesiones_pkey" PRIMARY KEY ("huella")
);
CREATE INDEX "sesiones_usuario_id_idx" ON "sesiones"("usuario_id");
CREATE INDEX "sesiones_vence_en_idx" ON "sesiones"("vence_en");
ALTER TABLE "sesiones" ADD CONSTRAINT "sesiones_usuario_id_fkey"
  FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

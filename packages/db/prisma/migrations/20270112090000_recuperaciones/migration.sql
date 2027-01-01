-- WP-8.1: quien perdió el segundo paso pide que se lo saquen. Lo comprueba una
-- persona del equipo, se avisa al correo y se esperan 24 horas.
CREATE TABLE "recuperaciones" (
  "id" TEXT NOT NULL,
  "usuario_id" TEXT NOT NULL,
  "estado" TEXT NOT NULL DEFAULT 'pedida',
  "pedida_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "ok_correo" BOOLEAN NOT NULL DEFAULT false,
  "ok_persona" BOOLEAN NOT NULL DEFAULT false,
  "comprobada_por" TEXT,
  "aviso_salio_en" TIMESTAMP(3),
  "confirmada_por" TEXT,
  "cerrada_en" TIMESTAMP(3),
  "motivo" TEXT,
  CONSTRAINT "recuperaciones_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "recuperaciones_usuario_id_idx" ON "recuperaciones"("usuario_id");
CREATE INDEX "recuperaciones_cerrada_en_pedida_en_idx" ON "recuperaciones"("cerrada_en", "pedida_en");
ALTER TABLE "recuperaciones" ADD CONSTRAINT "recuperaciones_usuario_id_fkey"
  FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

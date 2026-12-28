-- 5.13, parte D (ADR-095, D-MA-32): bloquear. Corta lo nuevo entre una cuenta y un comercio, y no avisa.
CREATE TABLE "bloqueos" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "activo_id" TEXT NOT NULL,
    "lo_puso" TEXT NOT NULL,
    "mensaje_id" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bloqueos_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "bloqueos_lo_puso_chk" CHECK ("lo_puso" IN ('persona', 'comercio')),
    CONSTRAINT "bloqueos_mensaje_chk" CHECK ("mensaje_id" IS NULL OR "lo_puso" = 'comercio'),
    CONSTRAINT "bloqueos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "bloqueos_activo_id_fkey" FOREIGN KEY ("activo_id") REFERENCES "activos"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "bloqueos_mensaje_id_fkey" FOREIGN KEY ("mensaje_id") REFERENCES "comercio_relay"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "bloqueos_uno_por_lado" ON "bloqueos"("usuario_id", "activo_id", "lo_puso");
CREATE INDEX "bloqueos_activo_id_lo_puso_idx" ON "bloqueos"("activo_id", "lo_puso");
CREATE INDEX "bloqueos_mensaje_id_idx" ON "bloqueos"("mensaje_id");

-- El comercio puede dejar de recibir mensajes. Quien está bloqueado recibe la misma respuesta.
ALTER TABLE "comercio_ficha" ADD COLUMN "recibe_mensajes" BOOLEAN NOT NULL DEFAULT true;

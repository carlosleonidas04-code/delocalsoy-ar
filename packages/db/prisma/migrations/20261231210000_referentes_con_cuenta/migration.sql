-- 3.9. El referente queda unido a una cuenta: hasta hoy el padrón guardaba un
-- alias y nadie podía saber quién confirma.
ALTER TABLE "referentes"
    ADD COLUMN "porque" TEXT,
    ADD COLUMN "motivo" TEXT,
    ADD COLUMN "usuario_id" TEXT,
    ADD COLUMN "codigo_huella" TEXT,
    ADD COLUMN "codigo_vence_en" TIMESTAMP(3),
    ADD CONSTRAINT "referentes_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE UNIQUE INDEX "referentes_usuario_id_key" ON "referentes"("usuario_id");
CREATE UNIQUE INDEX "referentes_codigo_huella_key" ON "referentes"("codigo_huella");

-- Lo que contestó cada referente sobre una organización.
CREATE TABLE "referente_respuestas" (
    "referente_id" TEXT NOT NULL,
    "actor_id" TEXT NOT NULL,
    "respuesta" TEXT NOT NULL,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "referente_respuestas_pkey" PRIMARY KEY ("referente_id", "actor_id"),
    CONSTRAINT "referente_respuestas_referente_id_fkey" FOREIGN KEY ("referente_id") REFERENCES "referentes"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "referente_respuestas_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "actores_sociales"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "referente_respuestas_actor_id_respuesta_idx" ON "referente_respuestas"("actor_id", "respuesta");

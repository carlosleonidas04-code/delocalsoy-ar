-- 3.7 parte B. Un testimonio se ve recién cuando alguien lo revisó: los que ya
-- estaban nunca pasaron por una revisión y quedan esperándola.
ALTER TABLE "patrimonio_observaciones"
    ADD COLUMN "estado" TEXT NOT NULL DEFAULT 'espera',
    ADD COLUMN "revisado_por" TEXT,
    ADD COLUMN "revisado_en" TIMESTAMP(3),
    ADD CONSTRAINT "patrimonio_observaciones_revisado_por_fkey" FOREIGN KEY ("revisado_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX "patrimonio_observaciones_estado_created_at_idx" ON "patrimonio_observaciones"("estado", "created_at");
CREATE INDEX "patrimonio_observaciones_revisado_por_idx" ON "patrimonio_observaciones"("revisado_por");

-- Por qué cambió cada ficha. Lo lee cualquiera; no dice quién lo hizo.
CREATE TABLE "patrimonio_cambios" (
    "id" TEXT NOT NULL,
    "activo_id" TEXT NOT NULL,
    "que" TEXT[],
    "motivo" TEXT NOT NULL,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "patrimonio_cambios_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "patrimonio_cambios_activo_id_fkey" FOREIGN KEY ("activo_id") REFERENCES "activos"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "patrimonio_cambios_activo_id_creado_en_idx" ON "patrimonio_cambios"("activo_id", "creado_en");

-- Quién da el aviso, como se escribe. La clave sola pierde los acentos.
ALTER TABLE "avisos" ADD COLUMN "fuente_nombre" TEXT;

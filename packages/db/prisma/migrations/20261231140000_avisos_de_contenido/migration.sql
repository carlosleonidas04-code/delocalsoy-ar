-- 5.13, parte B (ADR-095, D-MA-31 y D-MA-33): lo que la gente avisa que está mal
-- y qué se decidió. Los avisos sobre una misma cosa se juntan en un caso.
CREATE TABLE "casos_de_contenido" (
    "id" TEXT NOT NULL,
    "objeto_tipo" TEXT NOT NULL,
    "objeto_id" TEXT NOT NULL,
    "activo_id" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'espera',
    "grave" BOOLEAN NOT NULL DEFAULT false,
    "oculto" BOOLEAN NOT NULL DEFAULT false,
    "guardado" TEXT,
    "accion" TEXT,
    "motivo" TEXT,
    "huella" TEXT,
    "decidido_por" TEXT,
    "decidido_en" TIMESTAMP(3),
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "casos_de_contenido_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "casos_de_contenido_activo_id_fkey" FOREIGN KEY ("activo_id") REFERENCES "activos"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "casos_de_contenido_decidido_por_fkey" FOREIGN KEY ("decidido_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
-- Un solo caso abierto por cosa.
CREATE UNIQUE INDEX "casos_de_contenido_uno_abierto" ON "casos_de_contenido"("objeto_tipo", "objeto_id") WHERE "estado" <> 'cerrado';
CREATE INDEX "casos_de_contenido_objeto_idx" ON "casos_de_contenido"("objeto_tipo", "objeto_id");
CREATE INDEX "casos_de_contenido_activo_id_idx" ON "casos_de_contenido"("activo_id");
CREATE INDEX "casos_de_contenido_decidido_por_idx" ON "casos_de_contenido"("decidido_por");
CREATE INDEX "casos_de_contenido_estado_creado_en_idx" ON "casos_de_contenido"("estado", "creado_en");

CREATE TABLE "avisos_de_contenido" (
    "id" TEXT NOT NULL,
    "caso_id" TEXT NOT NULL,
    "que_tiene" TEXT NOT NULL,
    "detalle" TEXT,
    "usuario_id" TEXT,
    "oculto" BOOLEAN NOT NULL DEFAULT false,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "avisos_de_contenido_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "avisos_de_contenido_caso_id_fkey" FOREIGN KEY ("caso_id") REFERENCES "casos_de_contenido"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "avisos_de_contenido_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
-- Repetir el mismo aviso no suma.
CREATE UNIQUE INDEX "avisos_de_contenido_caso_id_usuario_id_key" ON "avisos_de_contenido"("caso_id", "usuario_id");
CREATE INDEX "avisos_de_contenido_usuario_id_creado_en_idx" ON "avisos_de_contenido"("usuario_id", "creado_en");

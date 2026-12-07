-- `reciprocidad` M3-S4 (#495, ADR-054/C13): tiempo_sumideros — catálogo de
-- canje desde el día uno (anti-rezago de reciprocidad IJCCR, conexión C13
-- Índice de Acogida). Sin sumideros el banco de tiempo rezaga: se acumula
-- y se congela. Estado honesto: el agotamiento se declara con motivo
-- visible (R15); regla de activación: subnodo sin ≥2 sumideros activos no
-- se activa. Sellos sin PII (reciprocidad.sumidero_publicado /
-- reciprocidad.sumidero_estado) en events_raw; publicado_por_hash jamás
-- se expone en lectura pública.

CREATE TABLE "tiempo_sumideros" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "costo_horas" INTEGER,
    "estado" TEXT NOT NULL DEFAULT 'activo',
    "motivo_estado" TEXT,
    "publicado_por_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tiempo_sumideros_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "tiempo_sumideros_hash_key" ON "tiempo_sumideros"("hash");
CREATE INDEX "tiempo_sumideros_nodo_key_idx" ON "tiempo_sumideros"("nodo_key");
CREATE INDEX "tiempo_sumideros_estado_idx" ON "tiempo_sumideros"("estado");

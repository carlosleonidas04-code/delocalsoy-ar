-- 5.13, parte A (ADR-095, D-MA-31 y D-MA-33): por qué espera una oferta, qué
-- cambio está esperando y qué decidió moderación. Nada de esto es público.
CREATE TABLE "oferta_frenos" (
    "id" TEXT NOT NULL,
    "producto_id" TEXT NOT NULL,
    "causa" TEXT NOT NULL,
    "palabra" TEXT,
    "cambio" JSONB,
    "estado" TEXT NOT NULL DEFAULT 'espera',
    "motivo" TEXT,
    "decidido_por" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,
    "decidido_en" TIMESTAMP(3),

    CONSTRAINT "oferta_frenos_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "oferta_frenos_producto_id_fkey" FOREIGN KEY ("producto_id") REFERENCES "productos"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "oferta_frenos_decidido_por_fkey" FOREIGN KEY ("decidido_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "oferta_frenos_producto_id_idx" ON "oferta_frenos"("producto_id");
CREATE INDEX "oferta_frenos_decidido_por_idx" ON "oferta_frenos"("decidido_por");
CREATE INDEX "oferta_frenos_estado_creado_en_idx" ON "oferta_frenos"("estado", "creado_en");
-- Un solo freno abierto por oferta, y una sola decisión que la tenga fuera de la vista.
CREATE UNIQUE INDEX "oferta_frenos_uno_abierto" ON "oferta_frenos"("producto_id") WHERE "estado" IN ('espera', 'a_corregir');
CREATE UNIQUE INDEX "oferta_frenos_una_fuera" ON "oferta_frenos"("producto_id") WHERE "estado" IN ('pausada', 'sacada');

-- Las que cargó otra persona y ya esperaban: pasan a la lista nueva.
INSERT INTO "oferta_frenos" ("id", "producto_id", "causa", "creado_en", "actualizado_en")
SELECT 'freno-' || p."id", p."id", 'otra_persona', p."created_at", CURRENT_TIMESTAMP
  FROM "productos" p
  JOIN "comercio_ficha" cf ON cf."activo_id" = p."activo_id"
 WHERE p."estado" = 'propuesto'
   AND COALESCE(cf."titularidad" ->> 'reclamado_por_hash', '') <> p."created_by_hash";

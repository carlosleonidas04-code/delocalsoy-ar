-- 5.13, parte C (ADR-095, D-MA-32): frenar los pedidos de un comercio.
-- El freno de un lugar entra en la misma tabla, con otro alcance y sin comercio.
CREATE TABLE "frenos_pedidos" (
    "id" TEXT NOT NULL,
    "alcance" TEXT NOT NULL,
    "clave" TEXT NOT NULL,
    "activo_id" TEXT,
    "causa" TEXT NOT NULL,
    "motivo" TEXT NOT NULL,
    "puesto_por" TEXT,
    "puesto_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "motivo_al_sacarlo" TEXT,
    "sacado_por" TEXT,
    "sacado_en" TIMESTAMP(3),

    CONSTRAINT "frenos_pedidos_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "frenos_pedidos_comercio_chk" CHECK (("alcance" = 'comercio') = ("activo_id" IS NOT NULL) AND ("activo_id" IS NULL OR "activo_id" = "clave")),
    CONSTRAINT "frenos_pedidos_activo_id_fkey" FOREIGN KEY ("activo_id") REFERENCES "activos"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "frenos_pedidos_puesto_por_fkey" FOREIGN KEY ("puesto_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "frenos_pedidos_sacado_por_fkey" FOREIGN KEY ("sacado_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
-- Un solo freno puesto por alcance y clave.
CREATE UNIQUE INDEX "frenos_pedidos_uno_puesto" ON "frenos_pedidos"("alcance", "clave") WHERE "sacado_en" IS NULL;
CREATE INDEX "frenos_pedidos_activo_id_idx" ON "frenos_pedidos"("activo_id");
CREATE INDEX "frenos_pedidos_puesto_por_idx" ON "frenos_pedidos"("puesto_por");
CREATE INDEX "frenos_pedidos_sacado_por_idx" ON "frenos_pedidos"("sacado_por");

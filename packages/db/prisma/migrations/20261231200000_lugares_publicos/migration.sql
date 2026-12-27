-- 3.8. Un lugar abierto a la comunidad que propuso un vecino: qué es y dónde
-- queda, dicho con palabras. Lo demás está en su fila de activos.
CREATE TABLE "lugares_publicos" (
    "activo_id" TEXT NOT NULL,
    "que_es" TEXT NOT NULL,
    "donde" TEXT NOT NULL,
    "motivo" TEXT,
    "decidido_en" TIMESTAMP(3),
    "hash" TEXT NOT NULL,

    CONSTRAINT "lugares_publicos_pkey" PRIMARY KEY ("activo_id"),
    CONSTRAINT "lugares_publicos_activo_id_fkey" FOREIGN KEY ("activo_id") REFERENCES "activos"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "lugares_publicos_hash_key" ON "lugares_publicos"("hash");

-- Lo que un vecino sabe de un lugar que ya está. Se ve recién revisado. El lugar
-- puede ser un activo o un elemento de una capa del mapa: siempre uno de los dos.
CREATE TABLE "lugar_aportes" (
    "id" TEXT NOT NULL,
    "activo_id" TEXT,
    "feature_id" TEXT,
    "de_que" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'espera',
    "created_by_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "revisado_por" TEXT,
    "revisado_en" TIMESTAMP(3),
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lugar_aportes_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "lugar_aportes_un_lugar" CHECK (num_nonnulls("activo_id", "feature_id") = 1),
    CONSTRAINT "lugar_aportes_activo_id_fkey" FOREIGN KEY ("activo_id") REFERENCES "activos"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "lugar_aportes_feature_id_fkey" FOREIGN KEY ("feature_id") REFERENCES "features"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "lugar_aportes_revisado_por_fkey" FOREIGN KEY ("revisado_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "lugar_aportes_hash_key" ON "lugar_aportes"("hash");
CREATE INDEX "lugar_aportes_activo_id_estado_idx" ON "lugar_aportes"("activo_id", "estado");
CREATE INDEX "lugar_aportes_feature_id_estado_idx" ON "lugar_aportes"("feature_id", "estado");
CREATE INDEX "lugar_aportes_estado_creado_en_idx" ON "lugar_aportes"("estado", "creado_en");
CREATE INDEX "lugar_aportes_revisado_por_idx" ON "lugar_aportes"("revisado_por");

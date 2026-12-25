-- Red de puntos georreferenciados de San Juan, tanda 1 (dossier
-- red-puntos-georreferenciados-sanjuan; mandato DH 25-dic-2026). Tabla nueva
-- para puntos de referencia de interés público (plazas, hospitales, energía,
-- áreas protegidas, ciencia, accidentes geográficos, culto, organismos).
--
-- Las coordenadas viajan en la fila con su fuente citada (R15): tanda 1 solo
-- wikipedia_es, verificada una por una. GEOSanJuan queda como referencia
-- documentada: sus Términos y Condiciones (23-06-2022) prohíben «la descarga
-- masiva o interactiva por cualquier medio de los datos de las ubicaciones y
-- su posterior utilización con cualquier fin» y su robots.txt bloquea bots
-- de IA. Decisión DH: por ahora coordenadas solo de fuentes libres (doc
-- docs/georef/PUNTOS_REFERENCIA_TANDA1.md).
--
-- Sin FK a nodos, igual que subnodos.nodo_key: la pertenencia por
-- departamento la controla el test con join. Verificación ejecutable: los
-- jobs test y vertical del CI aplican esta migración con db:deploy sobre una
-- base PostGIS vacía en cada PR.

CREATE TABLE "puntos_referencia" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "external_source" TEXT NOT NULL,
    "external_id" TEXT,
    "fuente_url" TEXT NOT NULL,
    "nota" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "puntos_referencia_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "puntos_referencia_key_key" ON "puntos_referencia"("key");
CREATE INDEX "puntos_referencia_nodo_key_idx" ON "puntos_referencia"("nodo_key");
CREATE INDEX "puntos_referencia_tipo_idx" ON "puntos_referencia"("tipo");

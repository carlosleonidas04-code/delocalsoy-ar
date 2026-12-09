-- Plataforma Social León XIV — M2-S5 (#507, épica #459): dominio mercado —
-- sello_ess por principios (ADR-065, patrón WFTO adaptado): la organización
-- declara sus CUATRO principios (reciprocidad, trabajo digno, precios
-- declarados por quien produce, sin descarte); verificación humana JAMÁS
-- auto; revalidación anual; retiro con resolución CITADA. Validador
-- anti-ranking a nivel contrato: sin ranking, sin niveles, sin posicionamiento
-- pagado. C12: distinguido ≠ habilitado. Anti-PII sin eco (ADR-027),
-- transiciones selladas (ADR-038). Tabla NACE VACÍA (R15).

CREATE TABLE "sellos_ess" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "organizacion_nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "reciprocidad" BOOLEAN NOT NULL,
    "trabajo_digno" BOOLEAN NOT NULL,
    "precios_declarados" BOOLEAN NOT NULL,
    "sin_descarte" BOOLEAN NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'solicitado',
    "revalidado_hasta" TEXT,
    "resolucion" TEXT,
    "solicitante_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sellos_ess_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "sellos_ess_hash_key" ON "sellos_ess"("hash");
CREATE INDEX "sellos_ess_nodo_key_idx" ON "sellos_ess"("nodo_key");
CREATE INDEX "sellos_ess_estado_idx" ON "sellos_ess"("estado");

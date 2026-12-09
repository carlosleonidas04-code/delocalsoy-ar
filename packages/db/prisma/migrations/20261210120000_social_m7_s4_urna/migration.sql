-- Plataforma Social León XIV — M7-S4 (#521, épica #459): decisiones_ratif —
-- urna auditable (ADR-076): un voto = un miembro avalado por referente (sin
-- KYC invasivo); reglas y tiempos públicos e inmutables en curso; sin
-- delegación transitiva en v1; quórum honesto. Anti-PII sin eco (ADR-027).
-- NACEN VACÍAS (R15).

CREATE TABLE "decisiones_ratif" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "opciones" JSONB NOT NULL,
    "quorum_minimo" INTEGER NOT NULL,
    "apertura" TEXT NOT NULL,
    "cierre" TEXT NOT NULL,
    "reglas_version" TEXT NOT NULL,
    "abierta_por_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "decisiones_ratif_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "decisiones_ratif_hash_key" ON "decisiones_ratif"("hash");
CREATE INDEX "decisiones_ratif_nodo_key_idx" ON "decisiones_ratif"("nodo_key");

CREATE TABLE "decisiones_ratif_votos" (
    "id" TEXT NOT NULL,
    "decision_id" TEXT NOT NULL,
    "votante_hash" TEXT NOT NULL,
    "opcion" TEXT NOT NULL,
    "aval_referente" BOOLEAN NOT NULL DEFAULT false,
    "referente_declarado_hash" TEXT NOT NULL,
    "huella" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "decisiones_ratif_votos_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "decisiones_ratif_votos_huella_key" ON "decisiones_ratif_votos"("huella");
CREATE UNIQUE INDEX "decisiones_ratif_votos_decision_id_votante_hash_key" ON "decisiones_ratif_votos"("decision_id", "votante_hash");
CREATE INDEX "decisiones_ratif_votos_decision_id_idx" ON "decisiones_ratif_votos"("decision_id");

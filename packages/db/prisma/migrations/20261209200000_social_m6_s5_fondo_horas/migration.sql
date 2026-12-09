-- Plataforma Social León XIV — M6-S5 (#517, épica #459): fondo_horas
-- comunitario por subnodo (ADR-073): entradas = donaciones de horas excedentes
-- (tipo donacion_fondo, C14 ledger M3); salidas = asignación a hogares que
-- aún no pueden reciprocar, con reglas públicas versionadas (ADR-057) y
-- decisión con referente jamás algorítmica; reciprocidad diferida, no caridad;
-- estado honesto agotado. Anti-PII sin eco (Ley 25.326/ADR-027). NACE VACÍA (R15).

CREATE TABLE "voluntariado_fondo_movimientos" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "tipo" TEXT NOT NULL,
    "horas" INTEGER NOT NULL,
    "nota" TEXT,
    "referente" TEXT,
    "reglas_version" TEXT,
    "quien_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "voluntariado_fondo_movimientos_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "voluntariado_fondo_movimientos_hash_key" ON "voluntariado_fondo_movimientos"("hash");
CREATE INDEX "voluntariado_fondo_movimientos_nodo_key_idx" ON "voluntariado_fondo_movimientos"("nodo_key");
CREATE INDEX "voluntariado_fondo_movimientos_subnodo_key_idx" ON "voluntariado_fondo_movimientos"("subnodo_key");
CREATE INDEX "voluntariado_fondo_movimientos_tipo_idx" ON "voluntariado_fondo_movimientos"("tipo");

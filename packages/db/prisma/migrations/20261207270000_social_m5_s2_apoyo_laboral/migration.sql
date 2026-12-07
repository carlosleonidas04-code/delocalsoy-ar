-- Plataforma Social León XIV — M5-S2 (#496, épica #459): apoyo_laboral —
-- empleo con apoyo (patrón Ayho/ONCE, ADR-059): ciclo ofrecida → en_prueba →
-- acompañada → consolidada, con con_apoyos_permanentes como FINAL DIGNO
-- desde acompañada. El ciclo lo declara y mueve la propia persona con sesión
-- (autodeterminación); el preparador laboral (extensión R9/D4) acompaña y
-- valida revisiones, nunca decide. Revisiones cada 30 días (espejo M4): la
-- vencida se COMPUTA en lectura y se expone (ADR-038). Sellos en events_raw
-- sin PII. Tabla NACE VACÍA (R15).

CREATE TABLE "apoyo_laborales" (
    "id" TEXT NOT NULL,
    "nodo_key" TEXT NOT NULL,
    "subnodo_key" TEXT,
    "puesto" TEXT NOT NULL,
    "actor_social_id" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'ofrecida',
    "preparador_hash" TEXT,
    "ultima_revision_at" TIMESTAMP(3),
    "titular_hash" TEXT NOT NULL,
    "created_by_hash" TEXT NOT NULL,
    "hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "apoyo_laborales_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "apoyo_laborales_hash_key" ON "apoyo_laborales"("hash");
CREATE INDEX "apoyo_laborales_nodo_key_idx" ON "apoyo_laborales"("nodo_key");
CREATE INDEX "apoyo_laborales_estado_idx" ON "apoyo_laborales"("estado");

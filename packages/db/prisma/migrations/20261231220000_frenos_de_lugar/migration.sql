-- 5.13, parte C: frenar los pedidos de un lugar, de un departamento o de todos.
ALTER TABLE "frenos_pedidos"
    ALTER COLUMN "motivo" DROP NOT NULL,
    ADD COLUMN "revisar_en" TIMESTAMP(3),
    ADD COLUMN "recordatorios" INTEGER NOT NULL DEFAULT 0,
    ADD CONSTRAINT "frenos_pedidos_alcance_chk" CHECK ("alcance" IN ('comercio', 'lugar', 'departamento', 'todo') AND ("alcance" = 'todo') = ("clave" = 'todo')),
    -- El de un lugar siempre dice cuándo se mira de nuevo. El de un comercio, y «Otro motivo», siempre dicen por qué.
    ADD CONSTRAINT "frenos_pedidos_revisar_chk" CHECK (("alcance" = 'comercio') = ("revisar_en" IS NULL)),
    ADD CONSTRAINT "frenos_pedidos_motivo_chk" CHECK ("motivo" IS NOT NULL OR ("alcance" <> 'comercio' AND "causa" <> 'otro'));

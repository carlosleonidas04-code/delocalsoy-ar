-- 5.7, parte B: la cuenta donde le pagan al comercio (ADR-095, D-MA-3). Es del
-- titular y no del comercio: si cambia el titular, no se hereda.
CREATE TABLE "comercio_cuentas_cobro" (
    "id" TEXT NOT NULL,
    "activo_id" TEXT NOT NULL,
    "titular_id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "valor" TEXT,
    "enlace_pago" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'por_comprobar',
    "visible_desde" TIMESTAMP(3),
    "creada_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "comprobada_en" TIMESTAMP(3),

    CONSTRAINT "comercio_cuentas_cobro_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "comercio_cuentas_cobro_tipo_check" CHECK ("tipo" IN ('alias', 'cbu')),
    CONSTRAINT "comercio_cuentas_cobro_estado_check" CHECK ("estado" IN ('por_comprobar', 'comprobada', 'no_coincide', 'frenada', 'quitada')),
    -- El dato está solo mientras la cuenta sirve: al dejar de servir se borra en la misma escritura.
    CONSTRAINT "comercio_cuentas_cobro_dato_check" CHECK (("valor" IS NOT NULL) = ("estado" IN ('por_comprobar', 'comprobada')) AND ("valor" IS NOT NULL OR "enlace_pago" IS NULL)),
    CONSTRAINT "comercio_cuentas_cobro_activo_id_fkey" FOREIGN KEY ("activo_id") REFERENCES "activos"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "comercio_cuentas_cobro_titular_id_fkey" FOREIGN KEY ("titular_id") REFERENCES "comercio_titulares"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "comercio_cuentas_cobro_activo_id_creada_en_idx" ON "comercio_cuentas_cobro"("activo_id", "creada_en");
CREATE INDEX "comercio_cuentas_cobro_titular_id_idx" ON "comercio_cuentas_cobro"("titular_id");
CREATE INDEX "comercio_cuentas_cobro_estado_creada_en_idx" ON "comercio_cuentas_cobro"("estado", "creada_en");

-- 5.19, parte A: lo que cambió en lo de cada persona. Sin ningún texto: el
-- nombre del comercio se lee al abrir la lista, con el permiso de ese momento.
CREATE TABLE "avisos_propios" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "clase" TEXT NOT NULL,
    "objeto_tipo" TEXT NOT NULL,
    "objeto_id" TEXT NOT NULL,
    "hecho" TEXT NOT NULL,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "visto_en" TIMESTAMP(3),

    CONSTRAINT "avisos_propios_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "avisos_propios_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
-- Un reintento no avisa dos veces.
CREATE UNIQUE INDEX "avisos_propios_usuario_id_clase_hecho_key" ON "avisos_propios"("usuario_id", "clase", "hecho");
CREATE INDEX "avisos_propios_usuario_id_creado_en_idx" ON "avisos_propios"("usuario_id", "creado_en");
CREATE INDEX "avisos_propios_creado_en_idx" ON "avisos_propios"("creado_en");

-- Solo lo que la persona cambió.
CREATE TABLE "avisos_preferencias" (
    "usuario_id" TEXT NOT NULL,
    "grupo" TEXT NOT NULL,
    "prendido" BOOLEAN NOT NULL,

    CONSTRAINT "avisos_preferencias_pkey" PRIMARY KEY ("usuario_id", "grupo"),
    CONSTRAINT "avisos_preferencias_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

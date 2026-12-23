-- Segundo paso para entrar (pedido de Carlos, 23-dic-2026): código de una
-- aplicación (TOTP, RFC 6238). Tabla aparte de "usuarios" para que ninguna
-- lectura de la cuenta la traiga de arrastre.
CREATE TABLE "segundo_paso" (
    "usuario_id" TEXT NOT NULL,
    "clave_cifrada" TEXT NOT NULL,
    "activo_en" TIMESTAMP(3),
    "ultimo_intervalo" INTEGER NOT NULL DEFAULT 0,
    "repuestos" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],

    CONSTRAINT "segundo_paso_pkey" PRIMARY KEY ("usuario_id"),
    CONSTRAINT "segundo_paso_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

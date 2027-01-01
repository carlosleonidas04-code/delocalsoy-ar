-- 5.8, parte E: lo que el comercio elige mostrar primero en su propia ficha.
CREATE TABLE "comercio_vidrieras" (
  "activo_id" TEXT NOT NULL,
  "titular_id" TEXT NOT NULL,
  "destacadas" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "toldo" TEXT NOT NULL,
  "frase" TEXT,
  "frase_hasta" TIMESTAMP(3),
  CONSTRAINT "comercio_vidrieras_pkey" PRIMARY KEY ("activo_id"),
  CONSTRAINT "comercio_vidrieras_destacadas_check" CHECK (cardinality("destacadas") <= 3),
  CONSTRAINT "comercio_vidrieras_toldo_check" CHECK ("toldo" IN ('amarillo', 'celeste', 'verde', 'ladrillo')),
  CONSTRAINT "comercio_vidrieras_frase_check" CHECK (char_length("frase") <= 80 AND ("frase" IS NULL) = ("frase_hasta" IS NULL))
);
CREATE INDEX "comercio_vidrieras_titular_id_idx" ON "comercio_vidrieras"("titular_id");
ALTER TABLE "comercio_vidrieras" ADD CONSTRAINT "comercio_vidrieras_activo_id_fkey" FOREIGN KEY ("activo_id") REFERENCES "activos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "comercio_vidrieras" ADD CONSTRAINT "comercio_vidrieras_titular_id_fkey" FOREIGN KEY ("titular_id") REFERENCES "comercio_titulares"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Lo que la moderación ocultó, sacó o dejó de esa frase: va en el caso, como la descripción.
ALTER TABLE "casos_de_contenido" ADD COLUMN "frase" TEXT, ADD COLUMN "huella_frase" TEXT;

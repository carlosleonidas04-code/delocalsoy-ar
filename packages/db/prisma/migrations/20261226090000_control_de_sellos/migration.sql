-- ADR-096: control de los sellos. La base anota, al guardar un sello, una suma
-- de lo que guardó; volver a calcularla dice si alguien lo cambió después. La
-- «hash» no sirve para eso: JSONB reordena las claves y muchas no se calculan
-- con el contenido. No se toca ninguna.
-- Los sellos de antes quedan sin control (NULL): no se puede saber si cambiaron.
ALTER TABLE "events_raw" ADD COLUMN "control" TEXT;

-- Recibe los valores y no la fila: así no depende de la tabla, y borrarla o
-- volver a crearla al restaurar un respaldo no choca con la función.
CREATE OR REPLACE FUNCTION "events_raw_control"(
  id TEXT, type TEXT, hash TEXT, occurred_at TIMESTAMP, payload JSONB
) RETURNS TEXT
LANGUAGE sql STABLE AS $$
  SELECT encode(sha256(convert_to(jsonb_build_array(
    $1, $2, $3, to_char($4, 'YYYY-MM-DD"T"HH24:MI:SS.MS'), $5
  )::text, 'UTF8')), 'hex')
$$;

CREATE OR REPLACE FUNCTION "events_raw_anotar_control"() RETURNS TRIGGER
LANGUAGE plpgsql AS $$
BEGIN
  NEW."control" := "events_raw_control"(
    NEW."id", NEW."type", NEW."hash", NEW."occurred_at", NEW."payload"
  );
  RETURN NEW;
END
$$;

CREATE TRIGGER "events_raw_control_al_guardar"
BEFORE INSERT ON "events_raw"
FOR EACH ROW EXECUTE FUNCTION "events_raw_anotar_control"();

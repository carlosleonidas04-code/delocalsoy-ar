-- ADR-096: control de los sellos. La base anota, al guardar un sello, una suma
-- de lo que guardó; volver a calcularla dice si alguien lo cambió después. La
-- «hash» no sirve para eso: JSONB reordena las claves y muchas no se calculan
-- con el contenido. No se toca ninguna.
-- Los sellos de antes quedan sin control (NULL): no se puede saber si cambiaron.
ALTER TABLE "events_raw" ADD COLUMN "control" TEXT;

CREATE FUNCTION "events_raw_control"(e "events_raw") RETURNS TEXT
LANGUAGE sql STABLE AS $$
  SELECT encode(sha256(convert_to(jsonb_build_array(
    e."id", e."type", e."hash",
    to_char(e."occurred_at", 'YYYY-MM-DD"T"HH24:MI:SS.MS'),
    e."payload"
  )::text, 'UTF8')), 'hex')
$$;

CREATE FUNCTION "events_raw_anotar_control"() RETURNS TRIGGER
LANGUAGE plpgsql AS $$
BEGIN
  NEW."control" := "events_raw_control"(NEW);
  RETURN NEW;
END
$$;

CREATE TRIGGER "events_raw_control_al_guardar"
BEFORE INSERT ON "events_raw"
FOR EACH ROW EXECUTE FUNCTION "events_raw_anotar_control"();

\set ON_ERROR_STOP on
-- Base de prueba con mucho cargado: 20.000 reportes y unas 60 veces los eventos.
-- Solo en una base que se pueda tirar. Se niega si no se llama «carga».
DO $$ BEGIN IF current_database() <> 'carga' THEN RAISE EXCEPTION 'esta base no se llama «carga»'; END IF; END $$;
INSERT INTO reportes(id, nodo_id, categoria, descripcion, estado, lat, lng, is_synthetic, hash, created_at, updated_at, subnodo_key, dominio, tipo, canal_ingreso, precision)
SELECT 'cg-' || g, r.nodo_id, r.categoria, r.descripcion, r.estado, r.lat + random() / 50, r.lng + random() / 50, false, 'cg-' || g,
  now() - random() * interval '200 days', now(), r.subnodo_key, r.dominio, r.tipo, r.canal_ingreso, r.precision
FROM generate_series(1, 20000) g
JOIN (SELECT *, row_number() OVER () n, count(*) OVER () c FROM reportes) r ON r.n = 1 + g % r.c;
INSERT INTO events_raw(id, type, payload, hash, occurred_at, ingested_at)
SELECT e.id || '-' || g, e.type, e.payload, e.hash || '-' || g, e.occurred_at, e.ingested_at FROM events_raw e, generate_series(1, 60) g;
ANALYZE;

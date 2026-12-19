-- Seed NODO-CAPITAL lote 4 NCAP-R2 (Ola 1, #1044 — conciliación
-- catálogo-base): Concepción y Trinidad. Decisión DH del 19-dic-2026:
-- «cargarlas con fuente» — las 2 áreas funcionales del lote 4 NCAP-R2 con
-- anclaje territorial propio (contrato packages/contracts/src/nodoCapital.ts,
-- SUBNODOS_CAPITAL_REGISTRO; lote 4 ratificado 2026-10-17, «6 entidades
-- distintas», traza #154 comment 6235922878) pasan del contrato a la tabla
-- subnodos. Las otras 2 áreas funcionales (centro_historico,
-- eje_universitario) siguen SOLO en contratos, siembra futura a decisión
-- DH; las áreas analíticas y centralidades nunca se siembran (regla de
-- modelado #154).
-- Patrón VIG-001: todo nace provisional hasta contraste UNIDE/Catastro
-- (ADR-035); assignment_status dh_directive (directiva DH 19-dic-2026).
-- Puntos lat/lng NULL honestos (R15/ADR-036): los puntos BAHRA/Georef están
-- A VERIFICAR para estas entidades urbanas — sin punto verificado no se
-- publica; el centroide del contrato es analítico, no punto público. La
-- ficha citada vive en el catálogo web hasta S1a (D-LR-2, spec
-- «una sola fuente» en docs/rediseno/).
-- Idempotencia: ON CONFLICT (key) DO NOTHING; sellos por hash único.

INSERT INTO subnodos (id, nodo_key, key, label, type, parent_key, boundary_status, assignment_status, zone, lat, lng, external_id, external_source, created_at, updated_at)
VALUES
  (gen_random_uuid()::text, 'capital', 'sj_capital_concepcion', 'Concepción & Pueblo Viejo', 'district', NULL, 'provisional', 'dh_directive', 'gran_san_juan', NULL, NULL, NULL, NULL, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z'),
  (gen_random_uuid()::text, 'capital', 'sj_capital_trinidad', 'Trinidad & Eje Sur Ferroviario', 'district', NULL, 'provisional', 'dh_directive', 'gran_san_juan', NULL, NULL, NULL, NULL, '2026-12-19T12:00:00Z', '2026-12-19T12:00:00Z')
ON CONFLICT (key) DO NOTHING;

-- Sellos subnodo.creado (patrón VIG-001: events_raw única fuente de verdad;
-- hash fijo 'seed-subnodo-<key>' → idempotencia; mismas 5 claves de payload
-- que el distrito Centro, sin PII). Source distintivo del lote 4 para
-- trazabilidad de la decisión DH.
INSERT INTO events_raw (id, type, payload, hash, occurred_at, ingested_at)
SELECT gen_random_uuid()::text, 'subnodo.creado',
       jsonb_build_object('nodo_key', s.nodo_key, 'key', s.key, 'type', s.type,
                          'parent_key', s.parent_key, 'source', 'seed-capital-lote4-dh'),
       'seed-subnodo-' || s.key, s.created_at, s.created_at
FROM subnodos s
WHERE s.key IN ('sj_capital_concepcion', 'sj_capital_trinidad')
ON CONFLICT (hash) DO NOTHING;

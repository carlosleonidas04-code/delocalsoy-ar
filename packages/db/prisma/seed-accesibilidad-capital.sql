-- Seed NODO-CAPITAL NCAP-R5 (#157, épica #152): capa inicial de accesibilidad
-- peatonal del nodo Capital + insumos del dashboard público. Análogo de
-- seed-vocabulario-capital.sql (NCAP-R1 #153). Decisiones ratificadas por
-- la DH (2026-11-05, «cascada NODO-CAPITAL»):
-- (1) tramos de vereda ANCLADOS a la capa sidewalks (los tramos LineString
--     siguen en sidewalks — sin duplicar geometría); la categoría nueva
--     tramo_priorizado registra los 18 tramos del anuncio municipal de
--     repavimentación del microcentro 2026 (fuente
--     repavimentacion_microcentro_2026, NCAP-R3 #155): 14 N-S + 4
--     perimetrales, estado declared — ANUNCIO ≠ OBRA: el estado por tramo
--     exige verificación municipal (R15); coordenadas ilustrativas dentro
--     del rectángulo anunciado, is_synthetic=true — jamás coordenada oficial;
-- (2) observaciones de accesibilidad (capa accessibility, NCAP-R1 #153):
--     cada registro con fecha (observado_at), método (fuente_label) y
--     estado de revisión — 6 observaciones seed sintéticas que ejercen el
--     workflow: pending (ingresada), community_validated (revisada),
--     verified (corroborada) y disputed (disputada — estado nuevo R5);
-- (3) el dashboard (GET /api/nodos/:key/accesibilidad) publica conteos CON
--     cobertura y fecha, NUNCA puntajes globales (R5/ADR-036).
-- R15/ADR-035: TODO feature es sintético/ilustrativo hasta validación.
-- Idempotencia: ON CONFLICT DO NOTHING por (nodo_id,code) de categorías e
-- (id) de features; sellos en events_raw por hash único (patrón seed-*).

-- ─── Categoría nueva: tramo_priorizado (capa sidewalks) ───
INSERT INTO categorias (id, nodo_id, code, label, capa_id)
VALUES
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'capital'), 'tramo_priorizado', 'Tramo de vereda priorizado (repavimentación anunciada)', (SELECT id FROM capas WHERE key = 'sidewalks' AND nodo_id = (SELECT id FROM nodos WHERE key = 'capital')))
ON CONFLICT (nodo_id, code) DO NOTHING;

-- Los ejemplos (is_synthetic) de este bloque están en seed-ejemplos.sql (7.9).


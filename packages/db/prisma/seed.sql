-- Seed territorial ADR-021 (CORE-002 T3, #65): Capital, Caucete, Iglesia.
-- Idempotente: INSERT ... SELECT ... WHERE NOT EXISTS por (nombre, provincia).
-- No usa ON CONFLICT porque (nombre, provincia) no tiene unique constraint —
-- el guard de duplicados es el NOT EXISTS. Re-ejecutar preserva activo.
-- Coordenadas referenciales de cabecera departamental (ajustables por la
-- Dirección Humana: son datos de dominio, no de implementación).
--
-- CORE-003 R2 (#83): vocabulario del demo federado (nodos/capas/categorias),
-- 1:1 con el vocabulario sintético v5.1 de apps/web/src/demo/syntheticData.js.
-- Idempotencia por claves únicas: nodos(key), capas(nodo_id,key),
-- categorias(nodo_id,code). Poblaciones: INDEC 2022 redondeado.
-- 7.9 carga inicial limpia (EV-368): las features y reportes de diseño
-- (is_synthetic = true, fuente «Ilustrativa · …») se siembran desde
-- seed-ejemplos.sql; este archivo queda solo con lugares.

INSERT INTO territorios (id, nombre, provincia, activo, geom)
SELECT gen_random_uuid()::text, 'Capital', 'San Juan', true,
       ST_SetSRID(ST_MakePoint(-68.5365, -31.5375), 4326)
WHERE NOT EXISTS (SELECT 1 FROM territorios WHERE nombre = 'Capital' AND provincia = 'San Juan');

-- D-C2-3 ratificada (21-dic-2026, opción A): el punto territorial de Caucete
-- pasa a ser el punto validado del nodo NODO-CAU R6 #145 (C1, PR #1094: a 0,556 km
-- del centroide lc; el anterior -67.5061, -31.3864 estaba a 79 km, sin calles en
-- 25 km). Idempotencia NOT EXISTS preservada: bases ya sembradas conservan el
-- punto anterior (seed INSERT-only); la corrección alcanza siembras nuevas.
INSERT INTO territorios (id, nombre, provincia, activo, geom)
SELECT gen_random_uuid()::text, 'Caucete', 'San Juan', true,
       ST_SetSRID(ST_MakePoint(-68.282, -31.651), 4326)
WHERE NOT EXISTS (SELECT 1 FROM territorios WHERE nombre = 'Caucete' AND provincia = 'San Juan');

INSERT INTO territorios (id, nombre, provincia, activo, geom)
SELECT gen_random_uuid()::text, 'Iglesia', 'San Juan', true,
       ST_SetSRID(ST_MakePoint(-69.1626, -29.6018), 4326)
WHERE NOT EXISTS (SELECT 1 FROM territorios WHERE nombre = 'Iglesia' AND provincia = 'San Juan');

-- ─── CORE-003 (#83): nodos federados del vocabulario v5.1 ───

INSERT INTO nodos (id, key, nombre, subtitle, foco, centro_lat, centro_lng, poblacion, activo)
VALUES
  (gen_random_uuid()::text, 'capital', 'Capital', 'Centro–Cívico–Desamparados', 'Comercio y espacio público', -31.537, -68.522, 115390, true),
  -- NODO-CAU R6 (#145, épica #137): centro del nodo caucete corregido al centroide de
  -- la localidad censal Caucete (Georef/INDEC -31.6515, -68.2820); antes -31.383, -68.281 (~30 km al sur).
  (gen_random_uuid()::text, 'caucete', 'Caucete', 'Departamento', 'Educación, salud y comunidad', -31.651, -68.282, 44000, true),
  -- Centro de iglesia ratificado por la DH el 21-dic-2026 (estilo NODO-CAU R6 #145):
  -- centroide de la lc «Iglesia - Bella Vista» del dataset (id 70049030,
  -- -30.421347, -69.229269; método C1, PR #1094). El punto anterior (-31.206, -68.866)
  -- estaba a 93,5 km del centroide y a 29,93 km de la calle más cercana del recorte.
  (gen_random_uuid()::text, 'iglesia', 'Iglesia', 'Departamento', 'Producción y turismo', -30.4213, -69.2293, 8800, true)
ON CONFLICT (key) DO NOTHING;

-- Población de Capital: Censo 2022 (115.390), citado en el PEC 2026, p. 13.
-- El INSERT no toca una base ya sembrada; esto corrige solo el valor anterior.
UPDATE nodos SET poblacion = 115390 WHERE key = 'capital' AND poblacion = 115000;

-- ─── Capas por nodo (catálogo explícito, no inferible en frontend) ───
-- NODO-CAU R1 (#141, épica #137): vocabulario v6 de caucete — hydrology/seismic_risk/
-- public_space/accessibility/sustainability. Hydrology declara LineString (misma semántica que
-- irrigation_channels de Capital); features v1 = puntos de tramo crítico (decisión #140, opción B).

INSERT INTO capas (id, nodo_id, key, nombre, dominio, geometria, default_on)
VALUES
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'capital'), 'commerce', 'Comercio y servicios', 'assets', 'Point', true),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'capital'), 'public_space', 'Espacio público', 'public_space', 'Point', true),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'capital'), 'public_lighting', 'Iluminación pública', 'problems', 'Point', false),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'capital'), 'trees', 'Arbolado', 'assets', 'Point', false),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'capital'), 'sidewalks', 'Veredas y rampas', 'problems', 'LineString', false),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'capital'), 'irrigation_channels', 'Acequias y canales', 'assets', 'LineString', false),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'health_facilities', 'Salud', 'health', 'Point', true),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'education', 'Educación', 'community', 'Point', true),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'community_spaces', 'Espacios y recursos comunitarios', 'community', 'Point', true),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'resilience_points', 'Puntos de resiliencia', 'health', 'Point', false),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'community_resources', 'Agua y recursos básicos', 'community', 'Point', false),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'hydrology', 'Hidrología: canales, acequias y drenaje', 'assets', 'LineString', true),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'seismic_risk', 'Riesgo sísmico y puntos de encuentro', 'health', 'Point', true),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'public_space', 'Espacio público y mejora del común', 'public_space', 'Point', true),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'accessibility', 'Accesibilidad: veredas, rampas y transporte', 'problems', 'Point', false),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'sustainability', 'Sustentabilidad: agua, arbolado, energía y residuos', 'community', 'Point', false),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'iglesia'), 'productive_units', 'Producción y servicios (olivícola, semillas, frutos secos, frutales, hortalizas)', 'production', 'Point', true),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'iglesia'), 'rural_services', 'Caminos rurales y senderos', 'problems', 'LineString', true),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'iglesia'), 'tourism_resources', 'Turismo y patrimonio', 'tourism', 'Point', true)
ON CONFLICT (nodo_id, key) DO NOTHING;

-- ─── Categorías de reporte por nodo (vocabulario local v5.1) ───

INSERT INTO categorias (id, nodo_id, code, label, capa_id)
VALUES
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'capital'), 'insufficient_lighting', 'Iluminación insuficiente', (SELECT id FROM capas WHERE key = 'public_lighting' AND nodo_id = (SELECT id FROM nodos WHERE key = 'capital'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'capital'), 'broken_lamp', 'Luminaria averiada', (SELECT id FROM capas WHERE key = 'public_lighting' AND nodo_id = (SELECT id FROM nodos WHERE key = 'capital'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'capital'), 'dark_corridor', 'Corredor oscuro', (SELECT id FROM capas WHERE key = 'public_lighting' AND nodo_id = (SELECT id FROM nodos WHERE key = 'capital'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'capital'), 'damaged_sidewalk', 'Vereda dañada', (SELECT id FROM capas WHERE key = 'sidewalks' AND nodo_id = (SELECT id FROM nodos WHERE key = 'capital'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'capital'), 'at_risk_tree', 'Árbol en riesgo', (SELECT id FROM capas WHERE key = 'trees' AND nodo_id = (SELECT id FROM nodos WHERE key = 'capital'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'capital'), 'obstructed_channel', 'Acequia obstruida', (SELECT id FROM capas WHERE key = 'irrigation_channels' AND nodo_id = (SELECT id FROM nodos WHERE key = 'capital'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'capital'), 'inactive_business', 'Comercio sin actividad', (SELECT id FROM capas WHERE key = 'commerce' AND nodo_id = (SELECT id FROM nodos WHERE key = 'capital'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'capital'), 'damaged_public_furniture', 'Mobiliario público dañado', (SELECT id FROM capas WHERE key = 'public_space' AND nodo_id = (SELECT id FROM nodos WHERE key = 'capital'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'no_transport', 'Sin transporte al centro de salud', (SELECT id FROM capas WHERE key = 'health_facilities' AND nodo_id = (SELECT id FROM nodos WHERE key = 'caucete'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'long_distance', 'Distancia excesiva', (SELECT id FROM capas WHERE key = 'health_facilities' AND nodo_id = (SELECT id FROM nodos WHERE key = 'caucete'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'blocked_road', 'Camino bloqueado', (SELECT id FROM capas WHERE key = 'resilience_points' AND nodo_id = (SELECT id FROM nodos WHERE key = 'caucete'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'missing_meeting_point', 'Falta punto de encuentro', (SELECT id FROM capas WHERE key = 'resilience_points' AND nodo_id = (SELECT id FROM nodos WHERE key = 'caucete'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'water_quality_issue', 'Problema de calidad de agua', (SELECT id FROM capas WHERE key = 'community_resources' AND nodo_id = (SELECT id FROM nodos WHERE key = 'caucete'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'school_access_issue', 'Problema de acceso a escuela', (SELECT id FROM capas WHERE key = 'education' AND nodo_id = (SELECT id FROM nodos WHERE key = 'caucete'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'closed_community_space', 'Espacio comunitario cerrado', (SELECT id FROM capas WHERE key = 'community_spaces' AND nodo_id = (SELECT id FROM nodos WHERE key = 'caucete'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'obstructed_channel', 'Acequia o canal obstruido', (SELECT id FROM capas WHERE key = 'hydrology' AND nodo_id = (SELECT id FROM nodos WHERE key = 'caucete'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'flood_risk', 'Riesgo hídrico o anegamiento', (SELECT id FROM capas WHERE key = 'hydrology' AND nodo_id = (SELECT id FROM nodos WHERE key = 'caucete'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'unsafe_building', 'Edificación no sismorresistente', (SELECT id FROM capas WHERE key = 'seismic_risk' AND nodo_id = (SELECT id FROM nodos WHERE key = 'caucete'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'blocked_evacuation_route', 'Ruta de evacuación obstruida', (SELECT id FROM capas WHERE key = 'seismic_risk' AND nodo_id = (SELECT id FROM nodos WHERE key = 'caucete'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'damaged_public_space', 'Espacio público dañado', (SELECT id FROM capas WHERE key = 'public_space' AND nodo_id = (SELECT id FROM nodos WHERE key = 'caucete'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'abandoned_public_space', 'Espacio público en desuso', (SELECT id FROM capas WHERE key = 'public_space' AND nodo_id = (SELECT id FROM nodos WHERE key = 'caucete'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'missing_ramp', 'Falta rampa de accesibilidad', (SELECT id FROM capas WHERE key = 'accessibility' AND nodo_id = (SELECT id FROM nodos WHERE key = 'caucete'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'damaged_sidewalk', 'Vereda dañada', (SELECT id FROM capas WHERE key = 'accessibility' AND nodo_id = (SELECT id FROM nodos WHERE key = 'caucete'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'water_waste', 'Pérdida o desperdicio de agua', (SELECT id FROM capas WHERE key = 'sustainability' AND nodo_id = (SELECT id FROM nodos WHERE key = 'caucete'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'caucete'), 'missing_shade_trees', 'Falta de arbolado y sombra', (SELECT id FROM capas WHERE key = 'sustainability' AND nodo_id = (SELECT id FROM nodos WHERE key = 'caucete'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'iglesia'), 'damaged_road', 'Camino rural dañado', (SELECT id FROM capas WHERE key = 'rural_services' AND nodo_id = (SELECT id FROM nodos WHERE key = 'iglesia'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'iglesia'), 'blocked_trail', 'Sendero obstruido o dañado', (SELECT id FROM capas WHERE key = 'rural_services' AND nodo_id = (SELECT id FROM nodos WHERE key = 'iglesia'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'iglesia'), 'water_shortage', 'Escasez de agua para producción', (SELECT id FROM capas WHERE key = 'productive_units' AND nodo_id = (SELECT id FROM nodos WHERE key = 'iglesia'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'iglesia'), 'pest_outbreak', 'Plaga en cultivo', (SELECT id FROM capas WHERE key = 'productive_units' AND nodo_id = (SELECT id FROM nodos WHERE key = 'iglesia'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'iglesia'), 'prod_semillas', 'Producción: Semillas (ajo/cebolla)', (SELECT id FROM capas WHERE key = 'productive_units' AND nodo_id = (SELECT id FROM nodos WHERE key = 'iglesia'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'iglesia'), 'prod_frutos_secos', 'Producción: Frutos secos (nogales)', (SELECT id FROM capas WHERE key = 'productive_units' AND nodo_id = (SELECT id FROM nodos WHERE key = 'iglesia'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'iglesia'), 'prod_frutales', 'Producción: Frutales', (SELECT id FROM capas WHERE key = 'productive_units' AND nodo_id = (SELECT id FROM nodos WHERE key = 'iglesia'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'iglesia'), 'prod_hortalizas', 'Producción: Hortalizas', (SELECT id FROM capas WHERE key = 'productive_units' AND nodo_id = (SELECT id FROM nodos WHERE key = 'iglesia'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'iglesia'), 'missing_signal', 'Señalización turística faltante', (SELECT id FROM capas WHERE key = 'tourism_resources' AND nodo_id = (SELECT id FROM nodos WHERE key = 'iglesia'))),
  (gen_random_uuid()::text, (SELECT id FROM nodos WHERE key = 'iglesia'), 'damaged_heritage', 'Patrimonio en riesgo', (SELECT id FROM capas WHERE key = 'tourism_resources' AND nodo_id = (SELECT id FROM nodos WHERE key = 'iglesia')))
ON CONFLICT (nodo_id, code) DO NOTHING;

-- 7.9 carga inicial limpia (EV-368): los datos de ejemplo (features y
-- reportes is_synthetic) viven en seed-ejemplos.sql; db:seed los siembra
-- (pruebas y demo) y db:seed:limpia los salta para producción.

-- Seed WP-0.9 (plan de lanzamiento #1107): piso común de categorías de reporte
-- para los 19 departamentos.
--
-- Qué faltaba (recorrido de la alfa con la API real, 22-dic-2026):
-- - 16 departamentos no tenían ninguna categoría: no se podía reportar.
-- - De los tres ejemplos que el protocolo de la alfa lee en voz alta («una luz
--   apagada, una vereda rota, un bache»), Capital no tenía el bache y Caucete
--   no tenía ni el bache ni la luz.
-- - «Otra» mandaba texto libre y la API lo rechaza siempre, porque valida la
--   categoría contra este vocabulario.
--
-- Nada de esto se inventa: los 14 nombres del piso ya están ratificados en
-- Capital, Caucete o Iglesia y se copian tal cual. Lo único nuevo es «Otro
-- problema», que además deja ver qué categorías faltan.
--
-- - Los 16 departamentos sin vocabulario reciben el piso completo. No tienen
--   capas todavía, así que la categoría nace sin capa (capa_id NULL).
-- - Capital y Caucete reciben solo lo que no tenían. Las excepciones están
--   escritas abajo, con el equivalente que ya existe.
-- - Iglesia ya tiene 52 categorías propias: recibe solo «Otro problema».
-- Idempotencia: ON CONFLICT (nodo_id, code) DO NOTHING, sin tocar lo que hay.

INSERT INTO categorias (id, nodo_id, code, label, capa_id)
SELECT gen_random_uuid()::text, n.id, b.code, b.label,
       (SELECT c.id FROM capas c
         WHERE c.nodo_id = n.id AND c.key IN (b.capa, 'public_space')
         ORDER BY (c.key = b.capa) DESC
         LIMIT 1)
FROM nodos n
CROSS JOIN (VALUES
  -- code, nombre ya ratificado, capa preferida, de dónde sale el nombre
  ('broken_lamp',              'Luminaria averiada',                              'public_lighting'),     -- Capital
  ('insufficient_lighting',    'Iluminación insuficiente',                        'public_lighting'),     -- Capital
  ('damaged_sidewalk',         'Vereda dañada',                                   'sidewalks'),           -- Capital y Caucete
  ('obstructed_sidewalk',      'Vereda obstruida o intransitable',                'accessibility'),       -- Capital
  ('missing_ramp',             'Falta rampa de accesibilidad',                    'accessibility'),       -- Capital y Caucete
  ('unsafe_crossing',          'Cruce peatonal inseguro',                         'accessibility'),       -- Capital
  ('at_risk_tree',             'Árbol en riesgo',                                 'sustainability'),      -- Capital
  ('damaged_public_furniture', 'Mobiliario público dañado',                       'public_space'),        -- Capital
  ('obstructed_channel',       'Acequia o canal obstruido',                       'hydrology'),           -- Caucete
  ('urban_surface',            'Calle urbana deteriorada (baches, fisuras)',      'public_space'),        -- Iglesia
  ('damaged_road',             'Camino rural dañado',                             'public_space'),        -- Iglesia
  ('waste_dumping',            'Microbasural o residuos abandonados',             'public_space'),        -- Iglesia
  ('drinking_water_issue',     'Agua potable: corte, calidad o presión',          'public_space'),        -- Iglesia
  ('sewer_drainage',           'Cloacas o drenaje: desborde o desagüe tapado',    'hydrology'),           -- Iglesia
  ('other_problem',            'Otro problema',                                   'public_space')         -- nuevo
) AS b (code, label, capa)
WHERE n.key IN (
    'albardon', 'angaco', 'calingasta', 'capital', 'caucete', 'chimbas', 'iglesia', 'jachal',
    'nueve_de_julio', 'pocito', 'rawson', 'rivadavia', 'san_martin', 'santa_lucia', 'sarmiento',
    'ullum', 'valle_fertil', 'veinticinco_de_mayo', 'zonda'
  )
  AND (n.key <> 'iglesia' OR b.code = 'other_problem')
  AND (n.key, b.code) NOT IN (
    ('capital', 'damaged_road'),              -- departamento urbano, sin caminos rurales
    ('caucete', 'damaged_public_furniture'),  -- ya tiene «Espacio público dañado»
    ('caucete', 'drinking_water_issue')       -- ya tiene «Problema de calidad de agua»
  )
ON CONFLICT (nodo_id, code) DO NOTHING;

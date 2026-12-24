-- Seed WP-0.12 (plan de lanzamiento #1107): el centro de cada departamento es
-- su cabecera, con la coordenada oficial que ya está cargada.
--
-- Qué fallaba: seed-subnodos-expansion.sql cargó 16 centros «aproximados, a
-- verificar». Comparados con los lugares de la misma base, varios caían lejos
-- de todo: 25 de Mayo a 28 km del lugar registrado más cercano, 9 de Julio a
-- 18, Ullum a 16, Calingasta a 14 y Rawson a 8. Un mapa que abre ahí no le
-- sirve a nadie, y al reportar hay que marcar el punto en el mapa.
--
-- Criterio: el mismo que la DH ratificó para Caucete (NODO-CAU R6, #145) y para
-- Iglesia (21-dic-2026): el centroide Georef/INDEC de la localidad cabecera. No
-- se escribe ninguna coordenada nueva: se copia la fila de subnodos que ya la
-- trae, buscada por su código oficial.
--
-- - Capital, Caucete e Iglesia no se tocan (la vista calles_por_nodo mide desde
--   esos tres centros).
-- - San Martín: el catálogo lo describe con «localidades de igual jerarquía».
--   Se usa la que lleva el nombre del departamento, que además queda entre las
--   demás; no la vuelve más importante.
-- Idempotencia: UPDATE con valor fijo por código.

UPDATE nodos n
   SET centro_lat = s.lat,
       centro_lng = s.lng
  FROM (VALUES
    ('albardon',            '70007020'),  -- Villa Albardón (Villa General San Martín)
    ('angaco',              '70014020'),  -- Villa El Salvador
    ('calingasta',          '70021030'),  -- Tamberías
    ('chimbas',             '70042010'),  -- Chimbas
    ('jachal',              '70056080'),  -- San José de Jáchal
    ('nueve_de_julio',      '70063040'),  -- Villa Nueve de Julio
    ('pocito',              '70070040'),  -- Villa Aberastain
    ('rawson',              '70077010'),  -- Villa Krause
    ('rivadavia',           '70084010'),  -- Rivadavia
    ('san_martin',          '70091070'),  -- Villa San Martín
    ('santa_lucia',         '70098010'),  -- Santa Lucía
    ('sarmiento',           '70105100'),  -- Villa Media Agua
    ('ullum',               '70112010'),  -- Villa Ibáñez
    ('valle_fertil',        '70119060'),  -- Villa San Agustín
    ('veinticinco_de_mayo', '70126050'),  -- Villa Santa Rosa
    ('zonda',               '70133010')   -- Villa Basilio Nievas
  ) AS cabecera (nodo_key, codigo)
  JOIN subnodos s
    ON s.nodo_key = cabecera.nodo_key
   AND s.external_id = cabecera.codigo
   AND s.external_source = 'georef'
   AND s.lat IS NOT NULL
   AND s.lng IS NOT NULL
 WHERE n.key = cabecera.nodo_key;

-- Red de puntos georreferenciados de San Juan · tanda 1 (mandato DH
-- 25-dic-2026: «cargar distintas referencias de GEOSanJuan para ir armando
-- una red de puntos georreferenciados en San Juan», destino el repo, mix
-- inicial; dossier red-puntos-georreferenciados-sanjuan). Veredicto DH al
-- firmar el dossier: tabla nueva + coordenadas SOLO de fuentes libres.
--
-- Por qué no van coordenadas de GEOSanJuan: sus Términos y Condiciones
-- (23-06-2022) prohíben «la descarga masiva o interactiva por cualquier
-- medio de los datos de las ubicaciones y su posterior utilización con
-- cualquier fin», permiten coordenadas solo «de ubicaciones en particular»
-- citando la fuente, y su robots.txt bloquea los bots de IA. El directorio
-- queda como referencia documentada (sus listados públicos por categoría
-- dicen qué existe, enlazados en docs/georef/PUNTOS_REFERENCIA_TANDA1.md).
--
-- Tanda 1: 13 puntos notables verificados UNO POR UNO contra Wikipedia el
-- 25-dic-2026 (línea de coordenadas del artículo, conversión DMS→decimal,
-- 6 decimales). Sanity del método: Plaza 25 de Mayo, Wikipedia
-- (-31.536944, -68.525000) y ficha GEOSanJuan (-31.53722217,
-- -68.52508283) caen a ~35 m.
--
--  * external_source = wikipedia_es (mismo vocabulario que subnodos).
--  * external_id = título del artículo citado; fuente_url = R15 por punto.
--  * Los 19 departamentos NO van: ya tienen centro oficial ratificado
--    (seed-centros-departamentos.sql, WP-0.12) y no se pisan.
--  * Sin sellos nuevos, como seed-subnodos-puntos-geosanjuan.sql: la tabla
--    aún no tiene pantalla ni API que la lea (capas del Mapa, futuro PR).
--  * Idempotencia: ON CONFLICT (key) DO NOTHING.
--  * Tanda 2 declarada (aeropuerto, Punta Negra, Los Caracoles, UNSJ,
--    estadios, Pismanta, teatro, Casa de Gobierno, Santo Domingo, museo
--    Graffigna): sin coordenada verificada, no va (R15/ADR-036).

INSERT INTO puntos_referencia (id, key, nombre, tipo, nodo_key, lat, lng, external_source, external_id, fuente_url, nota, created_at, updated_at)
VALUES
  (gen_random_uuid()::text, 'pr_capital_plaza_25_de_mayo', 'Plaza 25 de Mayo', 'espacio_verde', 'capital', -31.536944, -68.525000, 'wikipedia_es', 'Plaza 25 de Mayo (San Juan)', 'https://es.wikipedia.org/wiki/Plaza_25_de_Mayo_(San_Juan)', NULL, '2026-12-25T21:00:00Z', '2026-12-25T21:00:00Z'),
  (gen_random_uuid()::text, 'pr_capital_parque_de_mayo', 'Parque de Mayo', 'espacio_verde', 'capital', -31.533056, -68.540833, 'wikipedia_es', 'Parque de Mayo (San Juan)', 'https://es.wikipedia.org/wiki/Parque_de_Mayo_(San_Juan)', NULL, '2026-12-25T21:00:00Z', '2026-12-25T21:00:00Z'),
  (gen_random_uuid()::text, 'pr_capital_centro_civico', 'Centro cívico de San Juan', 'organismo_publico', 'capital', -31.536667, -68.537500, 'wikipedia_es', 'Centro cívico de San Juan', 'https://es.wikipedia.org/wiki/Centro_C%C3%ADvico_de_San_Juan', NULL, '2026-12-25T21:00:00Z', '2026-12-25T21:00:00Z'),
  (gen_random_uuid()::text, 'pr_capital_hospital_rawson', 'Hospital Dr. Guillermo Rawson', 'salud', 'capital', -31.539444, -68.513056, 'wikipedia_es', 'Hospital Rawson', 'https://es.wikipedia.org/wiki/Hospital_Rawson', NULL, '2026-12-25T21:00:00Z', '2026-12-25T21:00:00Z'),
  (gen_random_uuid()::text, 'pr_capital_hospital_marcial_quiroga', 'Hospital Marcial Quiroga', 'salud', 'rivadavia', -31.530000, -68.595833, 'wikipedia_es', 'Hospital Marcial Quiroga', 'https://es.wikipedia.org/wiki/Hospital_Marcial_Quiroga', 'El punto cae en Rivadavia, a 2,6 km de Capital, según los límites del IGN (control del 26-dic-2026)', '2026-12-25T21:00:00Z', '2026-12-25T21:00:00Z'),
  (gen_random_uuid()::text, 'pr_ullum_represa_ullum', 'Represa Ullum (Embalse Quebrada de Ullum)', 'energia', 'ullum', -31.466667, -68.666667, 'wikipedia_es', 'Represa Ullum', 'https://es.wikipedia.org/wiki/Embalse_Quebrada_de_Ullum', NULL, '2026-12-25T21:00:00Z', '2026-12-25T21:00:00Z'),
  (gen_random_uuid()::text, 'pr_valle_fertil_ischigualasto', 'Parque provincial Ischigualasto (Valle de la Luna)', 'area_protegida', 'valle_fertil', -30.116667, -67.911944, 'wikipedia_es', 'Ischigualasto', 'https://es.wikipedia.org/wiki/Ischigualasto', 'Wikipedia lo nombra en Valle Fértil e Iglesia; el punto es del parque', '2026-12-25T21:00:00Z', '2026-12-25T21:00:00Z'),
  (gen_random_uuid()::text, 'pr_jachal_embalse_cuesta_del_viento', 'Embalse Cuesta del Viento', 'energia', 'iglesia', -30.183333, -69.066667, 'wikipedia_es', 'Embalse Cuesta del Viento', 'https://es.wikipedia.org/wiki/Embalse_Cuesta_del_Viento', 'El punto cae en Iglesia según los límites del IGN (control del 26-dic-2026)', '2026-12-25T21:00:00Z', '2026-12-25T21:00:00Z'),
  (gen_random_uuid()::text, 'pr_calingasta_casleo', 'Complejo astronómico El Leoncito (CASLEO)', 'ciencia', 'calingasta', -31.798611, -69.295556, 'wikipedia_es', 'Complejo astronómico El Leoncito', 'https://es.wikipedia.org/wiki/Complejo_Astron%C3%B3mico_El_Leoncito', NULL, '2026-12-25T21:00:00Z', '2026-12-25T21:00:00Z'),
  (gen_random_uuid()::text, 'pr_calingasta_cerro_mercedario', 'Cerro Mercedario', 'accidente_geografico', 'calingasta', -31.978889, -70.112778, 'wikipedia_es', 'Cerro Mercedario', 'https://es.wikipedia.org/wiki/Cerro_Mercedario', NULL, '2026-12-25T21:00:00Z', '2026-12-25T21:00:00Z'),
  (gen_random_uuid()::text, 'pr_zonda_quebrada_de_zonda', 'Quebrada de Zonda', 'accidente_geografico', 'zonda', -31.555833, -68.692778, 'wikipedia_es', 'Quebrada de Zonda', 'https://es.wikipedia.org/wiki/Quebrada_de_Zonda', 'Wikipedia la nombra en Zonda y Rivadavia', '2026-12-25T21:00:00Z', '2026-12-25T21:00:00Z'),
  (gen_random_uuid()::text, 'pr_caucete_oratorio_difunta_correa', 'Oratorio de la Difunta Correa', 'culto', 'caucete', -31.735000, -67.981667, 'wikipedia_es', 'Oratorio de la Difunta Correa', 'https://es.wikipedia.org/wiki/Oratorio_de_la_Difunta_Correa', NULL, '2026-12-25T21:00:00Z', '2026-12-25T21:00:00Z'),
  (gen_random_uuid()::text, 'pr_caucete_vallecito', 'Vallecito (santuario de la Difunta Correa)', 'culto', 'caucete', -31.738611, -67.987222, 'wikipedia_es', 'Vallecito', 'https://es.wikipedia.org/wiki/Vallecito', NULL, '2026-12-25T21:00:00Z', '2026-12-25T21:00:00Z')
ON CONFLICT (key) DO NOTHING;

-- Corrección del 26-dic-2026: dos puntos tenían mal el departamento. La key no
-- cambia (es un identificador estable, aunque nombre al departamento anterior).
-- El INSERT no toca una base ya sembrada; esto corrige solo el valor anterior.
UPDATE puntos_referencia
   SET nodo_key = 'rivadavia', nota = 'El punto cae en Rivadavia, a 2,6 km de Capital, según los límites del IGN (control del 26-dic-2026)', updated_at = '2026-12-26T12:00:00Z'
 WHERE key = 'pr_capital_hospital_marcial_quiroga' AND nodo_key = 'capital';
UPDATE puntos_referencia
   SET nodo_key = 'iglesia', nota = 'El punto cae en Iglesia según los límites del IGN (control del 26-dic-2026)', updated_at = '2026-12-26T12:00:00Z'
 WHERE key = 'pr_jachal_embalse_cuesta_del_viento' AND nodo_key = 'jachal';

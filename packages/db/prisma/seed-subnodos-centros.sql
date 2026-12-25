-- Centro de 14 de los 39 lugares que no tenían punto. Sin él, un comercio que no
-- publica el suyo no aparece al buscar por recuadro (lib/punto-publico.ts).
--
--  1. Siete lugares con punto oficial: BAHRA, capa ign:localidad_bahra del WFS
--     del IGN, consultada el 25-dic-2026. BAHRA llama «Iglesia» a Villa Iglesia.
--     Centro (Capital) lleva el punto de la ciudad de San Juan, no uno del distrito:
--     el promedio de sus dos barrios caía a 1,4 km del microcentro.
--     Reemplaza dos veredictos de la EV-223, que los dejaban en NULL por no tener
--     punto publicado: D3 (Barrio Justo P. Castro IV) y D6 (distritos de Iglesia).
--  2. Siete distritos sin registro en BAHRA: el promedio de los puntos de sus
--     barrios. Es una aproximación, no un centro oficial ni un límite; por eso
--     external_source dice 'promedio_barrios' y external_id queda en NULL.
--  * Los otros 25 siguen en NULL (R15). Tres tienen un motivo propio:
--    Angualasto, por el resguardo del Pucará (ADR-036, Ley 25.743); Alto de Sierra
--    de Santa Lucía, por veredicto de la DH (EV-225); y Tierra Adentro, porque su
--    registro BAHRA figura en Albardón y acá es de 9 de Julio.
--  * Idempotente: solo toca filas sin punto. Va después de
--    seed-subnodos-puntos-geosanjuan.sql. Sin sellos nuevos, como ese seed.

UPDATE subnodos AS s
SET lat = v.lat, lng = v.lng, external_source = 'bahra', external_id = v.registro, updated_at = now()
FROM (VALUES
  ('sj_capital_centro', -31.537259, -68.525017, '70028010'),
  ('sj_caucete_b_barrio_justo_p_castro_iv', -31.627937, -68.302070, '70035015'),
  ('sj_iglesia_bella_vista', -30.431907, -69.246555, '70049020'),
  ('sj_iglesia_las_flores', -30.322485, -69.204301, '70049040'),
  ('sj_iglesia_rodeo', -30.210159, -69.131594, '70049060'),
  ('sj_iglesia_tudcum', -30.188156, -69.270739, '70049070'),
  ('sj_iglesia_villa_iglesia', -30.411057, -69.223702, '70049030')
) AS v(key, lat, lng, registro)
WHERE s.key = v.key AND s.lat IS NULL AND s.lng IS NULL AND s.external_source IS NULL;

UPDATE subnodos AS s
SET lat = b.lat, lng = b.lng, external_source = 'promedio_barrios', updated_at = now()
FROM (
  SELECT parent_key, round(avg(lat)::numeric, 6)::float8 AS lat, round(avg(lng)::numeric, 6)::float8 AS lng
  FROM subnodos
  WHERE type = 'barrio' AND external_source = 'geosanjuan'
  GROUP BY parent_key
) AS b
WHERE b.parent_key = s.key AND s.type = 'district'
  AND s.key NOT IN ('sj_iglesia_angualasto', 'sj_santa_lucia_alto_de_sierra')
  AND s.lat IS NULL AND s.lng IS NULL AND s.external_source IS NULL;

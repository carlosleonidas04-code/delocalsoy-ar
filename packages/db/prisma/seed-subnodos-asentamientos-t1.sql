-- Seed Tanda 1 hiperlocalidad — Asentamientos oficiales Georef provincia 70 (mandato DH 15/12/2026).
-- Fuente de verdad: dump /asentamientos?provincia=70&max=1000 pegado por la DH (282 registros,
-- todos con id BAHRA + centroide). Cruce contra las 302 claves ratificadas: 255 coincidencias,
-- 21 detecciones. VEREDICTOS DH Tanda 1 (canvas asentamientos-hiperlocalidad-tanda1):
--  D1 RATIFICADO: 10 parajes nuevos (8 Caucete + Villa Corral + Adán Quiroga) con parent
--     nearest_district_provisional e id/centroide oficiales.
--  D2 RATIFICADO: Las Liebres (70035A05, 64,1 km del distrito más cercano) → parent NULL,
--     hijo directo del nodo, zona travesía (regla >55 km, patrón Tanda 2).
--  D3 RATIFICADO: Barrio Justo P. Castro IV (70035015) tipo 'barrio', parent sj_caucete_ciudad
--     (localidad más cercana, ~3,3 km), lat/lng NULL (ADR-036, coherente con los 32 barrios AMSJ).
--  D4 RATIFICADO: La Falda (7005606002, solo Entidad censal) queda FUERA del vocabulario
--     hasta que exista como Localidad simple. NADA se inventa (R15).
--  D5 RATIFICADO: alias oficiales documentados (sin altas): Iglesia 70049030=sj_iglesia_villa_iglesia;
--     9 de Julio 70063040=sj_nueve_de_julio_9_de_julio; Villa Bolaños (Médano de Oro) 70077020=
--     sj_rawson_medano_de_oro (etiqueta pública DH 14/12); Villa General San Martín - Campo Afuera
--     70007020=sj_albardon_villa_albardon (patrón #1017); Rawson 70077010=sj_rawson_rawson;
--     Tierra Adentro paraje de Albardón 70007A05 = MISMO id que el distrito de 9 de Julio
--     (cruz dh_directive CONFIRMADO por el dump: NO se enriquece para preservar external_source='bahra').
--  D6 RATIFICADO: enriquecimiento de 245 entidades matcheadas con external_id + centroide
--     oficial external_source='georef' (upgrade wikipedia_es→georef, patrón #1017). Excluidas:
--     Tierra Adentro (cruz bahra), las 7 filas solo-Entidad censal (ids de 10 dígitos; los
--     barrios conservan su NULL de ADR-036) y toda clave _b_.
-- Idempotencia: ON CONFLICT DO NOTHING (patrón VIG-001 / NODO-CAU R6 / expansión 19 nodos).

INSERT INTO subnodos (id, nodo_key, key, label, type, parent_key, boundary_status, assignment_status, zone, lat, lng, external_id, external_source, created_at, updated_at)
VALUES
  (gen_random_uuid()::text, 'caucete', 'sj_caucete_p_pozo_de_los_algarrobos', 'Pozo de los Algarrobos', 'paraje', 'sj_caucete_pie_de_palo', 'provisional', 'nearest_district_provisional', 'valle_de_tulum', -31.678578, -68.232786, '70035A07', 'georef', '2026-12-15T12:00:00Z', '2026-12-15T12:00:00Z'),
  (gen_random_uuid()::text, 'caucete', 'sj_caucete_p_la_puntilla', 'La Puntilla', 'paraje', 'sj_caucete_las_talas_los_medanos', 'provisional', 'nearest_district_provisional', 'valle_de_tulum', -31.590228, -68.306052, '70035A02', 'georef', '2026-12-15T12:00:00Z', '2026-12-15T12:00:00Z'),
  (gen_random_uuid()::text, 'caucete', 'sj_caucete_p_divisoria', 'Divisoria', 'paraje', 'sj_caucete_el_rincon', 'provisional', 'nearest_district_provisional', 'valle_de_tulum', -31.703645, -68.284791, '70035A00', 'georef', '2026-12-15T12:00:00Z', '2026-12-15T12:00:00Z'),
  (gen_random_uuid()::text, 'caucete', 'sj_caucete_p_guayamas', 'Guayamas', 'paraje', 'sj_caucete_pie_de_palo', 'provisional', 'nearest_district_provisional', 'valle_de_tulum', -31.719413, -68.133696, '70035A01', 'georef', '2026-12-15T12:00:00Z', '2026-12-15T12:00:00Z'),
  (gen_random_uuid()::text, 'caucete', 'sj_caucete_p_laguna_seca', 'Laguna Seca', 'paraje', 'sj_caucete_bermejo', 'provisional', 'nearest_district_provisional', 'valle_de_tulum', -31.576937, -67.525664, '70035A03', 'georef', '2026-12-15T12:00:00Z', '2026-12-15T12:00:00Z'),
  (gen_random_uuid()::text, 'caucete', 'sj_caucete_p_nikizanga', 'Nikizanga', 'paraje', 'sj_caucete_bermejo', 'provisional', 'nearest_district_provisional', 'valle_de_tulum', -31.681366, -67.800263, '70035A06', 'georef', '2026-12-15T12:00:00Z', '2026-12-15T12:00:00Z'),
  (gen_random_uuid()::text, 'caucete', 'sj_caucete_p_las_chacras', 'Las Chacras', 'paraje', 'sj_caucete_marayes', 'provisional', 'nearest_district_provisional', 'valle_de_tulum', -31.279984, -67.527561, '70035A04', 'georef', '2026-12-15T12:00:00Z', '2026-12-15T12:00:00Z'),
  (gen_random_uuid()::text, 'caucete', 'sj_caucete_p_las_liebres', 'Las Liebres', 'paraje', NULL, 'provisional', 'unverified', 'travesia', -31.888588, -66.893482, '70035A05', 'georef', '2026-12-15T12:00:00Z', '2026-12-15T12:00:00Z'),
  (gen_random_uuid()::text, 'caucete', 'sj_caucete_b_barrio_justo_p_castro_iv', 'Barrio Justo P. Castro IV', 'barrio', 'sj_caucete_ciudad', 'provisional', 'dh_directive', 'valle_de_tulum', NULL, NULL, NULL, NULL, '2026-12-15T12:00:00Z', '2026-12-15T12:00:00Z'),
  (gen_random_uuid()::text, 'calingasta', 'sj_calingasta_p_villa_corral', 'Villa Corral', 'paraje', 'sj_calingasta_calingasta', 'provisional', 'nearest_district_provisional', 'valle', -31.252531, -69.444519, '70021A31', 'georef', '2026-12-15T12:00:00Z', '2026-12-15T12:00:00Z'),
  (gen_random_uuid()::text, 'jachal', 'sj_jachal_p_adan_quiroga', 'Adán Quiroga', 'paraje', 'sj_jachal_mogna', 'provisional', 'nearest_district_provisional', 'valle', -30.731093, -68.635790, '70056A00', 'georef', '2026-12-15T12:00:00Z', '2026-12-15T12:00:00Z')
ON CONFLICT (key) DO NOTHING;

-- Sellos subnodo.creado de la tanda (idempotentes por hash, patrón expansión 19 nodos)
INSERT INTO events_raw (id, type, payload, hash, occurred_at, ingested_at)
SELECT gen_random_uuid()::text, 'subnodo.creado',
       jsonb_build_object('nodo_key', s.nodo_key, 'key', s.key, 'type', s.type, 'parent_key', s.parent_key, 'source', 'seed-asentamientos-t1'),
       'seed-subnodo-' || s.key, s.created_at, s.created_at
FROM subnodos s
WHERE s.key IN (
  'sj_caucete_p_pozo_de_los_algarrobos',
  'sj_caucete_p_la_puntilla',
  'sj_caucete_p_divisoria',
  'sj_caucete_p_guayamas',
  'sj_caucete_p_laguna_seca',
  'sj_caucete_p_nikizanga',
  'sj_caucete_p_las_chacras',
  'sj_caucete_p_las_liebres',
  'sj_caucete_b_barrio_justo_p_castro_iv',
  'sj_calingasta_p_villa_corral',
  'sj_jachal_p_adan_quiroga'
)
ON CONFLICT (hash) DO NOTHING;

-- D6: enriquecimiento external_id + centroide OFICIAL georef (dump 15/12/2026), 245 entidades.
-- Idempotente por naturaleza (UPDATE por key con valores de la fuente de verdad oficial).
UPDATE subnodos SET lat = -31.448212, lng = -68.541203, external_id = '70007010', external_source = 'georef' WHERE key = 'sj_albardon_el_rincon';
UPDATE subnodos SET lat = -30.953629, lng = -68.425559, external_id = '70007A00', external_source = 'georef' WHERE key = 'sj_albardon_p_agua_amarga';
UPDATE subnodos SET lat = -31.309967, lng = -68.442389, external_id = '70007A01', external_source = 'georef' WHERE key = 'sj_albardon_p_banos_del_salado';
UPDATE subnodos SET lat = -31.343139, lng = -68.479502, external_id = '70007A02', external_source = 'georef' WHERE key = 'sj_albardon_p_banos_la_laja';
UPDATE subnodos SET lat = -31.332839, lng = -68.415569, external_id = '70007A03', external_source = 'georef' WHERE key = 'sj_albardon_p_el_salado';
UPDATE subnodos SET lat = -31.457888, lng = -68.566453, external_id = '70007A04', external_source = 'georef' WHERE key = 'sj_albardon_p_las_tapias';
UPDATE subnodos SET lat = -31.410387, lng = -68.39931, external_id = '70014010', external_source = 'georef' WHERE key = 'sj_angaco_las_tapias';
UPDATE subnodos SET lat = -31.009128, lng = -68.002163, external_id = '70014A00', external_source = 'georef' WHERE key = 'sj_angaco_p_agua_bonita';
UPDATE subnodos SET lat = -31.459213, lng = -68.343053, external_id = '70014A01', external_source = 'georef' WHERE key = 'sj_angaco_p_el_alamito';
UPDATE subnodos SET lat = -31.422029, lng = -68.299406, external_id = '70014A02', external_source = 'georef' WHERE key = 'sj_angaco_p_el_bosque';
UPDATE subnodos SET lat = -31.45299, lng = -68.33386, external_id = '70014A03', external_source = 'georef' WHERE key = 'sj_angaco_p_juan_jufre';
UPDATE subnodos SET lat = -31.315308, lng = -67.92671, external_id = '70014A04', external_source = 'georef' WHERE key = 'sj_angaco_p_mogote_corralitos';
UPDATE subnodos SET lat = -31.390854, lng = -68.394974, external_id = '70014A05', external_source = 'georef' WHERE key = 'sj_angaco_p_punta_del_monte';
UPDATE subnodos SET lat = -31.45327, lng = -68.40376, external_id = '70014020', external_source = 'georef' WHERE key = 'sj_angaco_villa_el_salvador_villa_sefair';
UPDATE subnodos SET lat = -31.644736, lng = -69.472078, external_id = '70021010', external_source = 'georef' WHERE key = 'sj_calingasta_barreal';
UPDATE subnodos SET lat = -31.334524, lng = -69.420703, external_id = '70021020', external_source = 'georef' WHERE key = 'sj_calingasta_calingasta';
UPDATE subnodos SET lat = -31.303989, lng = -69.413954, external_id = '70021A00', external_source = 'georef' WHERE key = 'sj_calingasta_p_alcaparrosa';
UPDATE subnodos SET lat = -32.004863, lng = -69.740726, external_id = '70021A01', external_source = 'georef' WHERE key = 'sj_calingasta_p_alvarez_condarco';
UPDATE subnodos SET lat = -31.369838, lng = -69.537424, external_id = '70021A02', external_source = 'georef' WHERE key = 'sj_calingasta_p_barrialito';
UPDATE subnodos SET lat = -31.149552, lng = -69.466136, external_id = '70021A03', external_source = 'georef' WHERE key = 'sj_calingasta_p_bella_vista';
UPDATE subnodos SET lat = -31.037162, lng = -69.524206, external_id = '70021A04', external_source = 'georef' WHERE key = 'sj_calingasta_p_castano_nuevo';
UPDATE subnodos SET lat = -30.944318, lng = -69.636923, external_id = '70021A05', external_source = 'georef' WHERE key = 'sj_calingasta_p_castano_viejo';
UPDATE subnodos SET lat = -31.428463, lng = -69.408413, external_id = '70021A06', external_source = 'georef' WHERE key = 'sj_calingasta_p_colon';
UPDATE subnodos SET lat = -31.569349, lng = -69.443856, external_id = '70021A07', external_source = 'georef' WHERE key = 'sj_calingasta_p_el_carrizal';
UPDATE subnodos SET lat = -31.795852, lng = -69.333823, external_id = '70021A08', external_source = 'georef' WHERE key = 'sj_calingasta_p_el_leoncito';
UPDATE subnodos SET lat = -31.928253, lng = -70.021332, external_id = '70021A09', external_source = 'georef' WHERE key = 'sj_calingasta_p_guanaquitos';
UPDATE subnodos SET lat = -31.478528, lng = -69.402609, external_id = '70021A10', external_source = 'georef' WHERE key = 'sj_calingasta_p_hilario';
UPDATE subnodos SET lat = -31.394196, lng = -69.725091, external_id = '70021A11', external_source = 'georef' WHERE key = 'sj_calingasta_p_la_alumbrera';
UPDATE subnodos SET lat = -31.323661, lng = -69.42778, external_id = '70021A12', external_source = 'georef' WHERE key = 'sj_calingasta_p_la_capilla';
UPDATE subnodos SET lat = -31.378636, lng = -69.416302, external_id = '70021A13', external_source = 'georef' WHERE key = 'sj_calingasta_p_la_isla';
UPDATE subnodos SET lat = -31.896519, lng = -69.69685, external_id = '70021A14', external_source = 'georef' WHERE key = 'sj_calingasta_p_la_junta';
UPDATE subnodos SET lat = -31.893339, lng = -69.979743, external_id = '70021A15', external_source = 'georef' WHERE key = 'sj_calingasta_p_laguna_blanca';
UPDATE subnodos SET lat = -31.685687, lng = -70.292464, external_id = '70021A16', external_source = 'georef' WHERE key = 'sj_calingasta_p_laguna_erizos';
UPDATE subnodos SET lat = -31.899535, lng = -69.741676, external_id = '70021A17', external_source = 'georef' WHERE key = 'sj_calingasta_p_las_amarillas';
UPDATE subnodos SET lat = -32.028822, lng = -69.757857, external_id = '70021A18', external_source = 'georef' WHERE key = 'sj_calingasta_p_las_hornillas';
UPDATE subnodos SET lat = -30.87891, lng = -69.419205, external_id = '70021A19', external_source = 'georef' WHERE key = 'sj_calingasta_p_llanos_del_leoncito';
UPDATE subnodos SET lat = -31.094044, lng = -70.273277, external_id = '70021A20', external_source = 'georef' WHERE key = 'sj_calingasta_p_los_azules';
UPDATE subnodos SET lat = -32.101272, lng = -69.882135, external_id = '70021A21', external_source = 'georef' WHERE key = 'sj_calingasta_p_manantiales';
UPDATE subnodos SET lat = -30.398199, lng = -69.947379, external_id = '70021A22', external_source = 'georef' WHERE key = 'sj_calingasta_p_mina_buenaventura';
UPDATE subnodos SET lat = -31.211906, lng = -69.62767, external_id = '70021A23', external_source = 'georef' WHERE key = 'sj_calingasta_p_mina_casposo';
UPDATE subnodos SET lat = -31.759997, lng = -70.410523, external_id = '70021A24', external_source = 'georef' WHERE key = 'sj_calingasta_p_mina_el_pachon';
UPDATE subnodos SET lat = -31.814612, lng = -69.448839, external_id = '70021A25', external_source = 'georef' WHERE key = 'sj_calingasta_p_pampa_del_leoncito';
UPDATE subnodos SET lat = -31.522717, lng = -70.23578, external_id = '70021A26', external_source = 'georef' WHERE key = 'sj_calingasta_p_placeta';
UPDATE subnodos SET lat = -31.235259, lng = -70.142903, external_id = '70021A27', external_source = 'georef' WHERE key = 'sj_calingasta_p_portezuelo_de_la_totora';
UPDATE subnodos SET lat = -31.13997, lng = -69.469396, external_id = '70021A28', external_source = 'georef' WHERE key = 'sj_calingasta_p_puchuzun';
UPDATE subnodos SET lat = -31.194787, lng = -70.222282, external_id = '70021A29', external_source = 'georef' WHERE key = 'sj_calingasta_p_rincones_de_araya';
UPDATE subnodos SET lat = -31.55767, lng = -69.443451, external_id = '70021A30', external_source = 'georef' WHERE key = 'sj_calingasta_p_sorocayense';
UPDATE subnodos SET lat = -31.05275, lng = -69.492516, external_id = '70021A32', external_source = 'georef' WHERE key = 'sj_calingasta_p_villa_nueva';
UPDATE subnodos SET lat = -31.458099, lng = -69.421553, external_id = '70021030', external_source = 'georef' WHERE key = 'sj_calingasta_tamberias';
UPDATE subnodos SET lat = -31.588505, lng = -67.656992, external_id = '70035010', external_source = 'georef' WHERE key = 'sj_caucete_bermejo';
UPDATE subnodos SET lat = -31.651481, lng = -68.281979, external_id = '70035020', external_source = 'georef' WHERE key = 'sj_caucete_ciudad';
UPDATE subnodos SET lat = -31.670131, lng = -68.317306, external_id = '70035030', external_source = 'georef' WHERE key = 'sj_caucete_el_rincon';
UPDATE subnodos SET lat = -31.596786, lng = -68.275179, external_id = '70035040', external_source = 'georef' WHERE key = 'sj_caucete_las_talas_los_medanos';
UPDATE subnodos SET lat = -31.46344, lng = -67.351507, external_id = '70035050', external_source = 'georef' WHERE key = 'sj_caucete_marayes';
UPDATE subnodos SET lat = -31.661265, lng = -68.2197, external_id = '70035060', external_source = 'georef' WHERE key = 'sj_caucete_pie_de_palo';
UPDATE subnodos SET lat = -31.734641, lng = -67.982871, external_id = '70035070', external_source = 'georef' WHERE key = 'sj_caucete_vallecito';
UPDATE subnodos SET lat = -31.624583, lng = -68.313925, external_id = '70035080', external_source = 'georef' WHERE key = 'sj_caucete_villa_independencia';
UPDATE subnodos SET lat = -31.493266, lng = -68.532565, external_id = '70042010', external_source = 'georef' WHERE key = 'sj_chimbas_chimbas';
UPDATE subnodos SET lat = -30.057247, lng = -69.174125, external_id = '70049010', external_source = 'georef' WHERE key = 'sj_iglesia_angualasto';
UPDATE subnodos SET lat = -30.431907, lng = -69.246555, external_id = '70049020', external_source = 'georef' WHERE key = 'sj_iglesia_bella_vista';
UPDATE subnodos SET lat = -30.322485, lng = -69.204301, external_id = '70049040', external_source = 'georef' WHERE key = 'sj_iglesia_las_flores';
UPDATE subnodos SET lat = -30.289139, lng = -69.19788, external_id = '70049A00', external_source = 'georef' WHERE key = 'sj_iglesia_p_achango';
UPDATE subnodos SET lat = -29.243046, lng = -69.353825, external_id = '70049A01', external_source = 'georef' WHERE key = 'sj_iglesia_p_agua_del_godo';
UPDATE subnodos SET lat = -30.389704, lng = -69.589014, external_id = '70049A02', external_source = 'georef' WHERE key = 'sj_iglesia_p_arrequintin';
UPDATE subnodos SET lat = -29.197461, lng = -69.693961, external_id = '70049A03', external_source = 'georef' WHERE key = 'sj_iglesia_p_banitos_de_chollay';
UPDATE subnodos SET lat = -30.573767, lng = -69.107008, external_id = '70049A04', external_source = 'georef' WHERE key = 'sj_iglesia_p_barreal_blanco';
UPDATE subnodos SET lat = -30.510814, lng = -69.460209, external_id = '70049A05', external_source = 'georef' WHERE key = 'sj_iglesia_p_bauchaceta';
UPDATE subnodos SET lat = -30.050221, lng = -69.162522, external_id = '70049A06', external_source = 'georef' WHERE key = 'sj_iglesia_p_buena_esperanza';
UPDATE subnodos SET lat = -28.685662, lng = -69.3142, external_id = '70049A07', external_source = 'georef' WHERE key = 'sj_iglesia_p_campamento_la_brea';
UPDATE subnodos SET lat = -28.507386, lng = -69.485152, external_id = '70049A08', external_source = 'georef' WHERE key = 'sj_iglesia_p_campamento_pircas';
UPDATE subnodos SET lat = -29.192086, lng = -69.87273, external_id = '70049A09', external_source = 'georef' WHERE key = 'sj_iglesia_p_campamento_soberado';
UPDATE subnodos SET lat = -29.408789, lng = -69.895021, external_id = '70049A10', external_source = 'georef' WHERE key = 'sj_iglesia_p_campamento_veladero';
UPDATE subnodos SET lat = -30.373192, lng = -69.201039, external_id = '70049A11', external_source = 'georef' WHERE key = 'sj_iglesia_p_campanario';
UPDATE subnodos SET lat = -30.548847, lng = -69.504479, external_id = '70049A12', external_source = 'georef' WHERE key = 'sj_iglesia_p_campo_de_chita';
UPDATE subnodos SET lat = -30.43679, lng = -69.449764, external_id = '70049A13', external_source = 'georef' WHERE key = 'sj_iglesia_p_campo_pismanta';
UPDATE subnodos SET lat = -29.804638, lng = -69.158759, external_id = '70049A14', external_source = 'georef' WHERE key = 'sj_iglesia_p_carrizalito';
UPDATE subnodos SET lat = -30.590342, lng = -69.062815, external_id = '70049A15', external_source = 'georef' WHERE key = 'sj_iglesia_p_cerro_coronel';
UPDATE subnodos SET lat = -29.711928, lng = -69.160275, external_id = '70049A16', external_source = 'georef' WHERE key = 'sj_iglesia_p_chinguillos';
UPDATE subnodos SET lat = -30.034352, lng = -69.287106, external_id = '70049A17', external_source = 'georef' WHERE key = 'sj_iglesia_p_colanguil';
UPDATE subnodos SET lat = -30.661879, lng = -69.526857, external_id = '70049A18', external_source = 'georef' WHERE key = 'sj_iglesia_p_colo_colo';
UPDATE subnodos SET lat = -30.193388, lng = -69.063441, external_id = '70049A19', external_source = 'georef' WHERE key = 'sj_iglesia_p_dique_cuesta_del_viento';
UPDATE subnodos SET lat = -30.347623, lng = -69.714796, external_id = '70049A20', external_source = 'georef' WHERE key = 'sj_iglesia_p_el_arenal';
UPDATE subnodos SET lat = -30.011486, lng = -69.06445, external_id = '70049A21', external_source = 'georef' WHERE key = 'sj_iglesia_p_el_carrizal';
UPDATE subnodos SET lat = -29.579158, lng = -69.29334, external_id = '70049A22', external_source = 'georef' WHERE key = 'sj_iglesia_p_el_lavadero';
UPDATE subnodos SET lat = -30.308361, lng = -69.218975, external_id = '70049A23', external_source = 'georef' WHERE key = 'sj_iglesia_p_el_llano';
UPDATE subnodos SET lat = -29.45018, lng = -69.473938, external_id = '70049A24', external_source = 'georef' WHERE key = 'sj_iglesia_p_fierro_nuevo';
UPDATE subnodos SET lat = -29.446738, lng = -69.41517, external_id = '70049A25', external_source = 'georef' WHERE key = 'sj_iglesia_p_fierro_viejo';
UPDATE subnodos SET lat = -30.392486, lng = -69.571263, external_id = '70049A26', external_source = 'georef' WHERE key = 'sj_iglesia_p_guardia_vieja';
UPDATE subnodos SET lat = -29.341755, lng = -69.595166, external_id = '70049A27', external_source = 'georef' WHERE key = 'sj_iglesia_p_junta_de_las_taguas';
UPDATE subnodos SET lat = -29.80916, lng = -69.67716, external_id = '70049A28', external_source = 'georef' WHERE key = 'sj_iglesia_p_junta_de_los_champones';
UPDATE subnodos SET lat = -29.867582, lng = -69.148817, external_id = '70049A29', external_source = 'georef' WHERE key = 'sj_iglesia_p_la_chigua';
UPDATE subnodos SET lat = -29.401522, lng = -69.261015, external_id = '70049A30', external_source = 'georef' WHERE key = 'sj_iglesia_p_llanos_de_san_guillermo';
UPDATE subnodos SET lat = -30.271554, lng = -69.793532, external_id = '70049A31', external_source = 'georef' WHERE key = 'sj_iglesia_p_los_corrales';
UPDATE subnodos SET lat = -29.958562, lng = -69.178966, external_id = '70049A32', external_source = 'georef' WHERE key = 'sj_iglesia_p_maliman';
UPDATE subnodos SET lat = -29.934388, lng = -69.169799, external_id = '70049A33', external_source = 'georef' WHERE key = 'sj_iglesia_p_maliman_de_arriba';
UPDATE subnodos SET lat = -28.804168, lng = -69.436761, external_id = '70049A34', external_source = 'georef' WHERE key = 'sj_iglesia_p_mina_las_carachas';
UPDATE subnodos SET lat = -29.353641, lng = -69.942003, external_id = '70049A35', external_source = 'georef' WHERE key = 'sj_iglesia_p_mina_veladero';
UPDATE subnodos SET lat = -30.488978, lng = -69.700176, external_id = '70049A36', external_source = 'georef' WHERE key = 'sj_iglesia_p_minas_de_pinto';
UPDATE subnodos SET lat = -30.195579, lng = -69.821783, external_id = '70049A37', external_source = 'georef' WHERE key = 'sj_iglesia_p_paso_del_agua_negra';
UPDATE subnodos SET lat = -29.328435, lng = -69.998358, external_id = '70049A38', external_source = 'georef' WHERE key = 'sj_iglesia_p_paso_pascua_lama';
UPDATE subnodos SET lat = -30.280225, lng = -69.227947, external_id = '70049050', external_source = 'georef' WHERE key = 'sj_iglesia_p_pismanta';
UPDATE subnodos SET lat = -29.492355, lng = -69.199622, external_id = '70049A39', external_source = 'georef' WHERE key = 'sj_iglesia_p_quebrada_de_alcaparrosa';
UPDATE subnodos SET lat = -30.665342, lng = -69.43853, external_id = '70049A40', external_source = 'georef' WHERE key = 'sj_iglesia_p_tocota';
UPDATE subnodos SET lat = -30.392581, lng = -69.210163, external_id = '70049A41', external_source = 'georef' WHERE key = 'sj_iglesia_p_zonda';
UPDATE subnodos SET lat = -30.210159, lng = -69.131594, external_id = '70049060', external_source = 'georef' WHERE key = 'sj_iglesia_rodeo';
UPDATE subnodos SET lat = -30.188156, lng = -69.270739, external_id = '70049070', external_source = 'georef' WHERE key = 'sj_iglesia_tudcum';
UPDATE subnodos SET lat = -30.127014, lng = -68.68144, external_id = '70056010', external_source = 'georef' WHERE key = 'sj_jachal_el_medano';
UPDATE subnodos SET lat = -30.120358, lng = -68.728188, external_id = '70056020', external_source = 'georef' WHERE key = 'sj_jachal_gran_china';
UPDATE subnodos SET lat = -30.157755, lng = -68.482428, external_id = '70056030', external_source = 'georef' WHERE key = 'sj_jachal_huaco';
UPDATE subnodos SET lat = -30.695385, lng = -68.360308, external_id = '70056040', external_source = 'georef' WHERE key = 'sj_jachal_mogna';
UPDATE subnodos SET lat = -30.408904, lng = -68.691347, external_id = '70056050', external_source = 'georef' WHERE key = 'sj_jachal_niquivil';
UPDATE subnodos SET lat = -30.295846, lng = -68.727972, external_id = '70056A01', external_source = 'georef' WHERE key = 'sj_jachal_p_agua_negra';
UPDATE subnodos SET lat = -30.877996, lng = -68.38561, external_id = '70056A02', external_source = 'georef' WHERE key = 'sj_jachal_p_alto_de_mogna';
UPDATE subnodos SET lat = -30.209047, lng = -68.748682, external_id = '70056A03', external_source = 'georef' WHERE key = 'sj_jachal_p_bella_vista';
UPDATE subnodos SET lat = -30.150585, lng = -68.661812, external_id = '70056A04', external_source = 'georef' WHERE key = 'sj_jachal_p_boca_de_la_quebrada';
UPDATE subnodos SET lat = -29.929133, lng = -68.75981, external_id = '70056A05', external_source = 'georef' WHERE key = 'sj_jachal_p_cienagas';
UPDATE subnodos SET lat = -30.309501, lng = -68.699512, external_id = '70056A06', external_source = 'georef' WHERE key = 'sj_jachal_p_cruz_de_piedra';
UPDATE subnodos SET lat = -30.148435, lng = -68.616803, external_id = '70056A07', external_source = 'georef' WHERE key = 'sj_jachal_p_dique_cauquenes';
UPDATE subnodos SET lat = -30.197789, lng = -68.829524, external_id = '70056A08', external_source = 'georef' WHERE key = 'sj_jachal_p_dique_pachimoco';
UPDATE subnodos SET lat = -30.327077, lng = -68.697432, external_id = '70056A09', external_source = 'georef' WHERE key = 'sj_jachal_p_el_volcan';
UPDATE subnodos SET lat = -30.088361, lng = -68.678746, external_id = '70056A10', external_source = 'georef' WHERE key = 'sj_jachal_p_entre_rios';
UPDATE subnodos SET lat = -29.753496, lng = -68.757401, external_id = '70056A11', external_source = 'georef' WHERE key = 'sj_jachal_p_gualcamayo';
UPDATE subnodos SET lat = -30.01423, lng = -68.751579, external_id = '70056A12', external_source = 'georef' WHERE key = 'sj_jachal_p_huerta_de_huachi';
UPDATE subnodos SET lat = -30.148274, lng = -68.577983, external_id = '70056A13', external_source = 'georef' WHERE key = 'sj_jachal_p_la_cienaga';
UPDATE subnodos SET lat = -30.47357, lng = -68.71032, external_id = '70056A14', external_source = 'georef' WHERE key = 'sj_jachal_p_la_cienaga_de_cumillango';
UPDATE subnodos SET lat = -30.101339, lng = -68.717791, external_id = '70056A15', external_source = 'georef' WHERE key = 'sj_jachal_p_la_frontera';
UPDATE subnodos SET lat = -30.425236, lng = -68.683497, external_id = '70056A16', external_source = 'georef' WHERE key = 'sj_jachal_p_las_aguaditas';
UPDATE subnodos SET lat = -30.678967, lng = -68.31823, external_id = '70056A17', external_source = 'georef' WHERE key = 'sj_jachal_p_los_puestos';
UPDATE subnodos SET lat = -30.927656, lng = -68.634148, external_id = '70056A18', external_source = 'georef' WHERE key = 'sj_jachal_p_matias_sanchez';
UPDATE subnodos SET lat = -29.700947, lng = -68.62589, external_id = '70056A19', external_source = 'georef' WHERE key = 'sj_jachal_p_mina_gualcamayo';
UPDATE subnodos SET lat = -30.421302, lng = -68.649809, external_id = '70056A20', external_source = 'georef' WHERE key = 'sj_jachal_p_niquivil_viejo';
UPDATE subnodos SET lat = -29.932455, lng = -68.716624, external_id = '70056A21', external_source = 'georef' WHERE key = 'sj_jachal_p_panacan';
UPDATE subnodos SET lat = -30.851712, lng = -68.485339, external_id = '70056A22', external_source = 'georef' WHERE key = 'sj_jachal_p_porton_grande';
UPDATE subnodos SET lat = -30.281912, lng = -68.304647, external_id = '70056A23', external_source = 'georef' WHERE key = 'sj_jachal_p_punta_del_agua';
UPDATE subnodos SET lat = -30.278923, lng = -68.703486, external_id = '70056A24', external_source = 'georef' WHERE key = 'sj_jachal_p_san_roque';
UPDATE subnodos SET lat = -30.593497, lng = -68.619479, external_id = '70056A25', external_source = 'georef' WHERE key = 'sj_jachal_p_tucunuco';
UPDATE subnodos SET lat = -30.21814, lng = -68.688163, external_id = '70056060', external_source = 'georef' WHERE key = 'sj_jachal_pampa_vieja';
UPDATE subnodos SET lat = -30.141216, lng = -68.705886, external_id = '70056070', external_source = 'georef' WHERE key = 'sj_jachal_san_isidro';
UPDATE subnodos SET lat = -30.241746, lng = -68.746456, external_id = '70056080', external_source = 'georef' WHERE key = 'sj_jachal_san_jose_de_jachal';
UPDATE subnodos SET lat = -30.183024, lng = -68.726013, external_id = '70056090', external_source = 'georef' WHERE key = 'sj_jachal_tamberias';
UPDATE subnodos SET lat = -30.222074, lng = -68.733909, external_id = '70056100', external_source = 'georef' WHERE key = 'sj_jachal_villa_malvinas_argentinas';
UPDATE subnodos SET lat = -30.108374, lng = -68.7032, external_id = '70056110', external_source = 'georef' WHERE key = 'sj_jachal_villa_mercedes';
UPDATE subnodos SET lat = -31.555112, lng = -68.431126, external_id = '70063020', external_source = 'georef' WHERE key = 'sj_nueve_de_julio_colonia_fiorito';
UPDATE subnodos SET lat = -31.594194, lng = -68.400513, external_id = '70063030', external_source = 'georef' WHERE key = 'sj_nueve_de_julio_las_chacritas';
UPDATE subnodos SET lat = -31.702271, lng = -68.367865, external_id = '70063A00', external_source = 'georef' WHERE key = 'sj_nueve_de_julio_p_la_majadita';
UPDATE subnodos SET lat = -31.611925, lng = -68.368404, external_id = '70063A01', external_source = 'georef' WHERE key = 'sj_nueve_de_julio_p_libella';
UPDATE subnodos SET lat = -31.648121, lng = -68.373307, external_id = '70063A02', external_source = 'georef' WHERE key = 'sj_nueve_de_julio_p_rincon_cercado';
UPDATE subnodos SET lat = -31.752801, lng = -68.553127, external_id = '70070005', external_source = 'georef' WHERE key = 'sj_pocito_barrio_municipal';
UPDATE subnodos SET lat = -31.859042, lng = -68.536945, external_id = '70070010', external_source = 'georef' WHERE key = 'sj_pocito_barrio_ruta_40';
UPDATE subnodos SET lat = -31.81922, lng = -68.541345, external_id = '70070020', external_source = 'georef' WHERE key = 'sj_pocito_carpinteria';
UPDATE subnodos SET lat = -31.627582, lng = -68.609084, external_id = '70070025', external_source = 'georef' WHERE key = 'sj_pocito_las_piedritas';
UPDATE subnodos SET lat = -31.726853, lng = -68.566621, external_id = '70070A00', external_source = 'georef' WHERE key = 'sj_pocito_p_campo_de_batalla';
UPDATE subnodos SET lat = -31.836765, lng = -68.531476, external_id = '70070A01', external_source = 'georef' WHERE key = 'sj_pocito_p_colonia_cantoni';
UPDATE subnodos SET lat = -31.613322, lng = -68.601203, external_id = '70070030', external_source = 'georef' WHERE key = 'sj_pocito_quinto_cuartel';
UPDATE subnodos SET lat = -31.658043, lng = -68.579413, external_id = '70070040', external_source = 'georef' WHERE key = 'sj_pocito_villa_aberastain_la_rinconada';
UPDATE subnodos SET lat = -31.596436, lng = -68.542633, external_id = '70070050', external_source = 'georef' WHERE key = 'sj_pocito_villa_barboza_villa_nacusi';
UPDATE subnodos SET lat = -31.695055, lng = -68.573254, external_id = '70070060', external_source = 'georef' WHERE key = 'sj_pocito_villa_centenario';
UPDATE subnodos SET lat = -31.650579, lng = -68.501613, external_id = '70077A00', external_source = 'georef' WHERE key = 'sj_rawson_p_colonia_medano_de_oro';
UPDATE subnodos SET lat = -31.737083, lng = -68.471173, external_id = '70077A01', external_source = 'georef' WHERE key = 'sj_rawson_p_colonia_pan_de_azuca';
UPDATE subnodos SET lat = -31.619123, lng = -68.501914, external_id = '70077A02', external_source = 'georef' WHERE key = 'sj_rawson_p_colonia_rodas';
UPDATE subnodos SET lat = -31.597375, lng = -68.67202, external_id = '70084A00', external_source = 'georef' WHERE key = 'sj_rivadavia_p_banos_de_la_salud';
UPDATE subnodos SET lat = -31.545611, lng = -68.68336, external_id = '70084A01', external_source = 'georef' WHERE key = 'sj_rivadavia_p_jardin_de_los_poetas';
UPDATE subnodos SET lat = -31.532443, lng = -68.597141, external_id = '70084010', external_source = 'georef' WHERE key = 'sj_rivadavia_rivadavia';
UPDATE subnodos SET lat = -31.534215, lng = -68.398474, external_id = '70091010', external_source = 'georef' WHERE key = 'sj_san_martin_barrio_sadop_bella_vista';
UPDATE subnodos SET lat = -31.494857, lng = -68.416819, external_id = '70091020', external_source = 'georef' WHERE key = 'sj_san_martin_dos_acequias';
UPDATE subnodos SET lat = -31.546415, lng = -68.362879, external_id = '70091A00', external_source = 'georef' WHERE key = 'sj_san_martin_p_coll';
UPDATE subnodos SET lat = -31.571766, lng = -68.348061, external_id = '70091A01', external_source = 'georef' WHERE key = 'sj_san_martin_p_los_compartos';
UPDATE subnodos SET lat = -31.520935, lng = -68.380037, external_id = '70091A02', external_source = 'georef' WHERE key = 'sj_san_martin_p_villa_lugano';
UPDATE subnodos SET lat = -31.487149, lng = -68.324787, external_id = '70091030', external_source = 'georef' WHERE key = 'sj_san_martin_san_isidro';
UPDATE subnodos SET lat = -31.465281, lng = -68.411158, external_id = '70091040', external_source = 'georef' WHERE key = 'sj_san_martin_villa_del_salvador';
UPDATE subnodos SET lat = -31.559162, lng = -68.300502, external_id = '70091050', external_source = 'georef' WHERE key = 'sj_san_martin_villa_dominguito';
UPDATE subnodos SET lat = -31.553816, lng = -68.338975, external_id = '70091060', external_source = 'georef' WHERE key = 'sj_san_martin_villa_don_bosco';
UPDATE subnodos SET lat = -31.516685, lng = -68.350119, external_id = '70091070', external_source = 'georef' WHERE key = 'sj_san_martin_villa_san_martin';
UPDATE subnodos SET lat = -31.540542, lng = -68.497869, external_id = '70098010', external_source = 'georef' WHERE key = 'sj_santa_lucia_santa_lucia';
UPDATE subnodos SET lat = -31.985127, lng = -68.548663, external_id = '70105010', external_source = 'georef' WHERE key = 'sj_sarmiento_canada_honda';
UPDATE subnodos SET lat = -32.077161, lng = -68.693531, external_id = '70105020', external_source = 'georef' WHERE key = 'sj_sarmiento_cienaguita';
UPDATE subnodos SET lat = -31.902207, lng = -68.470713, external_id = '70105030', external_source = 'georef' WHERE key = 'sj_sarmiento_colonia_fiscal';
UPDATE subnodos SET lat = -32.007272, lng = -68.693872, external_id = '70105040', external_source = 'georef' WHERE key = 'sj_sarmiento_divisadero';
UPDATE subnodos SET lat = -32.064436, lng = -68.58969, external_id = '70105050', external_source = 'georef' WHERE key = 'sj_sarmiento_guanacache';
UPDATE subnodos SET lat = -32.044149, lng = -68.36796, external_id = '70105060', external_source = 'georef' WHERE key = 'sj_sarmiento_las_lagunas';
UPDATE subnodos SET lat = -31.952831, lng = -68.654147, external_id = '70105070', external_source = 'georef' WHERE key = 'sj_sarmiento_los_berros';
UPDATE subnodos SET lat = -32.251512, lng = -68.508722, external_id = '70105A00', external_source = 'georef' WHERE key = 'sj_sarmiento_p_alto_verde';
UPDATE subnodos SET lat = -31.901179, lng = -68.389794, external_id = '70105A01', external_source = 'georef' WHERE key = 'sj_sarmiento_p_cochagual';
UPDATE subnodos SET lat = -32.02086, lng = -68.391148, external_id = '70105A02', external_source = 'georef' WHERE key = 'sj_sarmiento_p_colonia_san_antonio';
UPDATE subnodos SET lat = -32.094762, lng = -68.884248, external_id = '70105A03', external_source = 'georef' WHERE key = 'sj_sarmiento_p_el_acequion';
UPDATE subnodos SET lat = -31.972483, lng = -68.312199, external_id = '70105A04', external_source = 'georef' WHERE key = 'sj_sarmiento_p_los_nogales';
UPDATE subnodos SET lat = -32.30701, lng = -68.659524, external_id = '70105A05', external_source = 'georef' WHERE key = 'sj_sarmiento_p_ramblon';
UPDATE subnodos SET lat = -32.103203, lng = -68.5988, external_id = '70105A06', external_source = 'georef' WHERE key = 'sj_sarmiento_p_retamito';
UPDATE subnodos SET lat = -32.101149, lng = -68.459829, external_id = '70105A07', external_source = 'georef' WHERE key = 'sj_sarmiento_p_san_carlos';
UPDATE subnodos SET lat = -32.066294, lng = -68.429163, external_id = '70105A08', external_source = 'georef' WHERE key = 'sj_sarmiento_p_tres_esquinas';
UPDATE subnodos SET lat = -31.99641, lng = -68.76395, external_id = '70105080', external_source = 'georef' WHERE key = 'sj_sarmiento_pedernal';
UPDATE subnodos SET lat = -31.894183, lng = -68.418761, external_id = '70105090', external_source = 'georef' WHERE key = 'sj_sarmiento_punta_del_medano';
UPDATE subnodos SET lat = -31.981447, lng = -68.426673, external_id = '70105100', external_source = 'georef' WHERE key = 'sj_sarmiento_villa_media_agua';
UPDATE subnodos SET lat = -31.442477, lng = -68.675895, external_id = '70112A00', external_source = 'georef' WHERE key = 'sj_ullum_p_barrio_costa_magna';
UPDATE subnodos SET lat = -31.515351, lng = -68.810459, external_id = '70112A01', external_source = 'georef' WHERE key = 'sj_ullum_p_dique_punta_negra';
UPDATE subnodos SET lat = -31.463427, lng = -68.652846, external_id = '70112A02', external_source = 'georef' WHERE key = 'sj_ullum_p_dique_ullum';
UPDATE subnodos SET lat = -30.734999, lng = -68.954971, external_id = '70112A03', external_source = 'georef' WHERE key = 'sj_ullum_p_hualilan';
UPDATE subnodos SET lat = -31.066463, lng = -68.520867, external_id = '70112A04', external_source = 'georef' WHERE key = 'sj_ullum_p_la_banderita';
UPDATE subnodos SET lat = -30.864234, lng = -68.945415, external_id = '70112A05', external_source = 'georef' WHERE key = 'sj_ullum_p_la_cienaga';
UPDATE subnodos SET lat = -30.947899, lng = -69.084076, external_id = '70112A06', external_source = 'georef' WHERE key = 'sj_ullum_p_la_invernada';
UPDATE subnodos SET lat = -31.015523, lng = -68.765738, external_id = '70112A07', external_source = 'georef' WHERE key = 'sj_ullum_p_quebrada_de_los_gauchos';
UPDATE subnodos SET lat = -31.098621, lng = -68.639951, external_id = '70112A08', external_source = 'georef' WHERE key = 'sj_ullum_p_talacasto';
UPDATE subnodos SET lat = -31.022732, lng = -68.74814, external_id = '70112A09', external_source = 'georef' WHERE key = 'sj_ullum_p_termas_de_talacasto';
UPDATE subnodos SET lat = -31.465692, lng = -68.734714, external_id = '70112010', external_source = 'georef' WHERE key = 'sj_ullum_villa_ibanez';
UPDATE subnodos SET lat = -30.955056, lng = -67.304475, external_id = '70119010', external_source = 'georef' WHERE key = 'sj_valle_fertil_astica';
UPDATE subnodos SET lat = -30.320938, lng = -67.696835, external_id = '70119020', external_source = 'georef' WHERE key = 'sj_valle_fertil_balde_del_rosario';
UPDATE subnodos SET lat = -31.069416, lng = -67.282111, external_id = '70119030', external_source = 'georef' WHERE key = 'sj_valle_fertil_chucuma';
UPDATE subnodos SET lat = -30.221543, lng = -67.695393, external_id = '70119040', external_source = 'georef' WHERE key = 'sj_valle_fertil_los_baldecitos';
UPDATE subnodos SET lat = -30.804856, lng = -67.366334, external_id = '70119A00', external_source = 'georef' WHERE key = 'sj_valle_fertil_p_agua_cercada';
UPDATE subnodos SET lat = -30.586337, lng = -67.425316, external_id = '70119A01', external_source = 'georef' WHERE key = 'sj_valle_fertil_p_balde_del_norte';
UPDATE subnodos SET lat = -30.916237, lng = -67.242973, external_id = '70119A02', external_source = 'georef' WHERE key = 'sj_valle_fertil_p_baldes_de_astica';
UPDATE subnodos SET lat = -30.641028, lng = -67.415697, external_id = '70119A03', external_source = 'georef' WHERE key = 'sj_valle_fertil_p_baldes_de_la_chilca';
UPDATE subnodos SET lat = -30.692699, lng = -67.389344, external_id = '70119A04', external_source = 'georef' WHERE key = 'sj_valle_fertil_p_baldes_del_sur';
UPDATE subnodos SET lat = -30.600611, lng = -67.415709, external_id = '70119A05', external_source = 'georef' WHERE key = 'sj_valle_fertil_p_colonia_los_valencianos';
UPDATE subnodos SET lat = -30.910836, lng = -67.315858, external_id = '70119A06', external_source = 'georef' WHERE key = 'sj_valle_fertil_p_cuchillaco';
UPDATE subnodos SET lat = -30.163452, lng = -67.842788, external_id = '70119A07', external_source = 'georef' WHERE key = 'sj_valle_fertil_p_ischigualasto';
UPDATE subnodos SET lat = -30.680752, lng = -67.505508, external_id = '70119A08', external_source = 'georef' WHERE key = 'sj_valle_fertil_p_la_majadita';
UPDATE subnodos SET lat = -30.73016, lng = -67.586126, external_id = '70119A09', external_source = 'georef' WHERE key = 'sj_valle_fertil_p_las_juntas';
UPDATE subnodos SET lat = -31.438531, lng = -67.183761, external_id = '70119A10', external_source = 'georef' WHERE key = 'sj_valle_fertil_p_las_salinas';
UPDATE subnodos SET lat = -30.766494, lng = -67.474428, external_id = '70119A11', external_source = 'georef' WHERE key = 'sj_valle_fertil_p_los_bretes';
UPDATE subnodos SET lat = -30.290616, lng = -67.717599, external_id = '70119A12', external_source = 'georef' WHERE key = 'sj_valle_fertil_p_rincon_chico';
UPDATE subnodos SET lat = -30.356817, lng = -67.686272, external_id = '70119A13', external_source = 'georef' WHERE key = 'sj_valle_fertil_p_san_antonio';
UPDATE subnodos SET lat = -30.567074, lng = -67.542056, external_id = '70119050', external_source = 'georef' WHERE key = 'sj_valle_fertil_usno';
UPDATE subnodos SET lat = -30.634641, lng = -67.467821, external_id = '70119060', external_source = 'georef' WHERE key = 'sj_valle_fertil_villa_san_agustin';
UPDATE subnodos SET lat = -32.217057, lng = -67.795767, external_id = '70126010', external_source = 'georef' WHERE key = 'sj_veinticinco_de_mayo_el_encon';
UPDATE subnodos SET lat = -31.772677, lng = -68.304445, external_id = '70126A00', external_source = 'georef' WHERE key = 'sj_veinticinco_de_mayo_p_algarrobo_verde';
UPDATE subnodos SET lat = -32.04661, lng = -68.002456, external_id = '70126A01', external_source = 'georef' WHERE key = 'sj_veinticinco_de_mayo_p_camarico';
UPDATE subnodos SET lat = -32.096004, lng = -67.937944, external_id = '70126A02', external_source = 'georef' WHERE key = 'sj_veinticinco_de_mayo_p_cristo_peregrino';
UPDATE subnodos SET lat = -32.218482, lng = -67.476077, external_id = '70126A03', external_source = 'georef' WHERE key = 'sj_veinticinco_de_mayo_p_cruz_de_san_pedro';
UPDATE subnodos SET lat = -31.731078, lng = -68.34418, external_id = '70126A04', external_source = 'georef' WHERE key = 'sj_veinticinco_de_mayo_p_cuatro_esquinas';
UPDATE subnodos SET lat = -32.319049, lng = -67.305689, external_id = '70126A05', external_source = 'georef' WHERE key = 'sj_veinticinco_de_mayo_p_la_tranca';
UPDATE subnodos SET lat = -31.786007, lng = -68.295028, external_id = '70126A06', external_source = 'georef' WHERE key = 'sj_veinticinco_de_mayo_p_las_casuarinas';
UPDATE subnodos SET lat = -31.712749, lng = -68.245257, external_id = '70126A07', external_source = 'georef' WHERE key = 'sj_veinticinco_de_mayo_p_pozo_del_salado';
UPDATE subnodos SET lat = -32.040831, lng = -68.168372, external_id = '70126A08', external_source = 'georef' WHERE key = 'sj_veinticinco_de_mayo_p_punta_del_agua';
UPDATE subnodos SET lat = -32.259739, lng = -67.405515, external_id = '70126A09', external_source = 'georef' WHERE key = 'sj_veinticinco_de_mayo_p_punta_del_medano';
UPDATE subnodos SET lat = -31.836114, lng = -68.358516, external_id = '70126020', external_source = 'georef' WHERE key = 'sj_veinticinco_de_mayo_tupeli';
UPDATE subnodos SET lat = -31.810154, lng = -68.328449, external_id = '70126030', external_source = 'georef' WHERE key = 'sj_veinticinco_de_mayo_villa_borjas_la_chimbera';
UPDATE subnodos SET lat = -31.749256, lng = -68.236087, external_id = '70126040', external_source = 'georef' WHERE key = 'sj_veinticinco_de_mayo_villa_el_tango';
UPDATE subnodos SET lat = -31.744818, lng = -68.314291, external_id = '70126050', external_source = 'georef' WHERE key = 'sj_veinticinco_de_mayo_villa_santa_rosa';
UPDATE subnodos SET lat = -31.770536, lng = -68.940146, external_id = '70133A00', external_source = 'georef' WHERE key = 'sj_zonda_p_agua_pinto';
UPDATE subnodos SET lat = -31.517357, lng = -68.968214, external_id = '70133A01', external_source = 'georef' WHERE key = 'sj_zonda_p_dique_los_caracoles';
UPDATE subnodos SET lat = -31.535284, lng = -68.848521, external_id = '70133A02', external_source = 'georef' WHERE key = 'sj_zonda_p_las_higueras';
UPDATE subnodos SET lat = -31.297082, lng = -69.088226, external_id = '70133A03', external_source = 'georef' WHERE key = 'sj_zonda_p_pachaco';
UPDATE subnodos SET lat = -31.36784, lng = -69.009408, external_id = '70133A04', external_source = 'georef' WHERE key = 'sj_zonda_p_portezuelo_el_tambolar';
UPDATE subnodos SET lat = -31.55021, lng = -68.731329, external_id = '70133010', external_source = 'georef' WHERE key = 'sj_zonda_villa_basilio_nievas';

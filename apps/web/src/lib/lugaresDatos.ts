// GENERADO por packages/db/scripts/generar-lugares-web.ts: no editar a mano.
// 1443 lugares de la base, uno por renglón:
//   clave sin «sj_{departamento}_» | dirección, si no sale de la clave | tipo |
//   lugar que lo contiene | punto | nombre
// Tipo: d distrito, l localidad, b barrio, p paraje, = repetido (el cuarto dato es el que vale).
export const LUGARES: Readonly<Record<string, string>> = {
  albardon: `
b_ava_barrio_de_vida||b|villa_albardon|-31.44494,-68.51709|AVA - Barrio de Vida
b_barrio_ampakama||b|villa_albardon|-31.38718,-68.48469|Barrio Ampakama
b_barrio_andacollo_ii_andacollo_2||b|el_rincon|-31.44438,-68.53981|Barrio Andacollo II (Andacollo 2)
b_barrio_aoma_asociacion_obrera_minera_argentina||b|villa_albardon|-31.42876,-68.49876|Barrio AOMA (Asociación Obrera Minera Argentina)
b_barrio_asociacion_las_lomitas||b|villa_albardon|-31.42403,-68.4877|Barrio Asociación Las Lomitas
b_barrio_asociacion_mutual_empleados_de_empresa_de_transporte_albardon_loteo_eta||b|villa_albardon|-31.40807,-68.49481|Barrio Asociacion Mutual Empleados de Empresa de Transporte Albardón (Loteo ETA)
b_barrio_cesar_elizalde||b|villa_albardon|-31.37807,-68.477|Barrio César Elizalde
b_barrio_don_jose_barrio_municipal_don_jose||b|villa_albardon|-31.43622,-68.51581|Barrio Don José (Barrio Municipal Don José)
b_barrio_el_cerro||b|villa_albardon|-31.42119,-68.54241|Barrio El Cerro
b_barrio_el_rincon||b|el_rincon|-31.44801,-68.54476|Barrio El Rincón
b_barrio_espana||b|villa_albardon|-31.39984,-68.47037|Barrio España
b_barrio_formosa||b|villa_albardon|-31.42507,-68.52823|Barrio Formosa
b_barrio_jose_ares||b|villa_albardon|-31.43127,-68.49396|Barrio José Ares
b_barrio_juan_pablo_ii||b|villa_albardon|-31.40721,-68.48954|Barrio Juan Pablo II
b_barrio_las_nubes_barrio_lote_hogar_las_nubes||b|villa_albardon|-31.41408,-68.48207|Barrio Las Nubes (Barrio Lote Hogar Las Nubes)
b_barrio_lozano_i||b|villa_albardon|-31.41859,-68.48505|Barrio Lozano I
b_barrio_lozano_ii||b|villa_albardon|-31.4149,-68.48212|Barrio Lozano II
b_barrio_lozano_iii||b|villa_albardon|-31.40899,-68.4776|Barrio Lozano III
b_barrio_lujan_barrio_municipal_villa_lujan||b|villa_albardon|-31.42615,-68.48839|Barrio Luján (Barrio Municipal Villa Luján)
b_barrio_marco_iii||b|villa_albardon|-31.42138,-68.54005|Barrio Marcó III
b_barrio_martina_chapanay||b|villa_albardon|-31.40785,-68.48755|Barrio Martina Chapanay
b_barrio_presidenta_cristina_albardon_conjunto_iii||b|villa_albardon|-31.42006,-68.53796|Barrio Presidenta Cristina (Albardón Conjunto III)
b_barrio_presidente_nestor_kirchner||b|el_rincon|-31.41419,-68.55467|Barrio Presidente Néstor Kirchner
b_barrio_recabarren||b|villa_albardon|-31.39582,-68.4858|Barrio Recabarren
b_barrio_ricardo_balbin||b|villa_albardon|-31.43559,-68.52713|Barrio Ricardo Balbín
b_barrio_ricardo_colombo||b|villa_albardon|-31.41428,-68.5004|Barrio Ricardo Colombo
b_barrio_salomon_gliksberg||b|villa_albardon|-31.42273,-68.54103|Barrio Salomón Gliksberg
b_barrio_san_expedito||b|la_canada|-31.43806,-68.49038|Barrio San Expedito
b_barrio_san_roque||b|la_canada|-31.44011,-68.47327|Barrio San Roque
b_barrio_santa_barbara_ii_santa_barbara_2||b|villa_albardon|-31.4084,-68.48956|Barrio Santa Bárbara II (Santa Bárbara 2)
b_barrio_santa_barbara_i_santa_barbara_1_barrio_la_laja||b|villa_albardon|-31.40896,-68.48857|Barrio Santa Bárbara I (Santa Bárbara 1 - Barrio La Laja)
b_barrio_villicum||b|villa_albardon|-31.40876,-68.5035|Barrio Villicum
b_barrio_virgen_del_rocio||b|villa_albardon|-31.41183,-68.50473|Barrio Virgen del Rocío
b_barrio_virgen_del_socorro||b|villa_albardon|-31.41073,-68.50248|Barrio Virgen del Socorro
b_lote_hogar_n_6||b|villa_albardon|-31.43665,-68.5026|Lote Hogar Nº 6
b_loteo_el_amparo||b|villa_albardon|-31.41559,-68.49622|Loteo El Amparo
b_loteo_hinojosa||b|villa_albardon|-31.42201,-68.51472|Loteo Hinojosa
b_loteo_los_ciruelos||b|villa_albardon|-31.42873,-68.53147|Loteo Los Ciruelos
b_villa_campo_afuera||b|el_rincon|-31.42496,-68.54518|Villa Campo Afuera
b_villa_evita||b|villa_albardon|-31.41462,-68.49556|Villa Evita
b_villa_los_patos_loteo_publico||b|villa_albardon|-31.42202,-68.49004|Villa Los Patos - Loteo Público
b_villa_villicum||b||-31.41937,-68.54979|Villa Villicum
el_rincon||d||-31.44821,-68.5412|El Rincón
la_canada||d||-31.4392,-68.4736|La Cañada
p_agua_amarga||p|villa_albardon|-30.95363,-68.42556|Agua Amarga
p_banos_del_salado||p|villa_albardon|-31.30997,-68.44239|Baños del Salado
p_banos_la_laja||p|villa_albardon|-31.34314,-68.4795|Baños La Laja
p_el_salado||p|villa_albardon|-31.33284,-68.41557|El Salado
p_las_tapias||p|el_rincon|-31.45789,-68.56645|Las Tapias
villa_albardon||d||-31.43979,-68.52039|Villa Albardón
`,
  angaco: `
b_barrio_14_de_mayo||b|las_tapias|-31.41044,-68.39917|Barrio 14 de Mayo
b_barrio_angaco_conjunto_i||b|villa_el_salvador_villa_sefair|-31.45917,-68.40343|Barrio Angaco Conjunto I
b_barrio_bicentenario||b|villa_el_salvador_villa_sefair|-31.46312,-68.40297|Barrio Bicentenario
b_barrio_conjunto_4_plumerillo||b|villa_el_salvador_villa_sefair|-31.4571,-68.40168|Barrio Conjunto 4 Plumerillo
b_barrio_el_bosque||b|villa_el_salvador_villa_sefair|-31.44042,-68.30953|Barrio El Bosque
b_barrio_intendente_francisco_cesped_angaco_conjunto_2||b|las_tapias|-31.40617,-68.408|Barrio Intendente Francisco Césped (Angaco Conjunto 2)
b_barrio_malvinas_nos_une||b|las_tapias|-31.40479,-68.40553|Barrio Malvinas Nos Une
b_barrio_presidente_peron||b|las_tapias|-31.40961,-68.38352|Barrio Presidente Perón
b_barrio_villa_el_salvador||b|villa_el_salvador_villa_sefair|-31.45365,-68.40154|Barrio Villa El Salvador
b_barrio_villa_sefair||b|villa_el_salvador_villa_sefair|-31.45839,-68.40233|Barrio Villa Sefair
b_loteo_don_baltazar||b|villa_el_salvador_villa_sefair|-31.45676,-68.40444|Loteo Don Baltazar
las_tapias||d||-31.41039,-68.39931|Las Tapias
p_agua_bonita||p||-31.00913,-68.00216|Agua Bonita
p_el_alamito||p|villa_el_salvador_villa_sefair|-31.45921,-68.34305|El Alamito
p_el_bosque||p|las_tapias|-31.42203,-68.29941|El Bosque
p_juan_jufre||p|villa_el_salvador_villa_sefair|-31.45299,-68.33386|Juan Jufré
p_mogote_corralitos||p|las_tapias|-31.31531,-67.92671|Mogote Corralitos
p_punta_del_monte||p|las_tapias|-31.39085,-68.39497|Punta del Monte
villa_el_salvador_villa_sefair||d||-31.45327,-68.40376|Villa El Salvador - Villa Sefair
`,
  calingasta: `
barreal||d||-31.64474,-69.47208|Barreal - Villa Pituil
b_barrio_alto_verde|barrio_alto_verde|b|calingasta|-31.33813,-69.43536|Barrio Alto Verde
b_barrio_balcon_de_ansilta|barrio_balcon_de_ansilta|b|barreal|-31.63292,-69.47699|Barrio Balcón de Ansilta
b_barrio_bicentenario|barrio_bicentenario|b|calingasta|-31.35347,-69.43935|Barrio Bicentenario
b_barrio_cacique_calin|barrio_cacique_calin|b|tamberias|-31.47184,-69.42397|Barrio Cacique Calin
b_barrio_centinela|barrio_centinela|=|b_barrio_centinela_barrio_centinela_iv|-31.66548,-69.48607|Barrio Centinela
b_barrio_centinela_barrio_centinela_iv|barrio_centinela_barrio_centinela_iv|b|barreal|-31.66546,-69.48588|Barrio Centinela (Barrio Centinela IV)
b_barrio_el_alcazar|barrio_el_alcazar|b|tamberias|-31.45499,-69.41903|Barrio El Alcazar
b_barrio_el_carrizal|barrio_el_carrizal|b|barreal|-31.56902,-69.44337|Barrio El Carrizal
b_barrio_el_puerto|barrio_el_puerto|b|barreal|-31.57058,-69.44347|Barrio El Puerto
b_barrio_formosa|barrio_formosa|b|barreal|-31.64117,-69.4723|Barrio Formosa
b_barrio_fronteras_argentinas_ex_lote_hogar_n_45|barrio_fronteras_argentinas_ex_lote_hogar_n_45|b|barreal|-31.63386,-69.47511|Barrio Fronteras Argentinas (ex Lote Hogar Nº 45)
b_barrio_la_alameda|barrio_la_alameda|b|barreal|-31.67567,-69.48506|Barrio La Alameda
b_barrio_la_alumbrera|barrio_la_alumbrera|b|calingasta|-31.36027,-69.45032|Barrio La Alumbrera
b_barrio_lote_hogar_cerro_colorado_primera_etapa|barrio_lote_hogar_cerro_colorado_primera_etapa|b|barreal|-31.66035,-69.46049|Barrio Lote Hogar Cerro Colorado - Primera Etapa
b_barrio_lote_hogar_cerro_colorado_segunda_etapa|barrio_lote_hogar_cerro_colorado_segunda_etapa|b|barreal|-31.66059,-69.4597|Barrio Lote Hogar Cerro Colorado - Segunda Etapa
b_barrio_luis_echeverria|barrio_luis_echeverria|b|barreal|-31.64628,-69.47104|Barrio Luis Echeverría
b_barrio_mattas_ristol|barrio_mattas_ristol|b|barreal|-31.63566,-69.47482|Barrio Mattas-Ristol
b_barrio_nuestra_senora_de_la_merced|barrio_nuestra_senora_de_la_merced|b|tamberias|-31.46134,-69.41913|Barrio Nuestra Señora de la Merced
b_barrio_oficiales_de_gendarmeria|barrio_oficiales_de_gendarmeria|b|barreal|-31.65711,-69.46654|Barrio Oficiales de Gendarmería
b_barrio_pellegrini|barrio_pellegrini|b|barreal|-31.65965,-69.46269|Barrio Pellegrini
b_barrio_pituil_calingasta_conjunto_1|barrio_pituil_calingasta_conjunto_1|b|barreal|-31.67525,-69.48711|Barrio Pituil (Calingasta Conjunto 1)
b_barrio_rio_calingasta|barrio_rio_calingasta|b|calingasta|-31.33263,-69.42204|Barrio Río Calingasta
b_barrio_suboficiales_de_gendarmeria|barrio_suboficiales_de_gendarmeria|b|barreal|-31.65535,-69.4636|Barrio Suboficiales de Gendarmería
b_barrio_villa_pituil|barrio_villa_pituil|b|barreal|-31.6326,-69.47464|Barrio Villa Pituil
b_loteo_la_colmena|loteo_la_colmena|b|barreal|-31.64299,-69.47932|Loteo La Colmena
calingasta||d||-31.33452,-69.4207|Calingasta
p_alcaparrosa||p|calingasta|-31.30399,-69.41395|Alcaparrosa
p_alvarez_condarco||p|barreal|-32.00486,-69.74073|Álvarez Condarco
p_barrialito||p|calingasta|-31.36984,-69.53742|Barrialito
p_bella_vista||p|calingasta|-31.14955,-69.46614|Bella Vista
p_castano_nuevo||p|calingasta|-31.03716,-69.52421|Castaño Nuevo
p_castano_viejo||p|calingasta|-30.94432,-69.63692|Castaño Viejo
p_colon||p|tamberias|-31.42846,-69.40841|Colón
p_el_carrizal||p|barreal|-31.56935,-69.44386|El Carrizal
p_el_leoncito||p|barreal|-31.79585,-69.33382|El Leoncito
p_guanaquitos||p||-31.92825,-70.02133|Guanaquitos
p_hilario||p|tamberias|-31.47853,-69.40261|Hilario
p_la_alumbrera||p|calingasta|-31.3942,-69.72509|La Alumbrera
p_la_capilla||p|calingasta|-31.32366,-69.42778|La Capilla
p_laguna_blanca||p||-31.89334,-69.97974|Laguna Blanca
p_laguna_erizos||p||-31.68569,-70.29246|Laguna Erizos
p_la_isla||p|calingasta|-31.37864,-69.4163|La Isla
p_la_junta||p|barreal|-31.89652,-69.69685|La Junta
p_las_amarillas||p|barreal|-31.89954,-69.74168|Las Amarillas
p_las_hornillas||p|barreal|-32.02882,-69.75786|Las Hornillas
p_llanos_del_leoncito||p|calingasta|-30.87891,-69.41921|Llanos del Leoncito
p_los_azules||p||-31.09404,-70.27328|Los Azules
p_manantiales||p||-32.10127,-69.88214|Manantiales
p_mina_buenaventura||p||-30.3982,-69.94738|Mina Buenaventura
p_mina_casposo||p|calingasta|-31.21191,-69.62767|Mina Casposo
p_mina_el_pachon||p||-31.76,-70.41052|Mina El Pachón
p_pampa_del_leoncito||p|barreal|-31.81461,-69.44884|Pampa del Leoncito
p_placeta||p||-31.52272,-70.23578|Placeta
p_portezuelo_de_la_totora||p||-31.23526,-70.1429|Portezuelo de la Totora
p_puchuzun||p|calingasta|-31.13997,-69.4694|Puchuzún
p_rincones_de_araya||p||-31.19479,-70.22228|Rincones de Araya
p_sorocayense||p|barreal|-31.55767,-69.44345|Sorocayense
p_villa_corral||p|calingasta|-31.25253,-69.44452|Villa Corral
p_villa_nueva||p|calingasta|-31.05275,-69.49252|Villa Nueva
tamberias||d||-31.4581,-69.42155|Tamberías
`,
  capital: `
b_america||b|concepcion|-31.52382,-68.51283|Barrio América
b_arturo_frondizi||b|concepcion|-31.50815,-68.51087|Barrio Arturo Frondizi
b_barrio_12_de_octubre||b|trinidad|-31.55846,-68.52066|Barrio 12 de Octubre
b_barrio_15_de_diciembre||b|trinidad|-31.54985,-68.50911|Barrio 15 de Diciembre
b_barrio_15_de_mayo||b|trinidad|-31.55159,-68.50985|Barrio 15 de Mayo (Natania)
b_barrio_25_de_mayo||b|desamparados|-31.52594,-68.55013|Barrio 25 de Mayo
b_barrio_5_de_diciembre||b|concepcion|-31.51437,-68.54102|Barrio 5 de Diciembre
b_barrio_agros||b|desamparados|-31.53915,-68.55946|Barrio Agros
b_barrio_alto_verde||b|desamparados||Barrio Alto Verde (Loteo Alto Verde)
b_barrio_aromas_de_la_vid||b|desamparados|-31.51779,-68.54506|Barrio Aromas de la Vid
b_barrio_aromas_de_la_vid_ii||b|desamparados|-31.51697,-68.5456|Barrio Aromas de la Vid II
b_barrio_asociacion_bancaria||b|desamparados|-31.54434,-68.56|Barrio Asociación Bancaria (Barrio Bancario)
b_barrio_asuncion||b|desamparados|-31.51646,-68.54388|Barrio Asunción
b_barrio_bandera_argentina||b|concepcion|-31.5141,-68.51111|Barrio Bandera Argentina
b_barrio_bardiani||b|trinidad|-31.55581,-68.5202|Barrio Bardiani
b_barrio_canada||b|concepcion|-31.52671,-68.53668|Barrio Cañada
b_barrio_carolina_ii||b|desamparados|-31.54785,-68.54593|Barrio Carolina II
b_barrio_chacabuco||b|desamparados|-31.53138,-68.56763|Barrio Chacabuco
b_barrio_colon||b|desamparados|-31.51428,-68.54799|Barrio Colón
b_barrio_comandante_cabot||b|concepcion|-31.51083,-68.52746|Barrio Comandante Cabot
b_barrio_convieco||b|desamparados|-31.53488,-68.54671|Barrio Convieco
b_barrio_cooperarq_i||b|desamparados|-31.53967,-68.54807|Barrio Cooperarq I (El Portal)
b_barrio_cooperarq_iii||b|desamparados|-31.51639,-68.54893|Barrio Cooperarq III (Solares de Graffigna)
b_barrio_corrientes||b|concepcion|-31.51435,-68.51401|Barrio Corrientes
b_barrio_costa_canal||b|concepcion|-31.50971,-68.526|Barrio Costa Canal
b_barrio_costa_canal_iii||b|concepcion|-31.51132,-68.53476|Barrio Costa Canal III (Costa Canal 3)
b_barrio_cras||b|trinidad|-31.55073,-68.52852|Barrio CRAS (Centro Regional de Aguas Subterráneas)
b_barrio_del_carmen||b|desamparados|-31.52175,-68.55214|Barrio del Carmen
b_barrio_dorrego||b|concepcion|-31.51238,-68.52217|Barrio Dorrego
b_barrio_echeverria||b|concepcion|-31.51181,-68.53295|Barrio Echeverría
b_barrio_energia_san_juan||b|concepcion|-31.51345,-68.53882|Barrio Energía San Juan
b_barrio_enfermera_medina||b|desamparados|-31.52159,-68.55831|Barrio Enfermera Medina
b_barrio_estacion_wilkinson||b|desamparados|-31.5358,-68.56768|Barrio Estación Wilkinson
b_barrio_federacion_de_vinateros||b|desamparados|-31.54549,-68.55411|Barrio Federación de Viñateros
b_barrio_fermin_rodriguez||b|desamparados|-31.52611,-68.5603|Barrio Fermín Rodríguez
b_barrio_ferrocarril_norte||b|desamparados|-31.52452,-68.54065|Barrio Ferrocarril Norte
b_barrio_ferrocarril_sur||b|desamparados|-31.52874,-68.54066|Barrio Ferrocarril Sur
b_barrio_fray_mamerto_esquiu||b|trinidad|-31.54749,-68.51761|Barrio Fray Mamerto Esquiú
b_barrio_fray_santa_maria_de_oro||b|trinidad|-31.54917,-68.5193|Barrio Fray Santa María de Oro
b_barrio_fuva||b|desamparados|-31.52199,-68.56629|Barrio FUVA
b_barrio_general_acha||b|concepcion|-31.51243,-68.52748|Barrio General Acha
b_barrio_general_acha_ii||b|concepcion|-31.51115,-68.52505|Barrio General Acha II
b_barrio_general_guemes||b|trinidad|-31.54392,-68.52171|Barrio General Güemes
b_barrio_general_las_heras||b|desamparados|-31.54677,-68.54844|Barrio General Las Heras
b_barrio_general_paz||b|desamparados|-31.54199,-68.5475|Barrio General Paz
b_barrio_hidrauilica||b|trinidad|-31.56103,-68.52303|Barrio Hidráuilica
b_barrio_inta||b|desamparados|-31.5281,-68.54543|Barrio INTA
b_barrio_jardin_municipal||b|desamparados|-31.54576,-68.56096|Barrio Jardín Municipal
b_barrio_jardin_puertas_del_sol||b|desamparados|-31.52528,-68.552|Barrio Jardín Puertas del Sol
b_barrio_jardin_santa_cecilia||b|trinidad|-31.55062,-68.51181|Barrio Jardín Santa Cecilia
b_barrio_juan_xxiii||b|trinidad|-31.54525,-68.51309|Barrio Juan XXIII
b_barrio_la_fraternidad||b|concepcion|-31.51941,-68.53913|Barrio La Fraternidad
b_barrio_las_lilas||b|concepcion|-31.51229,-68.51363|Barrio Las Lilas
b_barrio_las_rosas||b|concepcion|-31.51325,-68.5123|Barrio Las Rosas
b_barrio_los_alamos||b|desamparados|-31.54324,-68.56523|Barrio Los Álamos (Natania XIII)
b_barrio_los_alamos_ii||b|desamparados|-31.54425,-68.56299|Barrio Los Álamos II
b_barrio_los_aromos||b|concepcion|-31.51729,-68.53798|Barrio Los Aromos (ProCreAr)
b_barrio_los_paraisos||b|desamparados|-31.54487,-68.54723|Barrio Los Paraísos
b_barrio_los_tilos||b|desamparados|-31.54246,-68.55438|Barrio Los Tilos
b_barrio_los_troncos||b|desamparados|-31.52788,-68.55911|Barrio Los Troncos
b_barrio_luis_cattani||b|concepcion|-31.51349,-68.52689|Barrio Luis Cattani
b_barrio_luz_y_fuerza||b|desamparados|-31.54166,-68.54544|Barrio Luz y Fuerza
b_barrio_maipu||b|concepcion|-31.52729,-68.50914|Barrio Maipú (Conjunto Habitacional)
b_barrio_maipu_ii||b|concepcion|-31.52751,-68.50959|Barrio Maipú II (Barrio Maipú - Segunda Etapa)
b_barrio_misiones||b|concepcion|-31.51411,-68.51576|Barrio Misiones
b_barrio_mitre||b|centro|-31.53675,-68.51192|Barrio Mitre
b_barrio_mutual_banco_san_juan||b|desamparados|-31.51622,-68.55139|Barrio Mutual Banco San Juan
b_barrio_natania_iii||b|trinidad|-31.54918,-68.50765|Barrio Natania III
b_barrio_natania_residencial||b|desamparados|-31.54224,-68.56273|Barrio Natania Residencial (Natania XIV)
b_barrio_necochea||b|concepcion|-31.51851,-68.51383|Barrio Necochea
b_barrio_norte||b|concepcion|-31.53016,-68.51083|Barrio Norte
b_barrio_n_porres||b|desamparados|-31.54452,-68.55108|Barrio N. Porres
b_barrio_nuevo_del_bono||b|desamparados|-31.54387,-68.55521|Barrio Nuevo del Bono
b_barrio_parque_de_mayo||b|desamparados|-31.52615,-68.54624|Barrio Parque de Mayo
b_barrio_parque_universitario||b|desamparados|-31.54155,-68.55978|Barrio Parque Universitario
b_barrio_patricias_sanjuaninas||b|desamparados|-31.52597,-68.56439|Barrio Patricias Sanjuaninas
b_barrio_ponce||b|desamparados|-31.53021,-68.54971|Barrio Ponce
b_barrio_provincia_de_tucuman||b|desamparados|-31.53997,-68.55948|Barrio Provincia de Tucumán
b_barrio_residencial||b|desamparados|-31.53613,-68.54937|Barrio Residencial
b_barrio_residencial_el_remanso||b|desamparados|-31.54522,-68.55601|Barrio Residencial El Remanso
b_barrio_residencial_tulum||b|desamparados|-31.53196,-68.56479|Barrio Residencial Tulum
b_barrio_rim_22||b|trinidad|-31.55673,-68.51966|Barrio RIM 22
b_barrio_robledal||b|desamparados|-31.53949,-68.54264|Barrio Robledal
b_barrio_san_antonio||b|concepcion|-31.51137,-68.51206|Barrio San Antonio
b_barrio_san_martin||b|concepcion|-31.52127,-68.52956|Barrio San Martín
b_barrio_santa_jacinta||b|trinidad|-31.56005,-68.52235|Barrio Santa Jacinta
b_barrio_santa_rosa||b|desamparados|-31.52372,-68.56622|Barrio Santa Rosa
b_barrio_santa_teresita||b|trinidad|-31.55311,-68.53571|Barrio Santa Teresita
b_barrio_saturnino_sarassa||b|trinidad|-31.55253,-68.50757|Barrio Saturnino Sarassa
b_barrio_smata||b|desamparados|-31.51463,-68.55508|Barrio SMATA
b_barrio_smata_ii||b|desamparados|-31.51259,-68.5549|Barrio SMATA II
b_barrio_solares_de_otono||b|trinidad|-31.55207,-68.50602|Barrio Solares de Otoño
b_barrio_solares_de_san_juan||b|trinidad|-31.55154,-68.50579|Barrio Solares de San Juan
b_barrio_solares_de_san_juan_ii||b|trinidad|-31.55346,-68.50461|Barrio Solares de San Juan II
b_barrio_solares_de_san_juan_iii||b|trinidad|-31.55344,-68.50362|Barrio Solares de San Juan III
b_barrio_solares_de_san_juan_iv||b|trinidad|-31.55338,-68.50292|Barrio Solares de San Juan IV
b_barrio_sur||b|trinidad|-31.55049,-68.51867|Barrio Sur
b_barrio_universitario||b|desamparados|-31.54251,-68.55817|Barrio Universitario
b_barrio_urquiza||b|concepcion|-31.52876,-68.53486|Barrio Urquiza
b_barrio_uruguay||b|concepcion|-31.51173,-68.53719|Barrio Uruguay
b_barrio_vesta||b|desamparados|-31.5247,-68.54357|Barrio Vesta
b_barrio_walter_melcher||b|desamparados|-31.53416,-68.55175|Barrio Walter Melcher
b_barrio_walter_melcher_i||b|trinidad|-31.54891,-68.51187|Barrio Walter Melcher I (Natania X)
b_conjunto_habitacional_neco_i||b|trinidad|-31.54737,-68.51445|Conjunto Habitacional NECO I (NECO 1)
b_del_bono||b||-31.53291,-68.55929|Barrio Del Bono
b_loteo_graffigna||b|desamparados|-31.52432,-68.55128|Loteo Graffigna
b_loteo_guarneri||b|trinidad|-31.5518,-68.53127|Loteo Guarneri
b_loteo_nuche||b|desamparados|-31.53728,-68.56133|Loteo Nuche
b_manantiales||b|trinidad|-31.55253,-68.52692|Barrio Manantiales
b_ricardo_lara||b|trinidad|-31.54727,-68.52573|Barrio R. Lara
b_san_martin||=|b_barrio_san_martin|-31.52127,-68.52956|Barrio San Martín
b_villa_alfonsina_storni||b|concepcion|-31.51195,-68.52073|Villa Alfonsina Storni
b_villa_carolina||b|trinidad|-31.55558,-68.51141|Villa Carolina
b_villa_del_carril||b|trinidad|-31.54655,-68.54073|Villa del Carril
b_villa_del_parque||b|desamparados|-31.53051,-68.54086|Villa del Parque
b_villa_don_manuel||b|concepcion|-31.52456,-68.53023|Villa Don Manuel
b_villa_don_pedro||b|desamparados|-31.5299,-68.56601|Villa Don Pedro
b_villa_dorrego||b|concepcion|-31.51337,-68.52288|Villa Dorrego
b_villa_dubos||b|desamparados|-31.53318,-68.55156|Villa Dubos
b_villa_el_pino||b|trinidad|-31.54653,-68.51132|Villa El Pino
b_villa_ferrocarril_belgrano||b|concepcion|-31.52455,-68.53706|Villa Ferrocarril Belgrano
b_villa_garbini||b|trinidad|-31.55009,-68.51399|Villa Garbini
b_villa_general_paz||b|desamparados|-31.54291,-68.54084|Villa General Paz
b_villa_gremoliche||b|concepcion|-31.51103,-68.52345|Villa Gremoliche
b_villa_izoriaga||b|trinidad|-31.55584,-68.53853|Villa Izoriaga
b_villa_juan_jufre||b|concepcion|-31.51843,-68.52194|Villa Juan Jufré
b_villa_licciardi||b|desamparados|-31.51524,-68.55696|Villa Licciardi
b_villa_mallea||b||-31.52676,-68.51728|Villa Mallea
b_villa_margarita||b|trinidad|-31.55139,-68.53671|Villa Margarita
b_villa_maturano||b|trinidad|-31.55795,-68.52825|Villa Maturano
b_villa_nueva||b|concepcion|-31.51427,-68.52859|Villa Nueva
b_villa_nuevo_palermo||b|desamparados|-31.53261,-68.56249|Villa Nuevo Palermo
b_villa_palermo||b|desamparados|-31.53619,-68.55873|Villa Palermo
b_villa_pontoriero||b|desamparados|-31.52193,-68.56157|Villa Pontoriero
b_villa_safe||b|desamparados|-31.51372,-68.55754|Villa Safe
b_villa_san_andres||b|desamparados|-31.54048,-68.56203|Villa San Andrés
b_villa_san_martin_sur||b|trinidad|-31.55267,-68.51338|Villa San Martín Sur
b_villa_santa_cruz||b|trinidad|-31.55659,-68.53224|Villa Santa Cruz
b_villa_santa_filomena||b|desamparados|-31.53981,-68.56531|Villa Santa Filomena
b_villa_santo_tomas||b|centro|-31.5367,-68.50839|Villa Santo Tomás
b_villa_timoteo_maradona||b|desamparados|-31.51168,-68.55052|Villa Timoteo Maradona
b_villa_union||b|desamparados|-31.52218,-68.56325|Villa Unión
b_villa_vargas||b|trinidad|-31.54866,-68.53068|Villa Vargas
b_villa_victoria||b|trinidad|-31.55136,-68.54122|Villa Victoria
centro||d||-31.53673,-68.51016|Centro
concepcion||d||-31.51655,-68.52425|Concepción
desamparados||d||-31.53156,-68.55432|Desamparados
trinidad||d||-31.55187,-68.51942|Trinidad
`,
  caucete: `
b_asentamiento_belgrano|asentamiento_belgrano|b|ciudad|-31.6378,-68.27701|Asentamiento Belgrano
b_asentamiento_calle_caseros|asentamiento_calle_caseros|b|las_talas_los_medanos|-31.6604,-68.24819|Asentamiento Calle Caseros
b_asentamiento_calle_corrientes|asentamiento_calle_corrientes|b|ciudad|-31.6415,-68.28372|Asentamiento Calle Corrientes
b_asentamiento_costa_canal|asentamiento_costa_canal|b|pie_de_palo|-31.6373,-68.2391|Asentamiento Costa Canal
b_asentamiento_los_medanos|asentamiento_los_medanos|b|pie_de_palo|-31.60886,-68.26441|Asentamiento Los Médanos
b_asentamiento_loteo_ferrocarril|asentamiento_loteo_ferrocarril|b|las_talas_los_medanos|-31.65881,-68.2201|Asentamiento Loteo Ferrocarril
b_asentamiento_pozo_los_algarrobos|asentamiento_pozo_los_algarrobos|b|las_talas_los_medanos|-31.67469,-68.23735|Asentamiento Pozo Los Algarrobos
b_asentamiento_villa_industrial|asentamiento_villa_industrial|b|ciudad|-31.64363,-68.28495|Asentamiento Villa Industrial
b_barrio_12_de_octubre|barrio_12_de_octubre|b|pie_de_palo|-31.64026,-68.23322|Barrio 12 de Octubre
b_barrio_9_de_julio|barrio_9_de_julio|b|ciudad|-31.67012,-68.31755|Barrio 9 de Julio
b_barrio_alem|barrio_alem|b|ciudad|-31.66261,-68.27808|Barrio Alem
b_barrio_area_i|barrio_area_i|b|ciudad|-31.6558,-68.28497|Barrio Área I
b_barrio_area_ii|barrio_area_ii|b|ciudad|-31.64971,-68.27696|Barrio Área II
b_barrio_bermejo|barrio_bermejo|b|ciudad|-31.66422,-68.26893|Barrio Bermejo
b_barrio_caucete|barrio_caucete|b|ciudad|-31.6489,-68.27258|Barrio Caucete
b_barrio_caucete_conjunto_iv_conjunto_4|barrio_caucete_conjunto_iv_conjunto_4|b|ciudad|-31.66216,-68.28027|Barrio Caucete Conjunto IV (Conjunto 4)
b_barrio_cesar_aguilar|barrio_cesar_aguilar|b|ciudad|-31.64884,-68.27864|Barrio César Aguilar
b_barrio_cura_brochero|barrio_cura_brochero|b|ciudad|-31.66999,-68.27425|Barrio Cura Brochero
b_barrio_el_algarrobo_sectores_1_y_2|barrio_el_algarrobo_sectores_1_y_2|b|ciudad|-31.63966,-68.26968|Barrio El Algarrobo - Sectores 1 y 2
b_barrio_emilio_enoe_mendoza|barrio_emilio_enoe_mendoza|b|ciudad|-31.6635,-68.27231|Barrio Emilio Enoé Mendoza
b_barrio_empleados_municipales|barrio_empleados_municipales|b|ciudad|-31.65107,-68.28772|Barrio Empleados Municipales
b_barrio_felipe_cobas|barrio_felipe_cobas|b||-31.65923,-68.28167|Barrio Felipe Cobas
b_barrio_guayaguas|barrio_guayaguas|b|ciudad|-31.66459,-68.28359|Barrio Guayaguas
b_barrio_guayama|barrio_guayama|b|ciudad|-31.66348,-68.26456|Barrio Guayama
b_barrio_huarpes|barrio_huarpes|b|ciudad|-31.65551,-68.27361|Barrio Huarpes
b_barrio_ignacio_de_la_roza|barrio_ignacio_de_la_roza|b|ciudad|-31.65035,-68.27533|Barrio Ignacio de la Roza
b_barrio_industrial|barrio_industrial|b|villa_independencia|-31.64137,-68.28499|Barrio Industrial
b_barrio_juan_jufre|barrio_juan_jufre|b|ciudad|-31.65327,-68.28607|Barrio Juan Jufré
b_barrio_justo_p_castro_i|barrio_justo_p_castro_i|b|ciudad|-31.64621,-68.2896|Barrio Justo P. Castro I
b_barrio_justo_p_castro_ii|barrio_justo_p_castro_ii|b|ciudad|-31.66383,-68.27057|Barrio Justo P. Castro II
b_barrio_justo_p_castro_iii|barrio_justo_p_castro_iii|b|ciudad|-31.6492,-68.26933|Barrio Justo P. Castro III
b_barrio_justo_p_castro_iv||b|ciudad|-31.62794,-68.30207|Justo P. Castro IV
b_barrio_justo_p_castro_iv_sector_norte|barrio_justo_p_castro_iv_sector_norte|b|villa_independencia|-31.62792,-68.29875|Barrio Justo P. Castro IV Sector Norte
b_barrio_justo_p_castro_iv_sector_sur|barrio_justo_p_castro_iv_sector_sur|b|villa_independencia|-31.62884,-68.30267|Barrio Justo P. Castro IV Sector Sur
b_barrio_la_esperanza|barrio_la_esperanza|b|las_talas_los_medanos|-31.70373,-68.28496|Barrio La Esperanza
b_barrio_las_moritas|barrio_las_moritas|b|villa_independencia|-31.62419,-68.30414|Barrio Las Moritas
b_barrio_los_olivos|barrio_los_olivos|b|ciudad|-31.66563,-68.27578|Barrio Los Olivos
b_barrio_marayes|barrio_marayes|b|ciudad|-31.65108,-68.26983|Barrio Marayes
b_barrio_niquizanga|barrio_niquizanga|b|ciudad|-31.6613,-68.28974|Barrio Niquizanga
b_barrio_oscar_raul_gomez_ex_lote_hogar_n_37|barrio_oscar_raul_gomez_ex_lote_hogar_n_37|b|las_talas_los_medanos|-31.66529,-68.24369|Barrio Oscar Raúl Gómez (ex Lote Hogar Nº 37)
b_barrio_papa_francisco|barrio_papa_francisco|b|el_rincon|-31.59011,-68.30609|Barrio Papa Francisco
b_barrio_pie_de_palo|barrio_pie_de_palo|b|villa_independencia|-31.63662,-68.28094|Barrio Pie de Palo
b_barrio_rincon_del_este|barrio_rincon_del_este|b|ciudad|-31.65278,-68.27047|Barrio Rincón del Este
b_barrio_ruta_20|barrio_ruta_20|b|ciudad|-31.65751,-68.26915|Barrio Ruta 20
b_barrio_san_juan_iii|barrio_san_juan_iii|b|ciudad|-31.66178,-68.26455|Barrio San Juan III
b_barrio_san_martin|barrio_san_martin|b||-31.62829,-68.24249|Barrio San Martín
b_barrio_san_nicolas|barrio_san_nicolas|b|ciudad|-31.66163,-68.2873|Barrio San Nicolás
b_barrio_uta_caucete|barrio_uta_caucete|b|ciudad|-31.66378,-68.27855|Barrio UTA Caucete
b_barrio_vallecito|barrio_vallecito|b|vallecito|-31.73728,-67.98704|Barrio Vallecito
bermejo||l||-31.58851,-67.65699|Bermejo
b_loteo_rincon_veneto|loteo_rincon_veneto|b|ciudad|-31.66218,-68.27495|Loteo Rincón Veneto
b_loteo_solares_de_pie_de_palo|loteo_solares_de_pie_de_palo|b|ciudad|-31.66679,-68.26622|Loteo Solares de Pie de Palo
b_villa_el_parque|villa_el_parque|b|villa_independencia|-31.64346,-68.28833|Villa El Parque
b_villa_etelvina|villa_etelvina|b|ciudad|-31.64237,-68.28143|Villa Etelvina
b_villa_juanita|villa_juanita|b|ciudad|-31.65977,-68.27472|Villa Juanita
b_villa_las_rosas|villa_las_rosas|b|ciudad|-31.66841,-68.27465|Villa Las Rosas
b_villa_palacios_villa_palacio|villa_palacios_villa_palacio|b|ciudad|-31.69767,-68.2997|Villa Palacios (Villa Palacio)
b_villa_rivadavia|villa_rivadavia|b|ciudad|-31.6377,-68.27382|Villa Rivadavia
b_villa_santa_isabel|villa_santa_isabel|b|ciudad|-31.66765,-68.27951|Villa Santa Isabel
ciudad||d||-31.65148,-68.28198|Caucete Ciudad
el_rincon||l||-31.67013,-68.31731|El Rincón
las_talas|las-talas-localidad|l|las_talas_los_medanos|-31.59701,-68.27392|Las Talas
las_talas_los_medanos|las-talas|l||-31.59679,-68.27518|Las Talas – Los Médanos
los_medanos||l|las_talas_los_medanos|-31.60423,-68.26963|Los Médanos
marayes||l||-31.46344,-67.35151|Marayes
p_divisoria||p|el_rincon|-31.70365,-68.28479|Divisoria
p_guayamas||p|pie_de_palo|-31.71941,-68.1337|Guayamas
pie_de_palo||l||-31.66127,-68.2197|Pie de Palo
p_laguna_seca|laguna-seca-caucete|p|bermejo|-31.57694,-67.52566|Laguna Seca
p_la_puntilla|la-puntilla-caucete|p|las_talas_los_medanos|-31.59023,-68.30605|La Puntilla
p_las_chacras|las-chacras-caucete|p|marayes|-31.27998,-67.52756|Las Chacras
p_las_liebres||p||-31.88859,-66.89348|Las Liebres
p_nikizanga||p|bermejo|-31.68137,-67.80026|Nikizanga
p_pozo_de_los_algarrobos||p|pie_de_palo|-31.67858,-68.23279|Pozo de los Algarrobos
vallecito||l||-31.73464,-67.98287|Vallecito
villa_independencia||l||-31.62458,-68.31392|Villa Independencia
`,
  chimbas: `
b_asentamiento_fe_y_esperanza||b|chimbas|-31.50349,-68.50907|Asentamiento Fe y Esperanza
b_asentamiento_jose_ignacio_diaz||b|chimbas|-31.49288,-68.5226|Asentamiento José Ignacio Díaz
b_asentamiento_loteo_13_de_mayo||b|chimbas|-31.49982,-68.51435|Asentamiento Loteo 13 de Mayo
b_asentamiento_malvinas_2||b|chimbas|-31.5053,-68.61333|Asentamiento Malvinas 2
b_barrio_17_de_octubre||b|chimbas|-31.50409,-68.58698|Barrio 17 de Octubre
b_barrio_19_de_abril||b|chimbas|-31.4834,-68.54092|Barrio 19 de Abril
b_barrio_1_de_noviembre||b|chimbas|-31.50464,-68.53561|Barrio 1° de Noviembre (Barrio Primero de Noviembre - Sindicato de Panaderos)
b_barrio_20_de_junio||b|chimbas|-31.49585,-68.52282|Barrio 20 de Junio (Barrio AMPE 20 de Junio - Asociación Mutual del Personal del Estado)
b_barrio_25_de_diciembre||b|chimbas|-31.49563,-68.52826|Barrio 25 de Diciembre (ex Lote Hogar Nº 7)
b_barrio_2_de_abril||b|chimbas|-31.47194,-68.51518|Barrio 2 de Abril
b_barrio_5_de_octubre||b|chimbas|-31.4853,-68.53566|Barrio 5 de Octubre
b_barrio_agua_y_energia||b|chimbas|-31.50511,-68.52976|Barrio Agua y Energía (Luz y Fuerza I)
b_barrio_andacollo_6||b|chimbas|-31.4994,-68.53563|Barrio Andacollo 6 (Andacollo VI)
b_barrio_andacollo_i||b|chimbas|-31.48884,-68.535|Barrio Andacollo I
b_barrio_andacollo_ii||b|chimbas|-31.48849,-68.53086|Barrio Andacollo II
b_barrio_ara_san_juan||b|chimbas|-31.50831,-68.55916|Barrio ARA San Juan (ex Chimbas Conjunto IV)
b_barrio_arenales||b|chimbas|-31.50134,-68.56871|Barrio Arenales
b_barrio_asociacion_civil_22_de_diciembre||b|chimbas|-31.49501,-68.55382|Barrio Asociación Civil 22 de Diciembre (Trabajadores de Farmacia)
b_barrio_buenos_aires||b|chimbas|-31.50665,-68.51921|Barrio Buenos Aires
b_barrio_catamarca||b|chimbas|-31.49488,-68.562|Barrio Catamarca
b_barrio_centenario||b|chimbas|-31.47746,-68.52706|Barrio Centenario
b_barrio_centinela_iii||b|chimbas|-31.50255,-68.53689|Barrio Centinela III
b_barrio_cgt_chimbas||b|chimbas|-31.49895,-68.5108|Barrio CGT Chimbas
b_barrio_chimbas||=|b_barrio_chimbas_ii|-31.50124,-68.52394|Barrio Chimbas
b_barrio_chimbas_cipolletti||b|chimbas|-31.49854,-68.56851|Barrio Chimbas Cipolletti
b_barrio_chimbas_conjunto_ii||b|chimbas|-31.48862,-68.5279|Barrio Chimbas Conjunto II (Conjunto 2)
b_barrio_chimbas_conjunto_iii||b|chimbas|-31.48177,-68.50465|Barrio Chimbas Conjunto III (Conjunto 3)
b_barrio_chimbas_conjunto_ix||b|chimbas|-31.49559,-68.52448|Barrio Chimbas Conjunto IX (Conjunto 9)
b_barrio_chimbas_conjunto_unico||b|chimbas|-31.48206,-68.50626|Barrio Chimbas Conjunto Único
b_barrio_chimbas_conjunto_v||b|chimbas|-31.49163,-68.55588|Barrio Chimbas Conjunto V (Conjunto 5)
b_barrio_chimbas_conjunto_viii||b|chimbas|-31.49894,-68.55437|Barrio Chimbas Conjunto VIII (Conjunto 8)
b_barrio_chimbas_conjunto_x||b|chimbas|-31.49297,-68.57281|Barrio Chimbas Conjunto X (Conjunto 10)
b_barrio_chimbas_conjunto_xi||b|chimbas|-31.48268,-68.50815|Barrio Chimbas Conjunto XI (Conjunto 11)
b_barrio_chimbas_conjunto_xiii||b|chimbas|-31.49212,-68.56468|Barrio Chimbas Conjunto XIII (Conjunto 13)
b_barrio_chimbas_ii||b|chimbas|-31.50124,-68.52394|Barrio Chimbas II
b_barrio_circulo_policial||b|chimbas|-31.50428,-68.59323|Barrio Círculo Policial
b_barrio_colonial||b|chimbas|-31.50689,-68.57269|Barrio Colonial
b_barrio_comuna_san_miguel||b|chimbas|-31.49952,-68.49259|Barrio Comuna San Miguel
b_barrio_cooperativa_30_de_agosto||b|chimbas|-31.50912,-68.5573|Barrio Cooperativa 30 de Agosto
b_barrio_costanera_iii||b|chimbas|-31.50463,-68.58988|Barrio Costanera III
b_barrio_crucero_ara_general_belgrano||b|chimbas|-31.50457,-68.59517|Barrio Crucero ARA General Belgrano
b_barrio_del_inca||b|chimbas|-31.48521,-68.53647|Barrio del Inca
b_barrio_del_prado||b|chimbas|-31.49406,-68.52801|Barrio del Prado
b_barrio_doctor_leopoldo_bravo||b|chimbas|-31.50099,-68.53362|Barrio Doctor Leopoldo Bravo (ex Lote Hogar Nº 1)
b_barrio_el_alba||b|chimbas|-31.47594,-68.52449|Barrio El Alba
b_barrio_el_chanar||b|chimbas|-31.49395,-68.56835|Barrio El Chañar
b_barrio_florentino_ameghino||b|chimbas|-31.49334,-68.55229|Barrio Florentino Ameghino
b_barrio_fragata_sarmiento||b|chimbas|-31.50584,-68.59516|Barrio Fragata Sarmiento
b_barrio_jardines_del_sol||b|chimbas|-31.50342,-68.55062|Barrio Jardines del Sol
b_barrio_juan_pablo_ii||b|chimbas|-31.50231,-68.49912|Barrio Juan Pablo II
b_barrio_juan_xxiii||b|chimbas|-31.50164,-68.50042|Barrio Juan XXIII
b_barrio_la_amistad||b|chimbas|-31.49629,-68.5709|Barrio La Amistad
b_barrio_la_estancia||b|chimbas|-31.50721,-68.58633|Barrio La Estancia
b_barrio_la_pampa||b|chimbas|-31.50383,-68.51958|Barrio La Pampa
b_barrio_laprida||b|chimbas|-31.50981,-68.53978|Barrio Laprida
b_barrio_las_alondras||b|chimbas|-31.4804,-68.53046|Barrio Las Alondras
b_barrio_las_calandrias||b|chimbas|-31.49435,-68.57271|Barrio Las Calandrias (Barrio Calandrias)
b_barrio_l_bravo||b|chimbas|-31.49923,-68.53575|Barrio L. Bravo
b_barrio_lebensohn||b|chimbas|-31.50731,-68.53002|Barrio Lebensohn
b_barrio_los_alerces||b|chimbas|-31.5095,-68.58239|Barrio Los Alerces
b_barrio_los_andes||b|chimbas|-31.50176,-68.51381|Barrio Los Andes
b_barrio_los_arces||b|chimbas|-31.49502,-68.55672|Barrio Los Arces (Barrio Chimbas Conjunto VI - Conjunto 6)
b_barrio_los_cardos||b|chimbas|-31.47805,-68.51387|Barrio Los Cardos
b_barrio_los_nevados||b|chimbas|-31.4975,-68.54208|Barrio Los Nevados
b_barrio_los_nogales_ii||b|chimbas|-31.50799,-68.58162|Barrio Los Nogales II
b_barrio_los_pinos||b||-31.50852,-68.59258|Barrio Los Pinos
b_barrio_los_surcos||b|chimbas|-31.49342,-68.5446|Barrio Los Surcos (Conjunto Habitacional Los Surcos)
b_barrio_los_tamarindos||b|chimbas|-31.50676,-68.55151|Barrio Los Tamarindos
b_barrio_los_toneles||b|chimbas|-31.50005,-68.55837|Barrio Los Toneles
b_barrio_luz_y_fuerza_iii||b|chimbas|-31.50968,-68.5595|Barrio Luz y Fuerza III
b_barrio_martin_fierro||b|chimbas|-31.49729,-68.546|Barrio Martín Fierro
b_barrio_martin_miguel_de_guemes||b|chimbas|-31.49348,-68.55006|Barrio Martín Miguel de Güemes
b_barrio_mercedario||b|chimbas|-31.50131,-68.52124|Barrio Mercedario
b_barrio_natania_viii||b|chimbas|-31.48236,-68.5427|Barrio Natania VIII (Natania 8 - Chimbas)
b_barrio_necochea||b|chimbas|-31.4777,-68.51223|Barrio Necochea
b_barrio_nueva_argentina||b|chimbas|-31.50466,-68.55984|Barrio Nueva Argentina
b_barrio_parque_independencia||b|chimbas|-31.50553,-68.52213|Barrio Parque Independencia (FAECAPP)
b_barrio_pateta||b|chimbas|-31.50734,-68.52708|Barrio Pateta
b_barrio_pedregal_sectores_1_2_3||b|chimbas|-31.49459,-68.56501|Barrio Pedregal Sectores 1-2-3
b_barrio_rene_favaloro||b|chimbas|-31.50083,-68.56626|Barrio René Favaloro
b_barrio_resero||b|chimbas|-31.5039,-68.5124|Barrio Resero
b_barrio_sancassani||b|chimbas|-31.50023,-68.53776|Barrio Sancassani (ex Lote Hogar Nº 8)
b_barrio_san_cayetano||b|chimbas|-31.49463,-68.55917|Barrio San Cayetano
b_barrio_san_francisco||b|chimbas|-31.5057,-68.55769|Barrio San Francisco
b_barrio_san_francisco_ii||b|chimbas|-31.50462,-68.5578|Barrio San Francisco II
b_barrio_san_patricio||b|chimbas|-31.50924,-68.55182|Barrio San Patricio
b_barrio_san_ramon||b|chimbas|-31.49232,-68.5224|Barrio San Ramón
b_barrio_santa_clara_de_asis||b|chimbas|-31.49547,-68.52675|Barrio Santa Clara de Asís
b_barrio_santa_cruz||b|chimbas|-31.49116,-68.53944|Barrio Santa Cruz
b_barrio_santa_maria||b|chimbas|-31.47844,-68.50577|Barrio Santa María
b_barrio_santo_domingo||b|chimbas|-31.50872,-68.5455|Barrio Santo Domingo
b_barrio_sarmiento||b|chimbas|-31.50127,-68.52968|Barrio Sarmiento
b_barrio_siete_conjuntos_ii||b|chimbas|-31.49419,-68.56356|Barrio Siete Conjuntos II
b_barrio_soldado_argentino||b|chimbas|-31.5013,-68.53765|Barrio Soldado Argentino
b_barrio_talacasto||b|chimbas|-31.49161,-68.56288|Barrio Talacasto
b_barrio_transito_de_oro||b|chimbas|-31.49284,-68.56687|Barrio Tránsito de Oro
b_barrio_villa_paula||b|chimbas|-31.47821,-68.51093|Barrio Villa Paula
b_barrio_virgen_de_andacollo_i||=|b_barrio_andacollo_i|-31.48884,-68.535|Barrio Virgen de Andacollo I
b_barrio_virgen_de_fatima||b|chimbas|-31.5024,-68.51013|Barrio Virgen de Fátima (ex Lote Hogar Nº 23)
b_loteo_arustiza||b|chimbas|-31.50482,-68.52731|Loteo Arustiza
b_loteo_palmares_del_norte_i||b|chimbas|-31.49294,-68.55621|Loteo Palmares del Norte I
b_loteo_providencia||b|chimbas|-31.48175,-68.53853|Loteo Providencia
b_loteo_publico_piedra_buena||b|chimbas|-31.50559,-68.55103|Loteo Público Piedra Buena (PiedraBuena)
b_loteo_salta||b|chimbas|-31.49907,-68.54449|Loteo Salta
b_loteo_sol_del_norte||b|chimbas|-31.5036,-68.53473|Loteo Sol del Norte
b_loteo_villa_mogote||b|chimbas|-31.49859,-68.45879|Loteo Villa Mogote
b_villa_ariza_ii||b|chimbas|-31.49068,-68.53597|Villa Ariza II
b_villa_beltran||b|chimbas|-31.48373,-68.53337|Villa Beltrán
b_villa_centenario||b|chimbas|-31.48215,-68.52722|Villa Centenario
b_villa_del_sur||b|chimbas|-31.50062,-68.49818|Villa del Sur
b_villa_el_salvador||b|chimbas|-31.50844,-68.53519|Villa El Salvador
b_villa_fe_y_esperanza||b|chimbas|-31.50048,-68.49648|Villa Fe y Esperanza
b_villa_lucrecia||b|chimbas|-31.49304,-68.52516|Villa Lucrecia
b_villa_maria||b|chimbas|-31.47817,-68.52167|Villa María
b_villa_mariano_moreno||b||-31.46521,-68.51751|Villa Mariano Moreno
b_villa_morrone||b|chimbas|-31.50536,-68.56633|Villa Morrone
b_villa_obrera||b||-31.50706,-68.59946|Villa Obrera
b_villa_observatorio||b||-31.50897,-68.61786|Villa Observatorio
b_villa_paula_albarracin_de_sarmiento||b|chimbas|-31.49329,-68.53548|Villa Paula Albarracín de Sarmiento
b_villa_pueyrredon||b|chimbas|-31.50378,-68.60734|Villa Pueyrredón
b_villa_ramos||b|chimbas|-31.49122,-68.53485|Villa Ramos
b_villa_ross||b|chimbas|-31.4954,-68.54715|Villa Ross
b_villa_san_isidro||b|chimbas|-31.491,-68.52445|Villa San Isidro
b_villa_san_jose||b|chimbas|-31.50635,-68.5425|Villa San José
b_villa_san_martin_de_porres||b|chimbas|-31.50094,-68.51661|Villa San Martín de Porres
b_villa_sarmiento||b|chimbas|-31.49815,-68.52999|Villa Sarmiento
b_villa_union||b|chimbas|-31.4966,-68.55183|Villa Unión
b_villa_videla||b|chimbas|-31.48106,-68.48949|Villa Videla
chimbas||d||-31.49327,-68.53257|Chimbas
`,
  iglesia: `
angualasto||d|||Angualasto
b_barrio_america|barrio_america|b|rodeo|-30.21567,-69.1426|Barrio América
b_barrio_cuesta_del_viento|barrio_cuesta_del_viento|b|rodeo|-30.20712,-69.11542|Barrio Cuesta del Viento
b_barrio_el_milagro|barrio_el_milagro|b|rodeo|-30.21074,-69.13966|Barrio El Milagro
b_barrio_federico_cantoni_barrio_rodeo_iv|barrio_federico_cantoni_barrio_rodeo_iv|b|rodeo|-30.21026,-69.13098|Barrio Federico Cantoni (Barrio Rodeo IV)
b_barrio_las_cortaderas|barrio_las_cortaderas|b|villa_iglesia|-30.41634,-69.21931|Barrio Las Cortaderas
b_barrio_las_lomas|barrio_las_lomas|b|las_flores|-30.31711,-69.20373|Barrio Las Lomas
b_barrio_maria_auxiliadora_asociacion_oasis_cordillerano|barrio_maria_auxiliadora_asociacion_oasis_cordillerano|b|angualasto|-30.06794,-69.17199|Barrio María Auxiliadora (Asociación Oasis Cordillerano)
b_barrio_oasis_barrio_oasis_cordillerano|barrio_oasis_barrio_oasis_cordillerano|b|villa_iglesia|-30.41596,-69.22063|Barrio Oasis (Barrio Oasis Cordillerano)
b_barrio_puente_verde|barrio_puente_verde|b|rodeo|-30.20839,-69.12413|Barrio Puente Verde
b_barrio_real|barrio_real|b|villa_iglesia|-30.41108,-69.22436|Barrio Real
b_barrio_ulises_i|barrio_ulises_i|b|rodeo|-30.20485,-69.11616|Barrio Ulises I
b_barrio_villa_iglesia|barrio_villa_iglesia|b|villa_iglesia|-30.41532,-69.21948|Barrio Villa Iglesia
b_complejo_los_arrayanes|complejo_los_arrayanes|b|rodeo|-30.20524,-69.11405|Complejo Los Arrayanes
bella_vista||d||-30.43191,-69.24656|Bella Vista
las_flores||d||-30.32249,-69.2043|Las Flores
p_achango||p|las_flores|-30.28914,-69.19788|Achango
p_agua_del_godo||p||-29.24305,-69.35383|Agua del Godo
p_arrequintin||p|villa_iglesia|-30.3897,-69.58901|Arrequintín
p_banitos_de_chollay||p||-29.19746,-69.69396|Bañitos de Chollay
p_barreal_blanco||p|villa_iglesia|-30.57377,-69.10701|Barreal Blanco
p_bauchaceta||p|villa_iglesia|-30.51081,-69.46021|Bauchaceta
p_buena_esperanza||p|angualasto|-30.05022,-69.16252|Buena Esperanza
p_campamento_la_brea||p||-28.68566,-69.3142|Campamento La Brea
p_campamento_pircas||p||-28.50739,-69.48515|Campamento Pircas
p_campamento_soberado||p||-29.19209,-69.87273|Campamento Soberado
p_campamento_veladero||p||-29.40879,-69.89502|Campamento Veladero
p_campanario||p|villa_iglesia|-30.37319,-69.20104|Campanario
p_campo_de_chita||p|villa_iglesia|-30.54885,-69.50448|Campo de Chita
p_campo_pismanta||p|villa_iglesia|-30.43679,-69.44976|Campo Pismanta
p_carrizalito||p|angualasto|-29.80464,-69.15876|Carrizalito
p_cerro_coronel||p|villa_iglesia|-30.59034,-69.06282|Cerro Coronel
p_chinguillos||p|angualasto|-29.71193,-69.16027|Chinguillos
p_colanguil||p|angualasto|-30.03435,-69.28711|Colangüil
p_colo_colo||p|villa_iglesia|-30.66188,-69.52686|Colo Colo
p_colola||p|rodeo||Colola
p_dique_cuesta_del_viento||p|rodeo|-30.19339,-69.06344|Dique Cuesta del Viento
p_el_arenal||p|tudcum|-30.34762,-69.7148|El Arenal
p_el_carrizal||p|angualasto|-30.01149,-69.06445|El Carrizal
p_el_jarillal||p|las_flores||El Jarillal
p_el_lavadero||p||-29.57916,-69.29334|El Lavadero
p_el_llano||p|las_flores|-30.30836,-69.21898|El Llano
p_fierro_nuevo||p||-29.45018,-69.47394|Fierro Nuevo
p_fierro_viejo||p||-29.44674,-69.41517|Fierro Viejo
p_guardia_vieja||p|villa_iglesia|-30.39249,-69.57126|Guardia Vieja
p_junta_de_las_taguas||p||-29.34175,-69.59517|Junta de las Taguas
p_junta_de_los_champones||p||-29.80916,-69.67716|Junta de los Champones
p_la_chigua||p|angualasto|-29.86758,-69.14882|La Chigua
p_llanos_de_san_guillermo||p||-29.40152,-69.26102|Llanos de San Guillermo
p_los_corrales||p|tudcum|-30.27155,-69.79353|Los Corrales
p_maipirinqui||p|villa_iglesia||Maipirinqui
p_maliman||p|angualasto|-29.95856,-69.17897|Malimán
p_maliman_de_arriba||p|p_maliman|-29.93439,-69.1698|Malimán de Arriba
p_mina_las_carachas||p||-28.80417,-69.43676|Mina Las Carachas
p_minas_de_pinto||p|villa_iglesia|-30.48898,-69.70018|Minas de Pinto
p_mina_veladero||p||-29.35364,-69.942|Mina Veladero
p_paso_del_agua_negra||p|rodeo|-30.19558,-69.82178|Paso del Agua Negra
p_paso_pascua_lama||p||-29.32843,-69.99836|Paso Pascua Lama
p_pismanta||l|las_flores|-30.28023,-69.22795|Pismanta
p_quebrada_de_alcaparrosa||p||-29.49235,-69.19962|Quebrada de Alcaparrosa
p_tocota||p|villa_iglesia|-30.66534,-69.43853|Tocota
p_zonda||p|villa_iglesia|-30.39258,-69.21016|Zonda
rodeo||d||-30.21016,-69.13159|Rodeo (incl. Colola)
tudcum||d||-30.18816,-69.27074|Tudcum
villa_iglesia||d||-30.41106,-69.2237|Villa Iglesia
`,
  jachal: `
b_barrio_17_de_octubre|barrio_17_de_octubre|b|san_jose_de_jachal|-30.24491,-68.75683|Barrio 17 de Octubre
b_barrio_asociacion_civil_jardin_policial_zona_norte|barrio_asociacion_civil_jardin_policial_zona_norte|b|san_jose_de_jachal|-30.23894,-68.75567|Barrio Asociación Civil Jardín Policial - Zona Norte
b_barrio_bicentenario_1_barrio_jachal_conjunto_2|barrio_bicentenario_1_barrio_jachal_conjunto_2|b|san_jose_de_jachal|-30.25038,-68.74687|Barrio Bicentenario 1 (Barrio Jáchal Conjunto 2)
b_barrio_bicentenario_2_barrio_jachal_conjunto_3|barrio_bicentenario_2_barrio_jachal_conjunto_3|b|san_jose_de_jachal|-30.23066,-68.75715|Barrio Bicentenario 2 (Barrio Jáchal Conjunto 3)
b_barrio_cauquenes_i_cauquenes_1|barrio_cauquenes_i_cauquenes_1|b|san_jose_de_jachal|-30.24187,-68.75268|Barrio Cauquenes I (Cauquenes 1)
b_barrio_conjunto_4_alto_huaco|barrio_conjunto_4_alto_huaco|b|huaco|-30.13688,-68.52016|Barrio Conjunto 4 Alto Huaco
b_barrio_consorcio_28_de_agosto_barrio_28_de_agosto|barrio_consorcio_28_de_agosto_barrio_28_de_agosto|b|san_jose_de_jachal|-30.24057,-68.75624|Barrio Consorcio 28 de Agosto (Barrio 28 de Agosto)
b_barrio_cooperativa_pismanta_iii_barrio_pismanta_3|barrio_cooperativa_pismanta_iii_barrio_pismanta_3|b|san_jose_de_jachal|-30.23471,-68.75729|Barrio Cooperativa Pismanta III (Barrio Pismanta 3)
b_barrio_cooperativa_pismanta_ii_pismanta_2|barrio_cooperativa_pismanta_ii_pismanta_2|b|san_jose_de_jachal|-30.23694,-68.75935|Barrio Cooperativa Pismanta II (Pismanta 2)
b_barrio_cooperativa_pismanta_pismanta_1|barrio_cooperativa_pismanta_pismanta_1|b|san_jose_de_jachal|-30.23603,-68.75643|Barrio Cooperativa Pismanta (Pismanta 1)
b_barrio_don_segundo|barrio_don_segundo|b|san_isidro|-30.14124,-68.70604|Barrio Don Segundo
b_barrio_evita|barrio_evita|b|villa_mercedes|-30.10556,-68.70349|Barrio Evita
b_barrio_fronteras_argentinas|barrio_fronteras_argentinas|b|san_jose_de_jachal|-30.24317,-68.73215|Barrio Fronteras Argentinas
b_barrio_hipolito_yrigoyen|barrio_hipolito_yrigoyen|b|san_jose_de_jachal|-30.22899,-68.75683|Barrio Hipólito Yrigoyen
b_barrio_ipv_jachal_conjunto_1_niquivil|barrio_ipv_jachal_conjunto_1_niquivil|b|niquivil|-30.39249,-68.69306|Barrio IPV Jáchal Conjunto 1 Niquivil
b_barrio_jachal_conjunto_5|barrio_jachal_conjunto_5|b|villa_mercedes|-30.1178,-68.70243|Barrio Jáchal Conjunto 5
b_barrio_los_nogales_i|barrio_los_nogales_i|b|huaco|-30.15173,-68.48188|Barrio Los Nogales I
b_barrio_los_trigales|barrio_los_trigales|b|san_jose_de_jachal|-30.24633,-68.75787|Barrio Los Trigales
b_barrio_malvinas_argentinas|barrio_malvinas_argentinas|b|villa_malvinas_argentinas|-30.22311,-68.7334|Barrio Malvinas Argentinas
b_barrio_mar_del_plata|barrio_mar_del_plata|b|villa_mercedes|-30.11677,-68.70277|Barrio Mar del Plata
b_barrio_nuestra_senora_de_fatima_virgen_de_fatima|barrio_nuestra_senora_de_fatima_virgen_de_fatima|b|san_jose_de_jachal|-30.24183,-68.73671|Barrio Nuestra Señora de Fátima (Virgen de Fátima)
b_barrio_orion_ii_orion_cooperativa_de_credito_y_vivienda_ltda|barrio_orion_ii_orion_cooperativa_de_credito_y_vivienda_ltda|b|san_jose_de_jachal|-30.24741,-68.72149|Barrio Orion II (Orión Cooperativa de Crédito y Vivienda Ltda.)
b_barrio_orion_i_orion_1|barrio_orion_i_orion_1|b|san_jose_de_jachal|-30.24571,-68.75327|Barrio Orion I (Orión 1)
b_barrio_pampa_vieja|barrio_pampa_vieja|b|pampa_vieja|-30.20041,-68.68609|Barrio Pampa Vieja
b_barrio_pampa_vieja_i_barrio_pampa_vieja_1|barrio_pampa_vieja_i_barrio_pampa_vieja_1|b|pampa_vieja|-30.21811,-68.69009|Barrio Pampa Vieja I (Barrio Pampa Vieja 1)
b_barrio_san_jose_ii_san_jose_2|barrio_san_jose_ii_san_jose_2|b|san_jose_de_jachal|-30.24355,-68.75405|Barrio San José II (San José 2)
b_barrio_san_martin|barrio_san_martin|b|san_jose_de_jachal|-30.23867,-68.75199|Barrio San Martín
b_barrio_san_roque_i_san_roque_1|barrio_san_roque_i_san_roque_1|b|niquivil|-30.32734,-68.69741|Barrio San Roque I (San Roque 1)
b_barrio_sol_de_noviembre|barrio_sol_de_noviembre|b|villa_mercedes|-30.10479,-68.70421|Barrio Sol de Noviembre
b_complejo_habitacional_pismanta_v_barrio_pismanta_v_cooperativa_pismanta|complejo_habitacional_pismanta_v_barrio_pismanta_v_cooperativa_pismanta|b|san_jose_de_jachal|-30.23628,-68.75766|Complejo Habitacional Pismanta V (Barrio Pismanta V - Cooperativa Pismanta)
b_lote_hogar_n_65|lote_hogar_n_65|b|huaco|-30.13567,-68.5084|Lote Hogar Nº 65
b_loteo_san_lorenzo_barrio_atletico_san_lorenzo|loteo_san_lorenzo_barrio_atletico_san_lorenzo|b|san_jose_de_jachal|-30.24542,-68.75509|Loteo San Lorenzo (Barrio Atlético San Lorenzo)
el_medano||d||-30.12701,-68.68144|El Médano
gran_china||d||-30.12036,-68.72819|Gran China
huaco||d||-30.15776,-68.48243|Huaco
mogna||d||-30.69539,-68.36031|Mogna
niquivil||d||-30.4089,-68.69135|Niquivil
p_adan_quiroga||p|mogna|-30.73109,-68.63579|Adán Quiroga
p_agua_negra||p|san_jose_de_jachal|-30.29585,-68.72797|Agua Negra
p_alto_de_mogna||p|mogna|-30.878,-68.38561|Alto de Mogna
pampa_vieja||d||-30.21814,-68.68816|Pampa Vieja
p_bella_vista||p|villa_malvinas_argentinas|-30.20905,-68.74868|Bella Vista
p_boca_de_la_quebrada||p|el_medano|-30.15058,-68.66181|Boca de la Quebrada
p_cienagas||p|villa_mercedes|-29.92913,-68.75981|Ciénagas
p_cruz_de_piedra||p|san_jose_de_jachal|-30.3095,-68.69951|Cruz de Piedra
p_dique_cauquenes||p|el_medano|-30.14843,-68.6168|Dique Cauquenes
p_dique_pachimoco||p|san_jose_de_jachal|-30.19779,-68.82952|Dique Pachimoco
p_el_volcan||p|niquivil|-30.32708,-68.69743|El Volcán
p_entre_rios||p|villa_mercedes|-30.08836,-68.67875|Entre Ríos
p_gualcamayo||p|villa_mercedes|-29.7535,-68.7574|Gualcamayo
p_huerta_de_huachi||p|villa_mercedes|-30.01423,-68.75158|Huerta de Huachi
p_la_cienaga||p|huaco|-30.14827,-68.57798|La Ciénaga
p_la_cienaga_de_cumillango||p|niquivil|-30.47357,-68.71032|La Ciénaga de Cumillango
p_la_frontera||p|villa_mercedes|-30.10134,-68.71779|La Frontera
p_las_aguaditas||p|niquivil|-30.42524,-68.6835|Las Aguaditas
p_los_puestos||p|mogna|-30.67897,-68.31823|Los Puestos
p_matias_sanchez||p||-30.92766,-68.63415|Matías Sánchez
p_mina_gualcamayo||p|villa_mercedes|-29.70095,-68.62589|Mina Gualcamayo
p_niquivil_viejo||p|niquivil|-30.4213,-68.64981|Niquivil Viejo
p_panacan||p|villa_mercedes|-29.93246,-68.71662|Panacán
p_porton_grande||p||-30.85171,-68.48534|Portón Grande
p_punta_del_agua||p|huaco|-30.28191,-68.30465|Punta del Agua
p_san_roque||p|san_jose_de_jachal|-30.27892,-68.70349|San Roque
p_tucunuco||p||-30.5935,-68.61948|Tucunuco
san_isidro||d||-30.14122,-68.70589|San Isidro
san_jose_de_jachal||d||-30.24175,-68.74646|San José de Jáchal
tamberias||d||-30.18302,-68.72601|Tamberías
villa_malvinas_argentinas||d||-30.22207,-68.73391|Villa Malvinas Argentinas
villa_mercedes||d||-30.10837,-68.7032|Villa Mercedes
`,
  nueve_de_julio: `
9_de_julio||d||-31.66975,-68.39004|Villa Nueve de Julio
alto_de_sierra_este||d||-31.5383,-68.4136|Alto de Sierra Este
b_barrio_bilbao_ii||b|9_de_julio|-31.67276,-68.37355|Barrio Bilbao II
b_barrio_doctor_elias_amado||b|9_de_julio|-31.67066,-68.38635|Barrio Doctor Elías Amado
b_barrio_la_callecita||b|alto_de_sierra_este|-31.53839,-68.41556|Barrio La Callecita
b_barrio_la_majadita||b|9_de_julio|-31.70532,-68.36997|Barrio La Majadita
b_barrio_las_chacritas||b|las_chacritas|-31.60186,-68.39918|Barrio Las Chacritas
b_barrio_nuestra_senora_del_rosario||b|9_de_julio|-31.66627,-68.3908|Barrio Nuestra Señora del Rosario
b_barrio_papa_francisco||b|las_chacritas|-31.59211,-68.39639|Barrio Papa Francisco
b_barrio_santa_rita||b|9_de_julio|-31.66665,-68.38939|Barrio Santa Rita
b_barrio_senderos_del_oeste||b|9_de_julio|-31.67064,-68.395|Barrio Senderos del Oeste
b_barrio_villa_9_de_julio||b|9_de_julio|-31.70971,-68.37076|Barrio Villa 9 de Julio
b_loteo_palmares||b|9_de_julio|-31.65272,-68.39286|Loteo Palmares
colonia_fiorito||d||-31.55511,-68.43113|Colonia Fiorito
las_chacritas||d||-31.59419,-68.40051|Las Chacritas
p_la_majadita||p|9_de_julio|-31.70227,-68.36786|La Majadita
p_libella||p|las_chacritas|-31.61192,-68.3684|Libella
p_rincon_cercado||p|9_de_julio|-31.64812,-68.37331|Rincón Cercado
tierra_adentro||d|||Tierra Adentro
`,
  pocito: `
barrio_municipal||d||-31.7528,-68.55313|Barrio Municipal
barrio_ruta_40||d||-31.85904,-68.53695|Barrio Ruta 40
b_asentamiento_alfonso_xiii||b|villa_centenario|-31.67854,-68.51898|Asentamiento Alfonso XIII (Villa Centenario)
b_asentamiento_general_mosconi||b|villa_barboza_villa_nacusi|-31.60362,-68.53265|Asentamiento General Mosconi
b_barrio_27_de_septiembre||b|villa_aberastain_la_rinconada|-31.65628,-68.60443|Barrio 27 de Septiembre (Loteo El Bosque)
b_barrio_9_de_septiembre||b|villa_aberastain_la_rinconada|-31.65175,-68.56606|Barrio 9 de Septiembre (ex Lote Hogar Nº 29)
b_barrio_aberastain_i||b|villa_aberastain_la_rinconada|-31.65909,-68.57172|Barrio Aberastain I (Villa Aberastain I)
b_barrio_aberastain_ii||b|villa_aberastain_la_rinconada|-31.64535,-68.56451|Barrio Aberastain II (Villa Aberastain II)
b_barrio_aberastain_iii||b|villa_aberastain_la_rinconada|-31.65326,-68.56963|Barrio Aberastain III (Villa Aberastain III)
b_barrio_agustin_gomez||b|villa_barboza_villa_nacusi|-31.58463,-68.56231|Barrio Agustín Gómez
b_barrio_alberdi||b|villa_aberastain_la_rinconada|-31.65209,-68.56926|Barrio Alberdi
b_barrio_antonino_aberastain||b|villa_aberastain_la_rinconada|-31.65073,-68.57514|Barrio Antonino Aberastain
b_barrio_atletico||b|villa_aberastain_la_rinconada|-31.65153,-68.57683|Barrio Atlético
b_barrio_atsa_vi||b|villa_barboza_villa_nacusi|-31.59112,-68.56561|Barrio ATSA VI (ATSA 6)
b_barrio_bella_vista||b|villa_aberastain_la_rinconada|-31.64531,-68.58097|Barrio Bella Vista (Bella Vista I)
b_barrio_bella_vista_ii||b|villa_aberastain_la_rinconada|-31.65147,-68.58322|Barrio Bella Vista II
b_barrio_castro_padin||b|carpinteria|-31.77576,-68.54166|Barrio Castro Padín
b_barrio_ceramistas_ii_sector_1||b|villa_barboza_villa_nacusi|-31.59656,-68.54329|Barrio Ceramistas II Sector 1
b_barrio_ceramistas_ii_sector_2||b|villa_barboza_villa_nacusi|-31.59538,-68.54363|Barrio Ceramistas II Sector 2
b_barrio_cerro_grande||b|villa_barboza_villa_nacusi|-31.58512,-68.56696|Barrio Cerro Grande (Desarrollo Urbanístico ProCreAr Pocito)
b_barrio_cerro_grande_sector_1||b|villa_barboza_villa_nacusi|-31.58344,-68.56629|Barrio Cerro Grande - Sector 1 (Desarrollo Urbanístico ProCreAr Pocito)
b_barrio_cerro_grande_sector_2||b|villa_barboza_villa_nacusi|-31.58476,-68.56842|Barrio Cerro Grande - Sector 2 (Desarrollo Urbanístico ProCreAr Pocito)
b_barrio_cerro_grande_sector_3||b|villa_barboza_villa_nacusi|-31.58671,-68.56741|Barrio Cerro Grande - Sector 3 (Desarrollo Urbanístico ProCreAr Pocito)
b_barrio_colanguil||b|villa_barboza_villa_nacusi|-31.58797,-68.56183|Barrio Colangüil
b_barrio_cooperativa_laprida||b|villa_barboza_villa_nacusi|-31.59451,-68.53107|Barrio Cooperativa Laprida
b_barrio_cruce_de_los_andes_sectores_i_ii_y_iii||b|villa_centenario|-31.68328,-68.57511|Barrio Cruce de los Andes Sectores I, II y III
b_barrio_doctor_francisco_velert||b|villa_centenario|-31.68513,-68.57751|Barrio Doctor Francisco Velert (Pocito Conjunto 2)
b_barrio_don_jose||b|villa_centenario|-31.68313,-68.5829|Barrio Don José
b_barrio_el_carrerito||b|villa_barboza_villa_nacusi|-31.58694,-68.56473|Barrio El Carrerito
b_barrio_el_cordillerano||=|b_barrio_el_cordillerano_segunda_etapa|-31.59395,-68.57808|Barrio El Cordillerano (Sindicato Argentino de Televisión, Telecomunicación, Servicios Audiovisuales, Interactivos y de Datos - SATSAID)
b_barrio_el_cordillerano_segunda_etapa||b|quinto_cuartel|-31.59395,-68.57808|Barrio El Cordillerano - Segunda Etapa (Sindicato Argentino de Televisión, Telecomunicación, Servicios Audiovisuales, Interactivos y de Datos - SATSAID)
b_barrio_embajador_zaldivar||b|villa_aberastain_la_rinconada|-31.6706,-68.57722|Barrio Embajador Zaldívar (Pocito Conjunto 1)
b_barrio_estacion_la_rinconada||b|villa_centenario|-31.7174,-68.58344|Barrio Estación La Rinconada
b_barrio_eva_duarte_de_peron||b|villa_aberastain_la_rinconada|-31.65583,-68.57305|Barrio Eva Duarte de Perón
b_barrio_facundo_menem||b|villa_centenario|-31.68802,-68.58758|Barrio Facundo Menem
b_barrio_foecyt_primera_etapa||b|villa_barboza_villa_nacusi|-31.58007,-68.57542|Barrio FOECyT (Federación de Obreros y Empleados de Correos y Telecomunicaciones) - Primera Etapa
b_barrio_foecyt_segunda_etapa||b|villa_barboza_villa_nacusi|-31.58127,-68.57599|Barrio FOECyT (Federación de Obreros y Empleados de Correos y Telecomunicaciones) - Segunda Etapa
b_barrio_general_acha_sur||b|villa_barboza_villa_nacusi|-31.62135,-68.52819|Barrio General Acha Sur
b_barrio_gobernador_carlos_doncel||b|villa_aberastain_la_rinconada|-31.64308,-68.56588|Barrio Gobernador Carlos Doncel
b_barrio_huarpe||b|villa_barboza_villa_nacusi|-31.59317,-68.55949|Barrio Huarpe (Barrio Huarpes)
b_barrio_intendente_joaquin_unac||b|villa_aberastain_la_rinconada|-31.66636,-68.57838|Barrio Intendente Joaquín Uñac (ex Barrio Salvador Sur)
b_barrio_lagares||b|villa_barboza_villa_nacusi|-31.60036,-68.51929|Barrio Lagares
b_barrio_las_pampas||b|villa_centenario|-31.67743,-68.575|Barrio Las Pampas
b_barrio_las_piedritas_i||b|las_piedritas|-31.62761,-68.60913|Barrio Las Piedritas I (Las Piedritas 1)
b_barrio_las_piedritas_ii||b|las_piedritas|-31.62971,-68.60698|Barrio Las Piedritas II (Las Piedritas 2)
b_barrio_los_almendros||b|villa_barboza_villa_nacusi|-31.59892,-68.51732|Barrio Los Almendros
b_barrio_los_cerros||b|villa_barboza_villa_nacusi|-31.58142,-68.57321|Barrio Los Cerros
b_barrio_los_girasoles||b|villa_barboza_villa_nacusi|-31.59699,-68.53378|Barrio Los Girasoles
b_barrio_los_nogales||b|villa_barboza_villa_nacusi|-31.58582,-68.55789|Barrio Los Nogales (Barrio Los Nogales I)
b_barrio_los_teros||b|villa_barboza_villa_nacusi|-31.59782,-68.51743|Barrio Los Teros
b_barrio_luz_y_fuerza_iv||b|villa_barboza_villa_nacusi|-31.59368,-68.57249|Barrio Luz y Fuerza IV (Luz y Fuerza 4)
b_barrio_manzanares||b|villa_barboza_villa_nacusi|-31.58502,-68.5598|Barrio Manzanares
b_barrio_margarita_ferra||b|villa_barboza_villa_nacusi|-31.58311,-68.57483|Barrio Margarita Ferrá
b_barrio_medalla_milagrosa||b|villa_aberastain_la_rinconada|-31.6495,-68.57118|Barrio Medalla Milagrosa
b_barrio_medina_suarez||b|villa_aberastain_la_rinconada|-31.65243,-68.56534|Barrio Medina Suárez
b_barrio_olivares_del_sur||b|quinto_cuartel|-31.58937,-68.5795|Barrio Olivares del Sur
b_barrio_pablo_marco||b|villa_aberastain_la_rinconada|-31.67447,-68.58027|Barrio Pablo Marcó
b_barrio_pocito_conjunto_vi||b|quinto_cuartel|-31.58819,-68.57904|Barrio Pocito Conjunto VI (Conjunto 6)
b_barrio_pocito_norte||b|villa_barboza_villa_nacusi|-31.58828,-68.55872|Barrio Pocito Norte
b_barrio_portal_del_sur||b|villa_aberastain_la_rinconada|-31.65206,-68.5743|Barrio Portal del Sur
b_barrio_residencial_santa_barbara||b|villa_aberastain_la_rinconada|-31.65505,-68.57122|Barrio Residencial Santa Bárbara
b_barrio_rinconada_ii||b|villa_centenario|-31.68764,-68.59007|Barrio Rinconada II (Barrio La Rinconada)
b_barrio_rio_negro||b|villa_aberastain_la_rinconada|-31.66852,-68.57875|Barrio Río Negro
b_barrio_salvador_norte||b|villa_barboza_villa_nacusi|-31.59241,-68.54997|Barrio Salvador Norte
b_barrio_san_benito_de_nursia||b|villa_aberastain_la_rinconada|-31.66216,-68.57431|Barrio San Benito de Nursia
b_barrio_san_martin||b|villa_barboza_villa_nacusi|-31.59615,-68.5521|Barrio San Martín
b_barrio_san_martin_ex_loteo_baez||b|villa_centenario|-31.68397,-68.58332|Barrio San Martín (ex Loteo Báez)
b_barrio_santa_barbara||b|villa_aberastain_la_rinconada|-31.65156,-68.57184|Barrio Santa Bárbara (Pocito Conjunto II - Conjunto 2)
b_barrio_santa_barbara_de_mogna||b|villa_aberastain_la_rinconada|-31.6634,-68.57753|Barrio Santa Bárbara de Mogna
b_barrio_santa_isabel||b|villa_aberastain_la_rinconada|-31.64791,-68.56029|Barrio Santa Isabel
b_barrio_santa_rita||b|villa_aberastain_la_rinconada|-31.65307,-68.57582|Barrio Santa Rita
b_barrio_sep4_los_nogales_7||b|villa_barboza_villa_nacusi|-31.58385,-68.57712|Barrio SEP4 - Los Nogales 7 (Loteo Abierto - Sindicato de Empleados Públicos San Juan)
b_barrio_s_o_e_m_e||b|villa_barboza_villa_nacusi|-31.59027,-68.56398|Barrio S.O.E.M.E. (SOEME - Sindicato de Obreros y Empleados de Minoridad y Educación)
b_barrio_tadeo_rojo||b|villa_aberastain_la_rinconada|-31.67614,-68.58221|Barrio Tadeo Rojo
b_barrio_uda_i||b|villa_barboza_villa_nacusi|-31.58154,-68.57153|Barrio UDA I (UDA 1 - Unión Docentes Argentinos)
b_barrio_union_personal_civil_de_la_nacion||b|villa_barboza_villa_nacusi|-31.59696,-68.572|Barrio Unión Personal Civil de la Nación (UPCN)
b_barrio_uta_iv_pocito||b|villa_barboza_villa_nacusi|-31.58208,-68.56933|Barrio UTA IV Pocito (Unión Tranviarios Automotor)
b_barrio_villa_elisa_i||b|villa_aberastain_la_rinconada|-31.65925,-68.57034|Barrio Villa Elisa I
b_barrio_villas_unidas||b|villa_aberastain_la_rinconada|-31.64667,-68.56276|Barrio Villas Unidas (Villas Trébol, Botas y Sánchez)
b_la_horminda_barrio_abierto||b|villa_aberastain_la_rinconada|-31.65527,-68.57017|La Horminda Barrio Abierto
b_loteo_abelina||b|villa_aberastain_la_rinconada|-31.65165,-68.59215|Loteo Abelina
b_loteo_bettio||b|villa_aberastain_la_rinconada|-31.64375,-68.57185|Loteo Bettio (Villa Bettio)
b_loteo_cerro_valdivia_barrio_abierto||b|villa_barboza_villa_nacusi|-31.59229,-68.56578|Loteo Cerro Valdivia - Barrio Abierto
b_loteo_don_moreno||b|las_piedritas|-31.63982,-68.59833|Loteo Don Moreno
b_loteo_los_abuelos||b|villa_aberastain_la_rinconada|-31.67014,-68.52881|Loteo Los Abuelos
b_loteo_residencial_tierra_nuestra||b|villa_aberastain_la_rinconada|-31.67246,-68.57639|Loteo Residencial Tierra Nuestra
b_loteo_solares_de_elisa||b|villa_aberastain_la_rinconada|-31.65866,-68.5727|Loteo Solares de Elisa
b_olivos_del_sur_loteo_abierto||b|villa_barboza_villa_nacusi|-31.60461,-68.55937|Olivos del Sur - Loteo Abierto
b_teresa_de_calcuta||b||-31.59016,-68.55579|Barrio Teresa de Calcuta
b_villa_barboza||b|villa_barboza_villa_nacusi|-31.59159,-68.54137|Villa Barboza
b_villa_barcelo||b|villa_aberastain_la_rinconada|-31.65421,-68.57792|Villa Barceló
b_villa_cremades||b|villa_aberastain_la_rinconada|-31.64823,-68.56877|Villa Cremades
b_villa_funes||b|villa_centenario|-31.68581,-68.57401|Villa Funes
b_villa_huarpes||b|villa_barboza_villa_nacusi|-31.59584,-68.5283|Villa Huarpes (ex Malaisi)
b_villa_las_margaritas||b|villa_barboza_villa_nacusi|-31.58725,-68.55176|Villa Las Margaritas
b_villa_las_mercedes||b|villa_barboza_villa_nacusi|-31.5959,-68.55799|Villa Las Mercedes
b_villa_libertad||b|villa_aberastain_la_rinconada|-31.67093,-68.5798|Villa Libertad
b_villa_nacusi||b|villa_barboza_villa_nacusi|-31.59348,-68.53707|Villa Nacusi
b_villa_nestor_diaz||b|villa_barboza_villa_nacusi|-31.59063,-68.54739|Villa Néstor Diaz
b_villa_san_ceferino||b|villa_aberastain_la_rinconada|-31.64737,-68.5725|Villa San Ceferino
b_villa_san_vicente||b|villa_barboza_villa_nacusi|-31.58985,-68.5533|Villa San Vicente
b_villa_vallecito||b|quinto_cuartel|-31.62098,-68.59392|Villa Vallecito
carpinteria||d||-31.81922,-68.54135|Carpintería
las_piedritas||d||-31.62758,-68.60908|Las Piedritas
p_campo_de_batalla||p|barrio_municipal|-31.72685,-68.56662|Campo de Batalla
p_colonia_cantoni||p|carpinteria|-31.83676,-68.53148|Colonia Cantoni
quinto_cuartel||d||-31.61332,-68.6012|Quinto Cuartel
villa_aberastain_la_rinconada||d||-31.65804,-68.57941|Villa Aberastain - La Rinconada
villa_barboza_villa_nacusi||d||-31.59644,-68.54263|Villa Barboza - Villa Nacusi
villa_centenario||d||-31.69505,-68.57325|Villa Centenario
`,
  rawson: `
b_asentamiento_villa_la_esperanza||b|el_medanito|-31.58158,-68.48409|Asentamiento Villa La Esperanza
b_barrio_11_de_noviembre_villa_11_de_noviembre||b|rawson|-31.5673,-68.55516|Barrio 11 de Noviembre (Villa 11 de Noviembre)
b_barrio_12_de_diciembre||b|rawson|-31.57069,-68.56486|Barrio 12 de Diciembre
b_barrio_23_de_mayo_udap||b|rawson|-31.56721,-68.56714|Barrio 23 de Mayo (UDAP)
b_barrio_2_de_abril_ex_lote_hogar_n_2||b|rawson|-31.57081,-68.55557|Barrio 2 de Abril (ex Lote Hogar Nº 2)
b_barrio_7_de_septiembre_lorenzo_miguel_union_obrera_metalurgica_uom||b|el_medanito|-31.59027,-68.5207|Barrio 7 de Septiembre - Lorenzo Miguel (Unión Obrera Metalúrgica - UOM)
b_barrio_alameda||b|rawson|-31.57018,-68.58|Barrio Alameda
b_barrio_alameda_ii||b|rawson|-31.57108,-68.54986|Barrio Alameda II
b_barrio_alvear_y_rodriguez||b|rawson|-31.56798,-68.53165|Barrio Alvear y Rodríguez
b_barrio_amecom_asociacion_mutual_de_empleados_de_comercio||b|el_medanito|-31.59018,-68.51742|Barrio AMECOM (Asociación Mutual de Empleados de Comercio)
b_barrio_amecom_iii_asociacion_mutual_de_empleados_de_comercio||b|el_medanito|-31.58966,-68.51337|Barrio AMECOM III (Asociación Mutual de Empleados de Comercio)
b_barrio_amecom_iv_asociacion_mutual_de_empleados_de_comercio||b|el_medanito|-31.58848,-68.5124|Barrio AMECOM IV (Asociación Mutual de Empleados de Comercio)
b_barrio_amespu||b|rawson|-31.57086,-68.54792|Barrio AMESPU
b_barrio_ansilta||b||-31.5683,-68.57652|Barrio Ansilta
b_barrio_aristides_ii_aristides_2||b|el_medanito|-31.56266,-68.48693|Barrio Arístides II (Arístides 2)
b_barrio_asociacion_obrera_textil_barrio_textil||b|el_medanito|-31.5954,-68.50706|Barrio Asociación Obrera Textil (Barrio Textil)
b_barrio_atalaya_i_atalaya_1||b|el_medanito|-31.55875,-68.50835|Barrio Atalaya I (Atalaya 1)
b_barrio_atletico||b|rawson||Barrio Atlético
b_barrio_brisas_del_sur_ex_barrio_rawson_conjunto_vii_conjunto_7||b|rawson|-31.57073,-68.58458|Barrio Brisas del Sur (ex Barrio Rawson Conjunto VII - Conjunto 7)
b_barrio_bubica||b|el_medanito|-31.57744,-68.4916|Barrio Bubica
b_barrio_buenaventura_luna||b|rawson|-31.58183,-68.5602|Barrio Buenaventura Luna
b_barrio_cabo_principal_de_la_fuerza_aerea_argentina_suboficial_agustin_hugo_montano_ex_hualilan_sur||b|rawson|-31.56706,-68.56251|Barrio Cabo Principal de la Fuerza Aérea Argentina Suboficial Agustín Hugo Montaño (ex Hualilán Sur)
b_barrio_chacras_de_cuyo||b|el_medanito|-31.58025,-68.50614|Barrio Chacras de Cuyo
b_barrio_coloso||b|rawson|-31.56485,-68.53557|Barrio Coloso
b_barrio_cooperativa_oro_negro||b|rawson|-31.57983,-68.53268|Barrio Cooperativa Oro Negro
b_barrio_coronel_j_fontana||b|rawson|-31.58439,-68.53871|Barrio Coronel J. Fontana
b_barrio_cruz_del_sur_upcn||b|rawson|-31.56854,-68.5636|Barrio Cruz del Sur (UPCN)
b_barrio_cuesta_del_viento_barrio_amecom_ii_asociacion_mutual_de_empleados_de_comercio||b|el_medanito|-31.58508,-68.51323|Barrio Cuesta del Viento (Barrio AMECOM II - Asociación Mutual de Empleados de Comercio)
b_barrio_doctor_guillermo_rawson||b|rawson|-31.56934,-68.53482|Barrio Doctor Guillermo Rawson
b_barrio_domingo_faustino_sarmiento||b|rawson|-31.5787,-68.52867|Barrio Domingo Faustino Sarmiento
b_barrio_don_rosendo||b|el_medanito|-31.56708,-68.50763|Barrio Don Rosendo
b_barrio_edilco||b|el_medanito|-31.56283,-68.52015|Barrio Edilco
b_barrio_ejercito_de_los_andes||b|el_medanito|-31.58232,-68.50602|Barrio Ejército de los Andes
b_barrio_el_laurel||b|el_medanito|-31.59471,-68.50914|Barrio El Laurel
b_barrio_el_molle||b|rawson|-31.58935,-68.52979|Barrio El Molle
b_barrio_empresa_mayo||b|rawson|-31.58554,-68.52592|Barrio Empresa Mayo
b_barrio_estado_de_israel||b|rawson|-31.56243,-68.52721|Barrio Estado de Israel
b_barrio_ex_combatientes_de_malvinas||b|el_medanito|-31.57902,-68.52277|Barrio Ex Combatientes de Malvinas
b_barrio_fanzolato_sur||b|el_medanito|-31.59376,-68.50705|Barrio Fanzolato Sur
b_barrio_ferroviario||b|rawson|-31.56494,-68.54444|Barrio Ferroviario
b_barrio_foro_de_abogados_ii||b|el_medanito|-31.60373,-68.51634|Barrio Foro de Abogados II
b_barrio_franklin_rawson||b|rawson|-31.57117,-68.57686|Barrio Franklin Rawson
b_barrio_gata_de_gorgora||b|rawson|-31.56121,-68.52999|Barrio Gata de Górgora
b_barrio_guillermo||=|b_barrio_san_guillermo_loteo_san_guillermo|-31.59566,-68.51411|Barrio Guillermo
b_barrio_heroes_de_malvinas||b|rawson|-31.56946,-68.53291|Barrio Héroes de Malvinas
b_barrio_horizonte_andino||b|rawson|-31.56542,-68.58262|Barrio Horizonte Andino
b_barrio_jardin_2_de_agosto||b|rawson||Barrio Jardín 2 de Agosto
b_barrio_j_licciardi||b|rawson|-31.58038,-68.5304|Barrio J. Licciardi
b_barrio_jorge_guardia||b|el_medanito|-31.56619,-68.5098|Barrio Jorge Guardia
b_barrio_jose_miguel_escobar||b|el_medanito|-31.57225,-68.50746|Barrio José Miguel Escobar
b_barrio_juana_manso||b|rawson|-31.57029,-68.55759|Barrio Juana Manso
b_barrio_la_estacion_sector_norte_ex_villa_el_nailon||b|rawson|-31.57658,-68.55054|Barrio La Estación Sector Norte (ex Villa El Nailon)
b_barrio_la_estacion_sector_sur_ex_villa_el_nailon||b|rawson|-31.58096,-68.55228|Barrio La Estación Sector Sur (ex Villa El Nailon)
b_barrio_la_jarilla||b|rawson|-31.57197,-68.57187|Barrio La Jarilla
b_barrio_la_quebrada||b|rawson|-31.56982,-68.57573|Barrio La Quebrada
b_barrio_las_pircas||b|el_medanito|-31.58068,-68.50482|Barrio Las Pircas
b_barrio_la_superiora_procrear||b|rawson|-31.57211,-68.54829|Barrio La Superiora (ProCreAr)
b_barrio_libertad_i||b|el_medanito|-31.56484,-68.51727|Barrio Libertad I
b_barrio_los_caracoles||b|rawson|-31.56836,-68.58371|Barrio Los Caracoles
b_barrio_los_ceramistas||b|rawson|-31.56775,-68.54656|Barrio Los Ceramistas
b_barrio_los_horcones||b|rawson|-31.5795,-68.52963|Barrio Los Horcones
b_barrio_los_horneros||b|el_medanito|-31.56729,-68.50597|Barrio Los Horneros
b_barrio_los_medanos||b|rawson|-31.56886,-68.57937|Barrio Los Médanos
b_barrio_los_platanos||b|rawson|-31.56768,-68.57608|Barrio Los Plátanos
b_barrio_los_sauces||b|rawson|-31.56412,-68.57607|Barrio Los Sauces
b_barrio_los_surenos_barrio_sureno||b|el_medanito|-31.5629,-68.50486|Barrio Los Sureños (Barrio Sureño)
b_barrio_luz_y_fuerza_v_luz_y_fuerza_5||b|el_medanito|-31.57543,-68.50998|Barrio Luz y Fuerza V (Luz y Fuerza 5)
b_barrio_maliman||b|rawson|-31.57193,-68.57835|Barrio Malimán
b_barrio_malvinas_argentinas||b|||Barrio Malvinas Argentinas
b_barrio_manuel_belgrano||b|rawson|-31.57294,-68.5381|Barrio Manuel Belgrano
b_barrio_marco||b|rawson|-31.55987,-68.5374|Barrio Marcó
b_barrio_martin_miguel_de_guemes||b|rawson|-31.56043,-68.55905|Barrio Martín Miguel de Güemes
b_barrio_medalla_milagrosa||b|rawson|-31.57248,-68.57022|Barrio Medalla Milagrosa
b_barrio_medepym||b|el_medanito|-31.59614,-68.50412|Barrio MEDEPYM
b_barrio_medepym_ampliacion||b|el_medanito|-31.59603,-68.50495|Barrio MEDEPYM Ampliación
b_barrio_mendoza||b|rawson|-31.58988,-68.53542|Barrio Mendoza
b_barrio_mercedario||b|rawson|-31.57206,-68.53212|Barrio Mercedario
b_barrio_monsenor_orzali||b|rawson|-31.57249,-68.54138|Barrio Monseñor Orzali
b_barrio_natania_vii||b|el_medanito|-31.56199,-68.51639|Barrio Natania VII
b_barrio_neuquen||b|el_medanito|-31.57525,-68.5229|Barrio Neuquén
b_barrio_nueva_gruta_i||b|el_medanito|-31.58981,-68.50756|Barrio Nueva Gruta I
b_barrio_nueva_gruta_ii||b|el_medanito|-31.59169,-68.50501|Barrio Nueva Gruta II
b_barrio_nueva_gruta_iii||b|el_medanito|-31.58863,-68.50871|Barrio Nueva Gruta III
b_barrio_obrero_rawson||b|rawson|-31.56916,-68.5344|Barrio Obrero Rawson
b_barrio_pablo_rojas_barrio_soeva_1_soeva_i||b|||Barrio Pablo Rojas (Barrio SOEVA 1 - SOEVA I)
b_barrio_padre_juan_luis_fanzolato||b|el_medanito|-31.5921,-68.51077|Barrio Padre Juan Luis Fanzolato
b_barrio_palmares_del_cerro||b|rawson|-31.57357,-68.58537|Barrio Palmares del Cerro
b_barrio_parque_residencial||b|el_medanito|-31.56215,-68.5108|Barrio Parque Residencial
b_barrio_parque_sur||b|el_medanito|-31.55986,-68.51659|Barrio Parque Sur
b_barrio_portal_del_medano||b|el_medanito|-31.58518,-68.49569|Barrio Portal del Médano
b_barrio_procesa_sarmiento_iii_procesa_sarmiento_sector_3||b|el_medanito|-31.56576,-68.50864|Barrio Procesa Sarmiento III (Procesa Sarmiento Sector 3)
b_barrio_procesa_sarmiento_ii_procesa_sarmiento_sector_2||b|el_medanito|-31.56444,-68.50939|Barrio Procesa Sarmiento II (Procesa Sarmiento Sector 2)
b_barrio_procesa_sarmiento_i_procesa_sarmiento_sector_1||b|rawson|-31.5713,-68.55157|Barrio Procesa Sarmiento I (Procesa Sarmiento Sector 1)
b_barrio_progreso||b|el_medanito|-31.58567,-68.50916|Barrio Progreso
b_barrio_quintian||b|el_medanito|-31.57681,-68.4836|Barrio Quintián
b_barrio_rawson_conjunto_i_conjunto_1||b|el_medanito|-31.58197,-68.51657|Barrio Rawson Conjunto I (Conjunto 1)
b_barrio_rawson_conjunto_ii_conjunto_2||b|rawson|-31.56913,-68.57807|Barrio Rawson Conjunto II (Conjunto 2)
b_barrio_rawson_conjunto_iv_conjunto_4||b|rawson|-31.57031,-68.58435|Barrio Rawson Conjunto IV (Conjunto 4)
b_barrio_rawson_conjunto_ix_conjunto_9||b|el_medanito|-31.57643,-68.50731|Barrio Rawson Conjunto IX (Conjunto 9)
b_barrio_rawson_conjunto_v_conjunto_5||b|el_medanito|-31.58187,-68.51402|Barrio Rawson Conjunto V (Conjunto 5)
b_barrio_rawson_conjunto_viii_conjunto_8||b|rawson|-31.5626,-68.5915|Barrio Rawson Conjunto VIII (Conjunto 8)
b_barrio_rawson_conjunto_x_conjunto_10||b|rawson|-31.57838,-68.56391|Barrio Rawson Conjunto X (Conjunto 10)
b_barrio_rawson_conjunto_xi_conjunto_11||b|rawson|-31.56025,-68.59048|Barrio Rawson Conjunto XI (Conjunto 11)
b_barrio_reina_mora_sindicato_union_obrera_de_estaciones_de_servicio_suoes||b|el_medanito|-31.56325,-68.50186|Barrio Reina Mora (Sindicato Unión Obrera de Estaciones de Servicio - SUOES)
b_barrio_republica_del_libano||b|rawson|-31.55762,-68.56641|Barrio República del Líbano
b_barrio_residencial_doctor_guillermo_rawson||b|rawson|-31.57339,-68.52743|Barrio Residencial Doctor Guillermo Rawson
b_barrio_rio_blanco||b||-31.56746,-68.58338|Barrio Río Blanco
b_barrio_salvador_maria_del_carril||b|rawson|-31.56297,-68.53841|Barrio Salvador María del Carril
b_barrio_san_expedito||b|||Barrio San Expedito
b_barrio_san_guillermo_loteo_san_guillermo||b|el_medanito|-31.59566,-68.51411|Barrio San Guillermo (Loteo San Guillermo)
b_barrio_san_ignacio||b|el_medanito|-31.59057,-68.51301|Barrio San Ignacio
b_barrio_san_juan_de_los_olivos||b|rawson|-31.55427,-68.5932|Barrio San Juan de los Olivos
b_barrio_san_luis||b|rawson|-31.56032,-68.5433|Barrio San Luis
b_barrio_senda||b|el_medanito|-31.59102,-68.5068|Barrio Senda
b_barrio_senora_del_rosario_de_san_nicolas||b|rawson|-31.58431,-68.55531|Barrio Señora del Rosario de San Nicolás
b_barrio_serranias_del_sur_conjunto_10||b|rawson|-31.56616,-68.57719|Barrio Serranías del Sur (Conjunto 10)
b_barrio_sierra_morada||b|el_medanito|-31.58344,-68.50415|Barrio Sierra Morada
b_barrio_siete_colores_ii_siete_colores_2||b|el_medanito|-31.57058,-68.50857|Barrio Siete Colores II (Siete Colores 2)
b_barrio_siete_colores_i_siete_colores_sector_1||b|el_medanito|-31.59091,-68.50876|Barrio Siete Colores I (Siete Colores - Sector 1)
b_barrio_sitraviap||b|el_medanito|-31.56054,-68.5045|Barrio SITRAVIAP
b_barrio_soeva_ii_soeva_2_sindicato_de_obreros_y_empleados_vitivinicolas||b|rawson|-31.56207,-68.56941|Barrio SOEVA II (SOEVA 2 - Sindicato de Obreros y Empleados Vitivinícolas)
b_barrio_stotac_3_barrio_stotac_rawson||b|el_medanito|-31.5872,-68.5122|Barrio STOTAC 3 (Barrio STOTAC Rawson)
b_barrio_sutiagyf||b|rawson|-31.56088,-68.56789|Barrio SUTIAGYF
b_barrio_teniente_1_silva_ex_canita||b|el_medanito|-31.55828,-68.51104|Barrio Teniente 1º Silva (ex Cañita)
b_barrio_uda_ii||b|el_medanito|-31.58011,-68.51371|Barrio UDA II
b_barrio_udap_iv||b|rawson|-31.56526,-68.56917|Barrio UDAP IV
b_barrio_uliarte||b|rawson|-31.55964,-68.53118|Barrio Uliarte
b_barrio_union_obrera_y_empleados_plasticos||b|rawson|-31.57313,-68.56834|Barrio Unión Obrera y Empleados Plásticos
b_barrio_uta_sectores_i_y_ii||b|rawson|-31.57089,-68.55226|Barrio UTA sectores I y II
b_barrio_valle_grande||b||-31.56625,-68.59838|Barrio Valle Grande
b_barrio_valles_cuyanos_rawson_conjunto_vi_conjunto_6||b|el_medanito|-31.5818,-68.51555|Barrio Valles Cuyanos (Rawson Conjunto VI - Conjunto 6)
b_barrio_victoria||b|rawson|-31.56536,-68.54583|Barrio Victoria
b_barrio_victorino_ortega||b|rawson|-31.56926,-68.57006|Barrio Victorino Ortega
b_barrio_vinedos_del_sur||b|rawson|-31.57262,-68.56953|Barrio Viñedos del Sur
b_barrio_virgen_de_fatima||b|el_medanito|-31.58585,-68.51335|Barrio Virgen de Fátima
b_barrio_virgen_de_la_merced||b|el_medanito|-31.59089,-68.52203|Barrio Virgen de la Merced
b_capitan_lazo||b|rawson|-31.56712,-68.53918|Barrio Capitán Lazo
b_cgt_rawson||b|rawson|-31.55693,-68.50649|Barrio CGT Rawson
b_colonia_rosales||b|rawson|-31.55945,-68.57045|Colonia Rosales
b_florencia_rawson||b|rawson||Barrio Florencio Rawson
b_guemes||=|b_barrio_martin_miguel_de_guemes|-31.56043,-68.55905|Barrio Güemes
b_hualilan||b|rawson|-31.56381,-68.56102|Barrio Hualilán
b_loteo_altos_de_la_trinidad||b|el_medanito|-31.57851,-68.51729|Loteo Altos de la Trinidad
b_loteo_crear_xviii||b|rawson|-31.55475,-68.57566|Loteo CREAR XVIII
b_loteo_dichiacchio||b|el_medanito|-31.58107,-68.48232|Loteo Dichiacchio
b_loteo_el_sirah||b|medano_de_oro|-31.61294,-68.45868|Loteo El Sirah
b_loteo_el_trebol||b|rawson|-31.5759,-68.57687|Loteo El Trébol
b_loteo_entre_vides||b|el_medanito|-31.57135,-68.51364|Loteo Entre Vides
b_loteo_la_colonia||b|||Loteo La Colonia
b_loteo_la_paloma||b|el_medanito|-31.56247,-68.51755|Loteo La Paloma
b_loteo_maurin_navarro||b|rawson|-31.56529,-68.53297|Loteo Maurín Navarro
b_loteo_montilla||b|rawson|-31.591,-68.53119|Loteo Montilla
b_loteo_orlando_bustelo||b|el_medanito|-31.57375,-68.51026|Loteo Orlando Bustelo
b_loteo_perez_font||b|rawson|-31.57889,-68.52452|Loteo Pérez Font
b_loteo_publico_aires_de_florida_barrio_aires_de_florida||b|rawson|-31.57398,-68.56506|Loteo Público Aires de Florida (Barrio Aires de Florida)
b_valles_de_arica_i||b|medano_de_oro|-31.61246,-68.4854|Valles de Arica I
b_villa_12_de_octubre||b|rawson|-31.58377,-68.52768|Villa 12 de Octubre
b_villa_17_de_agosto||b|rawson|-31.56887,-68.55603|Villa 17 de Agosto
b_villa_angelica||b|rawson|-31.55955,-68.56303|Villa Angélica
b_villa_antonia||b|rawson|-31.56376,-68.53329|Villa Antonia
b_villa_arce||b|rawson|-31.55833,-68.56543|Villa Arce
b_villa_azocar||b|rawson|-31.56483,-68.52778|Villa Azocar
b_villa_ballester||b|rawson|-31.58129,-68.52345|Villa Ballester
b_villa_baron||b|el_medanito|-31.57273,-68.52056|Villa Barón
b_villa_buron_alonso||b|rawson|-31.56943,-68.54234|Villa Burón Alonso
b_villa_calandra||b|rawson|-31.56109,-68.54625|Villa Calandra
b_villa_cenobia_bustos||b|rawson|-31.57522,-68.53378|Villa Cenobia Bustos
b_villa_chacarilla||b|el_medanito|-31.5609,-68.52022|Villa Chacarilla
b_villa_congreso_ex_elisa||b|rawson|-31.55762,-68.53862|Villa Congreso (ex Elisa)
b_villa_don_pablo||b|rawson|-31.56933,-68.56061|Villa Don Pablo
b_villa_echegaray||b|el_medanito|-31.56003,-68.5203|Villa Echegaray
b_villa_esther||b|rawson|-31.57283,-68.54384|Villa Esther
b_villa_estornell||b|rawson|-31.55826,-68.54606|Villa Estornell
b_villa_ferla||b|rawson|-31.56233,-68.54183|Villa Ferla
b_villa_fleury||b|rawson|-31.56937,-68.52723|Villa Fleury
b_villa_franca||b|rawson|-31.56201,-68.52324|Villa Franca
b_villa_francisco_laprida||b|||Villa Francisco Laprida
b_villa_general_acha||b|rawson|-31.56385,-68.5229|Villa General Acha
b_villa_giner||b|rawson|-31.58538,-68.52858|Villa Giner
b_villa_guzman||b|rawson|-31.57094,-68.54294|Villa Guzmán
b_villa_hipodromo||b|rawson|-31.56371,-68.55005|Villa Hipódromo
b_villa_italia||b|rawson|-31.5573,-68.54257|Villa Italia
b_villa_jose_dolores||b|el_medanito|-31.58035,-68.52074|Villa José Dolores
b_villa_laplagne||b|rawson|-31.56529,-68.54318|Villa Laplagne
b_villa_larman||b|rawson|-31.56351,-68.53146|Villa Larman
b_villa_las_margaritas||b|rawson|-31.58725,-68.55176|Villa Las Margaritas
b_villa_las_rosas||b|rawson|-31.5612,-68.53783|Villa Las Rosas
b_villa_la_superiora||b|rawson|-31.57468,-68.54473|Villa La Superiora
b_villa_lerga||b|rawson|-31.56785,-68.5233|Villa Lerga
b_villa_libertador||b|el_medanito||Villa Libertador
b_villa_lliver||b|rawson|-31.56166,-68.53286|Villa Lliver
b_villa_los_huarpes||b|rawson|-31.55868,-68.53139|Villa Los Huarpes
b_villa_los_paraisos||b|rawson|-31.5668,-68.52549|Villa Los Paraísos
b_villa_maria||b|el_medanito||Villa María
b_villa_mascarell||b|rawson|-31.58372,-68.52452|Villa Mascarell
b_villa_mirarchi||b|rawson|-31.57592,-68.53899|Villa Mirarchi
b_villa_navidad||b|el_medanito|-31.5881,-68.46671|Villa Navidad
b_villa_nicolas_avellaneda||b|rawson|-31.57522,-68.54137|Villa Nicolás Avellaneda
b_villa_novoa||b|rawson|-31.57208,-68.54593|Villa Novoa
b_villa_nueva_esperanza||b|rawson|-31.5821,-68.53005|Villa Nueva Esperanza
b_villa_palacio||b|el_medanito|-31.56516,-68.51849|Villa Palacio
b_villa_pastor||b|el_medanito|-31.58269,-68.51977|Villa Pastor
b_villa_rachel||b|rawson|-31.56271,-68.5296|Villa Rachel
b_villa_rodano||b|rawson|-31.57621,-68.52827|Villa Rodano
b_villa_rodriguez_vila||b|rawson|-31.57918,-68.55405|Villa Rodríguez Vila
b_villa_rojas||b|rawson|-31.58121,-68.53036|Villa Rojas
b_villa_saiz||b|el_medanito|-31.57322,-68.52288|Villa Saiz
b_villa_san_cayetano||b|el_medanito|-31.56912,-68.52102|Villa San Cayetano
b_villa_san_damian||b||-31.57579,-68.55693|Villa San Damián
b_villa_san_miguel||b|rawson|-31.55667,-68.56975|Villa San Miguel
b_villa_san_pedro||b|rawson|-31.55859,-68.535|Villa San Pedro
b_villa_san_ricardo||b|rawson|-31.5856,-68.53268|Villa San Ricardo
b_villa_santa_rita||b|rawson|-31.56714,-68.55262|Villa Santa Rita
b_villa_santo_domingo||b|el_medanito|-31.58524,-68.51776|Villa Santo Domingo
b_villa_sarmiento||b|el_medanito|-31.57044,-68.5224|Villa Sarmiento
b_villa_yornet_funes||b|rawson|-31.56831,-68.54451|Villa Yornet Funes
el_medanito||d||-31.58306,-68.50472|El Medanito
medano_de_oro||d||-31.62894,-68.48038|Médano de Oro
p_colonia_medano_de_oro||p|medano_de_oro|-31.65058,-68.50161|Colonia Médano de Oro
p_colonia_pan_de_azuca||p|medano_de_oro|-31.73708,-68.47117|Colonia Pan de Azúcar
p_colonia_rodas||p|medano_de_oro|-31.61912,-68.50191|Colonia Rodas
rawson||d||-31.58189,-68.54211|Rawson (Villa Krause)
`,
  rivadavia: `
b_aramburo||b|rivadavia|-31.51538,-68.56505|Barrio Aramburo
b_asentamiento_rim_22||b|marquesado|-31.51462,-68.6199|Asentamiento RIM 22
b_asentamiento_san_expedito||b|rivadavia|-31.52116,-68.61696|Asentamiento San Expedito
b_asentamiento_villa_molina||b|rivadavia|-31.51228,-68.5676|Asentamiento Villa Molina
b_barrio_1_de_febrero||b|rivadavia|-31.52388,-68.56872|Barrio 1º de Febrero
b_barrio_20_de_noviembre_uta||b|rivadavia|-31.52932,-68.60477|Barrio 20 de Noviembre (UTA)
b_barrio_22_de_abril||b|marquesado|-31.51356,-68.6165|Barrio 22 de Abril
b_barrio_22_de_junio_barrio_orlando_marino||b|rivadavia|-31.52472,-68.59884|Barrio 22 de Junio (Barrio Orlando Marino)
b_barrio_23_de_octubre||b|rivadavia|-31.52435,-68.57191|Barrio 23 de Octubre
b_barrio_altos_de_natania_i||b|rivadavia|-31.53776,-68.59507|Barrio Altos de Natania I
b_barrio_amable_jones||b|rivadavia|-31.5255,-68.56882|Barrio Amable Jones
b_barrio_amed_asociacion_mutual_estacion_desamparados||b|rivadavia|-31.5462,-68.59077|Barrio AMED (Asociación Mutual Estación Desamparados)
b_barrio_andes_3_urbanizacion_publica||b|rivadavia|-31.5488,-68.58695|Barrio Andes 3 - Urbanización Pública
b_barrio_arturo_illia||b|rivadavia|-31.53554,-68.58115|Barrio Arturo Illia
b_barrio_asociacion_civil_uda_i||b|rivadavia|-31.53051,-68.58539|Barrio Asociación Civil UDA I
b_barrio_ate_api||b|rivadavia|-31.51328,-68.5699|Barrio ATE-API
b_barrio_atsa||b|rivadavia|-31.51748,-68.58593|Barrio ATSA
b_barrio_atsa_iv||b|rivadavia|-31.5283,-68.59786|Barrio ATSA IV
b_barrio_ayres_libertador||b|rivadavia|-31.52802,-68.58646|Barrio Ayres Libertador
b_barrio_bernardino_rivadavia||b|la_bebida|-31.55073,-68.62724|Barrio Bernardino Rivadavia
b_barrio_bulevares_de_punta_de_rieles||b|rivadavia|-31.52832,-68.58819|Barrio Bulevares de Punta de Rieles
b_barrio_calivar||b|rivadavia|-31.53395,-68.59275|Barrio Calívar
b_barrio_centinela_i||b|rivadavia|-31.55193,-68.56403|Barrio Centinela I
b_barrio_centinela_ii||b|rivadavia|-31.55526,-68.56598|Barrio Centinela II
b_barrio_cerro_blanco||b|rivadavia|-31.52004,-68.61561|Barrio Cerro Blanco
b_barrio_cesap||b|rivadavia|-31.54163,-68.58103|Barrio CESAP
b_barrio_cgt_rivadavia||b|rivadavia|-31.53469,-68.60473|Barrio CGT Rivadavia
b_barrio_cgt_rivadavia_vi||b|||Barrio CGT Rivadavia VI
b_barrio_complejo_mirasol||b|rivadavia|-31.52598,-68.57907|Barrio Complejo Mirasol
b_barrio_cooperarq_ii_universidad||b|||Barrio Cooperarq II (Universidad)
b_barrio_cooperarq_iv||b|rivadavia|-31.52085,-68.57132|Barrio Cooperarq IV
b_barrio_cooperarq_v||b|rivadavia|-31.53716,-68.58305|Barrio Cooperarq V
b_barrio_cooperarq_viii||b|rivadavia|-31.51468,-68.58909|Barrio Cooperarq VIII
b_barrio_cordoba||b|rivadavia|-31.53739,-68.58039|Barrio Córdoba
b_barrio_docentes_sanjuaninos_udap_iii||b|||Barrio Docentes Sanjuaninos (UDAP III)
b_barrio_el_arriero_barrio_los_arrieros||b|rivadavia|-31.51965,-68.60957|Barrio El Arriero (Barrio Los Arrieros)
b_barrio_el_ceibo||b|rivadavia|-31.547,-68.56473|Barrio El Ceibo
b_barrio_elena_frondizi_ex_lote_hogar_n_19||b|rivadavia|-31.51249,-68.57782|Barrio Elena Frondizi (ex Lote Hogar Nº 19)
b_barrio_el_jilguero||b|la_bebida|-31.55142,-68.62738|Barrio El Jilguero
b_barrio_foeva||b|rivadavia|-31.5493,-68.56095|Barrio FOEVA
b_barrio_fortabat||b|rivadavia|-31.53806,-68.59156|Barrio Fortabat
b_barrio_gemo_ii||b|rivadavia|-31.52534,-68.57681|Barrio GEMO II
b_barrio_gendarmeria||b|rivadavia|-31.53073,-68.58958|Barrio Gendarmería
b_barrio_gran_libertador||b|rivadavia|-31.533,-68.57506|Barrio Gran Libertador
b_barrio_ingeniero_cespedes||b|la_bebida|-31.5508,-68.61697|Barrio Ingeniero Céspedes
b_barrio_ituzaingo||b|rivadavia|-31.53201,-68.57093|Barrio Ituzaingó
b_barrio_jardin_2_de_agosto||b|rivadavia|-31.52422,-68.57654|Barrio Jardín 2 de Agosto
b_barrio_jardin_de_la_bebida_barrio_jardin_la_bebida||b|la_bebida|-31.54284,-68.61965|Barrio Jardín de la Bebida (Barrio Jardín La Bebida)
b_barrio_jardines_del_oeste||b|rivadavia|-31.54204,-68.58936|Barrio Jardines del Oeste
b_barrio_jardin_municipal||b|rivadavia|-31.54576,-68.56096|Barrio Jardín Municipal
b_barrio_jardin_policial||b||-31.55079,-68.55711|Barrio Jardín Policial
b_barrio_jose_ignacio_de_la_roza||b|rivadavia|-31.53738,-68.58196|Barrio José Ignacio de la Roza
b_barrio_judicial_union_judicial_san_juan||b|la_bebida|-31.54453,-68.61074|Barrio Judicial (Unión Judicial San Juan)
b_barrio_la_cabana||b|rivadavia|-31.52106,-68.58119|Barrio La Cabaña
b_barrio_la_canada||b|rivadavia|-31.52212,-68.56921|Barrio La Cañada
b_barrio_lagunas_barrio_las_lagunas||b|la_bebida|-31.54969,-68.62686|Barrio Lagunas (Barrio Las Lagunas)
b_barrio_la_plaza||b|rivadavia|-31.52353,-68.57223|Barrio La Plaza
b_barrio_libertad_iii||b|rivadavia|-31.51821,-68.57116|Barrio Libertad III
b_barrio_los_almendros||b|||Barrio Los Almendros
b_barrio_los_arrayanes_i||b|rivadavia|-31.52433,-68.58257|Barrio Los Arrayanes I
b_barrio_los_arrayanes_ii||b|rivadavia|-31.51564,-68.59372|Barrio Los Arrayanes II
b_barrio_los_penitentes||b|la_bebida|-31.54947,-68.61625|Barrio Los Penitentes
b_barrio_los_zorzales||b|rivadavia|-31.51386,-68.61417|Barrio Los Zorzales
b_barrio_marquesado||b|marquesado||Barrio Marquesado
b_barrio_meglioli||b|rivadavia|-31.53288,-68.58194|Barrio Meglioli
b_barrio_natania_iv||b|rivadavia|-31.52415,-68.58094|Barrio Natania IV
b_barrio_natania_residencial_ii_natania_xxix||b|rivadavia|-31.52345,-68.59087|Barrio Natania Residencial II (Natania XXIX)
b_barrio_natania_vi_natania_6_hipolito_yrigoyen||b|rivadavia|-31.54797,-68.56463|Barrio Natania VI (Natania 6 - Hipólito Yrigoyen)
b_barrio_natania_xviii_natania_18_comandante_cabot||b|rivadavia|-31.54858,-68.57563|Barrio Natania XVIII (Natania 18 - Comandante Cabot)
b_barrio_natania_xvii_natania_17_rivadavia_ii||b|rivadavia|-31.53609,-68.60314|Barrio Natania XVII (Natania 17 - Rivadavia II)
b_barrio_natania_xvi_natania_16_cabanas_residencial||b|rivadavia|-31.52398,-68.57948|Barrio Natania XVI (Natania 16 - Cabañas Residencial)
b_barrio_natania_xx_natania_20_rivadavia_iii||b|rivadavia|-31.54779,-68.57636|Barrio Natania XX (Natania 20 - Rivadavia III)
b_barrio_nuevo_cuyo_sector_i||b|la_bebida|-31.54503,-68.62676|Barrio Nuevo Cuyo - Sector I
b_barrio_nuevo_cuyo_sector_ii||b|la_bebida|-31.54697,-68.62907|Barrio Nuevo Cuyo - Sector II
b_barrio_olivares_de_natania||b|rivadavia|-31.54586,-68.57743|Barrio Olivares de Natania
b_barrio_parque_rivadavia_norte||b|rivadavia|-31.51265,-68.58175|Barrio Parque Rivadavia Norte
b_barrio_piuquen_los_piuquenes||b|rivadavia|-31.548,-68.59106|Barrio Piuquén (Los Piuquenes)
b_barrio_portal_de_los_andes||b|rivadavia|-31.51985,-68.5875|Barrio Portal de los Andes
b_barrio_posta_del_angel||b|rivadavia|-31.53104,-68.60398|Barrio Posta del Ángel
b_barrio_profesional_barrio_foro_de_abogados||b|rivadavia|-31.54263,-68.57132|Barrio Profesional (Barrio Foro de Abogados)
b_barrio_provincia_de_la_rioja||b|rivadavia|-31.53075,-68.58723|Barrio Provincia de la Rioja
b_barrio_provincia_de_san_juan||b|rivadavia|-31.54756,-68.55359|Barrio Provincia de San Juan
b_barrio_puyuta||b|rivadavia|-31.52632,-68.56986|Barrio Puyuta
b_barrio_rivadavia_conjunto_5||b|la_bebida|-31.5539,-68.617|Barrio Rivadavia Conjunto 5
b_barrio_rivadavia_conjunto_5_ampliacion||b|la_bebida|-31.5539,-68.617|Barrio Rivadavia Conjunto 5 Ampliación
b_barrio_rivadavia_conjunto_6||b|la_bebida|-31.54985,-68.61322|Barrio Rivadavia Conjunto 6
b_barrio_rivadavia_conjunto_7||b|la_bebida|-31.55058,-68.62207|Barrio Rivadavia Conjunto 7
b_barrio_rivadavia_conjunto_8||b|marquesado|-31.53132,-68.63711|Barrio Rivadavia Conjunto 8
b_barrio_rivadavia_conjuntos_1_2_y_3||b|la_bebida|-31.55591,-68.60707|Barrio Rivadavia Conjuntos 1, 2 y 3
b_barrio_rivadavia_ii||b|rivadavia|-31.55089,-68.55324|Barrio Rivadavia II
b_barrio_rivadavia_sur||b|rivadavia|-31.55283,-68.55157|Barrio Rivadavia Sur
b_barrio_san_carlos||b|rivadavia|-31.52684,-68.57717|Barrio San Carlos
b_barrio_san_raul||b|rivadavia|-31.52668,-68.58471|Barrio San Raúl
b_barrio_san_roberto||b|rivadavia|-31.52872,-68.58954|Barrio San Roberto
b_barrio_sargento_cabral||b|rivadavia|-31.51987,-68.56321|Barrio Sargento Cabral
b_barrio_sierras_de_marquesado_sector_este||b|la_bebida|-31.54516,-68.61512|Barrio Sierras de Marquesado - Sector Este
b_barrio_sierras_de_marquesado_sector_oeste||b|la_bebida|-31.54517,-68.62051|Barrio Sierras de Marquesado - Sector Oeste
b_barrio_sindicato_quimicos||b|la_bebida|-31.55043,-68.60815|Barrio Sindicato Químicos
b_barrio_soeva_iii||b|rivadavia|-31.5442,-68.59164|Barrio SOEVA III
b_barrio_soldado_argentino||b|marquesado|-31.52253,-68.62511|Barrio Soldado Argentino
b_barrio_stotac||b|rivadavia|-31.51961,-68.58279|Barrio STOTAC
b_barrio_turf||b|rivadavia|-31.53117,-68.59534|Barrio Turf
b_barrio_udap_ii||b|rivadavia|-31.52465,-68.59395|Barrio UDAP II
b_barrio_universidad_catolica||b|rivadavia|-31.51755,-68.58958|Barrio Universidad Católica
b_camus||b|rivadavia|-31.53285,-68.59924|Barrio Camus
b_del_bono_green||b|rivadavia|-31.54169,-68.57531|Del Bono Green
b_huaziul||b|rivadavia|-31.51688,-68.57396|Barrio Huaziul
b_loteo_abierto_piedras_blancas||b|la_bebida|-31.55295,-68.62678|Loteo Abierto Piedras Blancas
b_loteo_abierto_terrazas_al_oeste||b|rivadavia|-31.5244,-68.60675|Loteo Abierto Terrazas al Oeste
b_loteo_mudap_barrio_mudap||b|rivadavia|-31.51222,-68.58883|Loteo MuDAP (Barrio MuDAP)
b_loteo_mulet||b|rivadavia|-31.51556,-68.56841|Loteo Mulet
b_loteo_publico_alta_vista||b|rivadavia|-31.52669,-68.60378|Loteo Público Alta Vista
b_loteo_pueblo_nuevo_echegaray_bloise||b|rivadavia|-31.52057,-68.59095|Loteo Pueblo Nuevo (Echegaray-Bloise)
b_loteo_reconquista||b|rivadavia|-31.5338,-68.57712|Loteo Reconquista
b_loteo_soria||b|rivadavia|-31.51678,-68.55934|Loteo Soria
b_loteo_widmer||b|rivadavia|-31.5282,-68.591|Loteo Widmer
b_natania_xv||b|rivadavia|-31.5355,-68.59784|Barrio Natania XV / Olivares de Natania
b_rivadavia_norte||=|b_barrio_parque_rivadavia_norte|-31.51265,-68.58175|Barrio Rivadavia Norte
b_torrentes_de_querit_loteo_abierto_torrentes_del_querit||b|rivadavia|-31.51667,-68.59922|Torrentes de Querit - Loteo Abierto (Torrentes del Querit)
b_villa_almirante_brown||b|rivadavia|-31.51112,-68.57445|Villa Almirante Brown
b_villa_andacollo||b|rivadavia|-31.52968,-68.57446|Villa Andacollo
b_villa_cabildo||b|||Villa Cabildo
b_villa_capdevilla||b|rivadavia|-31.51107,-68.59046|Villa Capdevilla
b_villa_chacabuco||b|marquesado|-31.5154,-68.61891|Villa Chacabuco
b_villa_del_bono||b|rivadavia|-31.54013,-68.56851|Villa Del Bono
b_villa_del_carmen||b|rivadavia|-31.55491,-68.55773|Villa del Carmen
b_villa_doncel||b|rivadavia|-31.53346,-68.58809|Villa Doncel
b_villa_elena||b|rivadavia|-31.51269,-68.57379|Villa Elena
b_villa_flora||b||-31.54841,-68.56738|Villa Flora
b_villa_giuliani||b|rivadavia|-31.51135,-68.56288|Villa Giuliani
b_villa_ines||b|rivadavia|-31.55754,-68.55651|Villa Inés
b_villa_lopez_mansilla||b|rivadavia|-31.52648,-68.57299|Villa López Mansilla
b_villa_los_lirios||b|rivadavia|-31.53559,-68.59135|Villa Los Lirios
b_villa_nuestra_senora_de_lourdes||b|rivadavia|-31.51313,-68.56149|Villa Nuestra Señora de Lourdes
b_villa_nueva_argentina||b|rivadavia|-31.55129,-68.56902|Villa Nueva Argentina
b_villa_perez_hernandez||b|rivadavia|-31.53244,-68.58989|Villa Pérez Hernández
b_villa_posleman||b|rivadavia|-31.52021,-68.55954|Villa Posleman
b_villa_rodriguez_pinto||b|rivadavia|-31.53692,-68.57107|Villa Rodríguez Pinto
b_villa_san_francisco||b|rivadavia|-31.51108,-68.60116|Villa San Francisco
b_villa_san_jose||b|rivadavia|-31.52569,-68.58347|Villa San José
b_villa_san_juan||b|rivadavia|-31.55565,-68.549|Villa San Juan
b_villa_san_roque||b|rivadavia|-31.53717,-68.57555|Villa San Roque
b_villa_santa_amalia||b|||Villa Santa Amalia
b_villa_santa_anita||b|rivadavia|-31.55495,-68.55306|Villa Santa Anita
b_villa_santa_rosa||b|||Villa Santa Rosa
b_villa_seminario||b|rivadavia|-31.53626,-68.5874|Villa Seminario
la_bebida||d||-31.54941,-68.61933|La Bebida
marquesado||d||-31.51949,-68.62351|Marquesado
p_banos_de_la_salud||p|rivadavia|-31.59737,-68.67202|Baños de la Salud
p_jardin_de_los_poetas||p|rivadavia|-31.54561,-68.68336|Jardín de los Poetas
quebrada_de_zonda||d||-31.55583,-68.69278|Quebrada de Zonda
rivadavia||d||-31.53244,-68.59714|Rivadavia
`,
  san_martin: `
barrio_sadop_bella_vista||d||-31.53421,-68.39847|Barrio Sadop - Bella Vista
b_barrio_bella_vista_barrio_bella_vista_estapa_1|barrio_bella_vista_barrio_bella_vista_estapa_1|b|villa_san_martin|-31.54159,-68.38969|Barrio Bella Vista (Barrio Bella Vista - Estapa 1)
b_barrio_bella_vista_ii_barrio_bella_vista_etapa_2|barrio_bella_vista_ii_barrio_bella_vista_etapa_2|b|villa_san_martin|-31.54314,-68.38784|Barrio Bella Vista II (Barrio Bella Vista - Etapa 2)
b_barrio_bella_vista_iii_barrio_bella_vista_estapa_3|barrio_bella_vista_iii_barrio_bella_vista_estapa_3|b|villa_san_martin|-31.54408,-68.38643|Barrio Bella Vista III (Barrio Bella Vista - Estapa 3)
b_barrio_bella_vista_iv_barrio_bella_vista_estapa_4|barrio_bella_vista_iv_barrio_bella_vista_estapa_4|b|villa_san_martin|-31.54377,-68.38703|Barrio Bella Vista IV (Barrio Bella Vista - Estapa 4)
b_barrio_bella_vista_v_barrio_bella_vista_estapa_5|barrio_bella_vista_v_barrio_bella_vista_estapa_5|b|villa_don_bosco|-31.54507,-68.38508|Barrio Bella Vista V (Barrio Bella Vista - Estapa 5)
b_barrio_ceferino_namuncura|barrio_ceferino_namuncura|b|villa_dominguito|-31.55643,-68.2993|Barrio Ceferino Namuncurá
b_barrio_dos_acequias|barrio_dos_acequias|b|dos_acequias|-31.49159,-68.41471|Barrio Dos Acequias
b_barrio_entre_rios|barrio_entre_rios|b|villa_don_bosco|-31.55081,-68.34712|Barrio Entre Ríos
b_barrio_jose_filiberto_jofre_primera_etapa|barrio_jose_filiberto_jofre_primera_etapa|b|dos_acequias|-31.48934,-68.41511|Barrio José Filiberto Jofré - Primera Etapa
b_barrio_jose_filiberto_jofre_segunda_etapa|barrio_jose_filiberto_jofre_segunda_etapa|b|dos_acequias|-31.49287,-68.41486|Barrio José Filiberto Jofré - Segunda Etapa
b_barrio_maria_auxiliadora|barrio_maria_auxiliadora|b|villa_don_bosco|-31.54891,-68.34406|Barrio María Auxiliadora
b_barrio_padre_carlos_barbero|barrio_padre_carlos_barbero|b|villa_don_bosco|-31.54967,-68.33765|Barrio Padre Carlos Barbero
b_barrio_pie_de_palo|barrio_pie_de_palo|b|villa_san_martin|-31.51614,-68.35385|Barrio Pie de Palo
b_barrio_sadop_sindicato_argentino_de_docentes_privados|barrio_sadop_sindicato_argentino_de_docentes_privados|=|barrio_sadop_bella_vista|-31.53441,-68.39925|Barrio SADOP (Sindicato Argentino de Docentes Privados)
b_barrio_san_isidro_labrador_sector_norte|barrio_san_isidro_labrador_sector_norte|b|villa_san_martin|-31.51174,-68.33553|Barrio San Isidro Labrador - Sector Norte
b_barrio_san_isidro_labrador_sector_sur|barrio_san_isidro_labrador_sector_sur|b|villa_san_martin|-31.51353,-68.33472|Barrio San Isidro Labrador - Sector Sur
b_barrio_san_jorge|barrio_san_jorge|b|villa_don_bosco|-31.54996,-68.33603|Barrio San Jorge
b_barrio_san_martin_71_viviendas|barrio_san_martin_71_viviendas|b|san_isidro|-31.48591,-68.32807|Barrio San Martín 71 Viviendas
b_barrio_san_martin_conjunto_4|barrio_san_martin_conjunto_4|b|san_isidro|-31.48333,-68.32751|Barrio San Martín Conjunto 4
b_barrio_virgen_del_rosario|barrio_virgen_del_rosario|b|villa_don_bosco|-31.54856,-68.34018|Barrio Virgen del Rosario
b_loteo_aurelia|loteo_aurelia|b|dos_acequias|-31.49874,-68.41636|Loteo Aurelia
dos_acequias||d||-31.49486,-68.41682|Dos Acequias
p_coll||p|villa_don_bosco|-31.54641,-68.36288|Coll
p_los_compartos||p|villa_don_bosco|-31.57177,-68.34806|Los Compartos
p_villa_lugano||p|barrio_sadop_bella_vista|-31.52094,-68.38004|Villa Lugano
san_isidro||d||-31.48715,-68.32479|San Isidro
villa_del_salvador||d||-31.46528,-68.41116|Villa del Salvador
villa_dominguito||d||-31.55916,-68.3005|Villa Dominguito
villa_don_bosco||d||-31.55382,-68.33898|Villa Don Bosco
villa_san_martin||d||-31.51668,-68.35012|Villa San Martín
`,
  santa_lucia: `
alto_de_sierra||d|||Alto de Sierra
b_alberdi||=|b_barrio_j_b_alberdi|-31.53191,-68.50017|Barrio Alberdi
b_asentamiento_difunta_correa||b|alto_de_sierra|-31.53619,-68.42277|Asentamiento Difunta Correa
b_asentamiento_estacion_pedro_echague||b|colonia_gutierrez|-31.50983,-68.46299|Asentamiento Estación Pedro Echagüe
b_asentamiento_rio_san_juan||b|alto_de_sierra|-31.52653,-68.42802|Asentamiento Río San Juan
b_asentamiento_san_judas_tadeo||b|alto_de_sierra|-31.52674,-68.42922|Asentamiento San Judas Tadeo
b_asentamiento_villa_veintiseis_de_febrero||b|santa_lucia|-31.50585,-68.50581|Asentamiento Villa Veintiseis de Febrero
b_barrio_alto_de_sierra_gendarme_argentino||b|colonia_gutierrez|-31.50329,-68.48462|Barrio Alto de Sierra - Gendarme Argentino
b_barrio_angel_de_rojas||b|santa_lucia|-31.52185,-68.50856|Barrio Ángel de Rojas
b_barrio_aoma_asociacion_obrera_minera_argentina||b|colonia_gutierrez|-31.52723,-68.47204|Barrio AOMA (Asociación Obrera Minera Argentina)
b_barrio_a_r_a_san_juan_ara_san_juan_ex_santa_lucia_conjunto_1||b|colonia_gutierrez|-31.51862,-68.48804|Barrio A.R.A. San Juan (ARA San Juan - ex Santa Lucía Conjunto 1)
b_barrio_balcarce||b|colonia_gutierrez|-31.53296,-68.46875|Barrio Balcarce
b_barrio_bermejito||b|colonia_gutierrez|-31.51102,-68.49601|Barrio Bermejito
b_barrio_cadetes_argentinos||b|colonia_gutierrez|-31.53405,-68.47662|Barrio Cadetes Argentinos
b_barrio_campodonico_ex_barrio_gobernador_ingeniero_david_chavez||b|santa_lucia|-31.53244,-68.49787|Barrio Campodónico (ex Barrio Gobernador Ingeniero David Chávez)
b_barrio_carolina_iii||b|santa_lucia|-31.53128,-68.5057|Barrio Carolina III
b_barrio_casa_quinta||b|colonia_richet_zapata|-31.5509,-68.45294|Barrio Casa Quinta
b_barrio_centro_empleados_de_comercio||b|santa_lucia|-31.53193,-68.4959|Barrio Centro Empleados de Comercio
b_barrio_colonia_zapata||b|colonia_gutierrez|-31.51832,-68.49125|Barrio Colonia Zapata
b_barrio_colon_sector_este||b|colonia_gutierrez|-31.50423,-68.49746|Barrio Colón Sector Este
b_barrio_colon_sector_oeste||b|colonia_gutierrez|-31.505,-68.50082|Barrio Colón Sector Oeste
b_barrio_complejo_don_pedro||b|santa_lucia|-31.54054,-68.48896|Barrio Complejo Don Pedro
b_barrio_conductores_i_sindicato_de_conductores_de_taxis_de_san_juan||b|colonia_gutierrez|-31.51942,-68.48825|Barrio Conductores I (Sindicato de Conductores de Taxis de San Juan)
b_barrio_consejo_habitacional_municipalidad_de_santa_lucia||b|santa_lucia|-31.54138,-68.50105|Barrio Consejo Habitacional Municipalidad de Santa Lucía
b_barrio_cooperativa_villa_maria||b|santa_lucia|-31.54529,-68.49348|Barrio Cooperativa Villa María
b_barrio_difunta_correa||b|alto_de_sierra|-31.53637,-68.41881|Barrio Difunta Correa
b_barrio_el_ceibo||b|santa_lucia|-31.52542,-68.49702|Barrio El Ceibo
b_barrio_el_remanso||b|colonia_gutierrez|-31.50837,-68.47998|Barrio El Remanso
b_barrio_el_vivero||b|santa_lucia|-31.52251,-68.50577|Barrio El Vivero
b_barrio_enoe_bravo||b|santa_lucia|-31.51912,-68.50908|Barrio Enoe Bravo
b_barrio_federacion_de_vinateros_ex_villa_gobernador_chavez_a_confirmar||b|santa_lucia|-31.53459,-68.50045|Barrio Federación de Viñateros (ex Villa Gobernador Chávez) (a confirmar)
b_barrio_gobernador_camilo_rojo||b|santa_lucia|-31.52562,-68.50419|Barrio Gobernador Camilo Rojo
b_barrio_heroes_del_belgrano_ex_las_tierritas||b|colonia_gutierrez|-31.50636,-68.50003|Barrio Héroes del Belgrano (Ex Las Tierritas)
b_barrio_itati_ex_lote_hogar_n_10||b|santa_lucia|-31.5357,-68.4887|Barrio Itatí (ex Lote Hogar Nº 10)
b_barrio_jana||b|santa_lucia|-31.54992,-68.49851|Barrio Jana
b_barrio_jardin_del_milagro||b|santa_lucia|-31.52401,-68.49511|Barrio Jardín del Milagro
b_barrio_jardin_s_m_a_t_a_ampliacion_smata_sindicato_de_mecanicos_y_afines_del_transporte_automotor||b|santa_lucia|-31.52714,-68.49859|Barrio Jardín S.M.A.T.A. Ampliación (SMATA - Sindicato de Mecánicos y Afines del Transporte Automotor)
b_barrio_jardin_s_m_a_t_a_smata_sindicato_de_mecanicos_y_afines_del_transporte_automotor||b|santa_lucia|-31.52752,-68.50037|Barrio Jardín S.M.A.T.A. (SMATA - Sindicato de Mecánicos y Afines del Transporte Automotor)
b_barrio_j_b_alberdi||b|santa_lucia|-31.53191,-68.50017|Barrio J. B. Alberdi
b_barrio_jose_maria_cortez||b|santa_lucia|-31.5414,-68.49113|Barrio José María Cortez
b_barrio_kennedy||b|santa_lucia|-31.52737,-68.50666|Barrio Kennedy
b_barrio_laprida||b|santa_lucia|-31.5393,-68.49353|Barrio Laprida
b_barrio_las_moreras||b|santa_lucia|-31.53522,-68.49906|Barrio Las Moreras
b_barrio_las_vinas||b|santa_lucia|-31.51555,-68.50214|Barrio Las Viñas
b_barrio_libertador_iv||b|colonia_gutierrez|-31.52753,-68.47377|Barrio Libertador IV
b_barrio_los_nogales||b|colonia_gutierrez|-31.50916,-68.48191|Barrio Los Nogales
b_barrio_los_solares||b|santa_lucia|-31.54685,-68.49556|Barrio Los Solares
b_barrio_los_troperos||b|colonia_gutierrez|-31.50398,-68.50022|Barrio Los Troperos
b_barrio_medalla_milagrosa_ex_lote_hogar_n_36||b|santa_lucia|-31.52443,-68.50092|Barrio Medalla Milagrosa (ex Lote Hogar Nº 36)
b_barrio_municipal_santa_lucia||b|santa_lucia|-31.53891,-68.4873|Barrio Municipal Santa Lucía
b_barrio_natania_xxiv_natania_24_santa_lucia||b|colonia_gutierrez|-31.53473,-68.47736|Barrio Natania XXIV (Natania 24 - Santa Lucía)
b_barrio_nicolas_avellaneda||b|santa_lucia|-31.53409,-68.49205|Barrio Nicolás Avellaneda
b_barrio_noreste_iii||b|santa_lucia|-31.50925,-68.50356|Barrio Noreste III
b_barrio_palmera||b|santa_lucia|-31.51261,-68.50521|Barrio Palmera
b_barrio_parque_aconcagua||b|colonia_gutierrez|-31.504,-68.47778|Barrio Parque Aconcagua
b_barrio_patricias_sanjuaninas||b|santa_lucia|-31.53386,-68.50702|Barrio Patricias Sanjuaninas
b_barrio_portal_de_cuyo_ex_rural_i||b|colonia_gutierrez|-31.51771,-68.47695|Barrio Portal de Cuyo (Ex Rural I)
b_barrio_portal_del_este||b|santa_lucia|-31.54406,-68.48857|Barrio Portal del Este
b_barrio_portico_de_alto_de_sierra||b|alto_de_sierra|-31.53831,-68.44159|Barrio Pórtico de Alto de Sierra
b_barrio_puente_rufino||b|alto_de_sierra|-31.53762,-68.46569|Barrio Puente Rufino
b_barrio_quintas_del_libertador||b|santa_lucia|-31.5321,-68.48708|Barrio Quintas del Libertador
b_barrio_recuerdos_de_provincia||b|santa_lucia|-31.52928,-68.50025|Barrio Recuerdos de Provincia
b_barrio_residencial_jose_ignacio_de_la_roza||b|santa_lucia|-31.53795,-68.50046|Barrio Residencial José Ignacio de la Roza
b_barrio_residencial_villa_isabel||b|santa_lucia|-31.54627,-68.48568|Barrio Residencial Villa Isabel
b_barrio_retiro||b|santa_lucia|-31.51028,-68.50587|Barrio Retiro
b_barrio_roque_saenz_pena||b|santa_lucia|-31.52932,-68.49802|Barrio Roque Sáenz Peña
b_barrio_rural_2||b|alto_de_sierra|-31.53657,-68.42848|Barrio Rural 2
b_barrio_san_javier||b|santa_lucia|-31.54897,-68.49608|Barrio San Javier
b_barrio_san_lorenzo||b|santa_lucia|-31.52072,-68.49456|Barrio San Lorenzo
b_barrio_santa_clara||b|alto_de_sierra|-31.53896,-68.4574|Barrio Santa Clara
b_barrio_santa_lucia_conjunto_4||b|santa_lucia|-31.5476,-68.47666|Barrio Santa Lucía Conjunto 4
b_barrio_santa_lucia_conjunto_ii_la_colonia_conjunto_2||b|colonia_gutierrez|-31.50589,-68.48437|Barrio Santa Lucía Conjunto II La Colonia (Conjunto 2)
b_barrio_santa_lucia_conjunto_vi_conjunto_6||b|colonia_gutierrez|-31.5102,-68.48215|Barrio Santa Lucía Conjunto VI (Conjunto 6)
b_barrio_santa_lucia_ex_lote_hogar_n_26||b|santa_lucia|-31.51957,-68.49967|Barrio Santa Lucía (ex Lote Hogar Nº 26)
b_barrio_santa_lucia_norte||b|colonia_gutierrez|-31.50508,-68.4992|Barrio Santa Lucía Norte
b_barrio_santo_tomas||b|santa_lucia|-31.5384,-68.50577|Barrio Santo Tomás
b_barrio_sociedad_civil_cedro_azul||b|santa_lucia|-31.53791,-68.49248|Barrio Sociedad Civil Cedro Azul
b_barrio_solares_de_don_jose_maria||b|santa_lucia|-31.54954,-68.49613|Barrio Solares de Don José María
b_barrio_solares_de_santa_lucia||b|alto_de_sierra|-31.53924,-68.46784|Barrio Solares de Santa Lucía
b_barrio_thomas_edison_barrio_tomas_edison||b|santa_lucia|-31.52595,-68.49757|Barrio Thomas Edison (Barrio Tomás Edison)
b_barrio_tierra_del_fuego||b|santa_lucia|-31.52274,-68.50145|Barrio Tierra del Fuego
b_barrio_trabajadores_viales_nacionales||b|santa_lucia|-31.54088,-68.48653|Barrio Trabajadores Viales Nacionales
b_barrio_udap_i||b|santa_lucia|-31.53578,-68.49514|Barrio UDAP I
b_barrio_utedyc_union_de_trabajadores_de_entidades_deportivas_y_civiles||b|santa_lucia|-31.54667,-68.48217|Barrio UTEDYC (Unión de Trabajadores de Entidades Deportivas y Civiles)
b_barrio_valle_pintado||b|santa_lucia|-31.54902,-68.50052|Barrio Valle Pintado
b_barrio_vesta_ii||b|santa_lucia|-31.51345,-68.50663|Barrio Vesta II
b_barrio_villa_del_parque||b|santa_lucia|-31.54442,-68.49863|Barrio Villa del Parque
b_barrio_vistas_del_este_loteo_asociacion_civil_crecer_santaluceno||b|colonia_gutierrez|-31.52131,-68.45765|Barrio Vistas del Este (Loteo Asociación Civil Crecer Santaluceño)
b_campodonico||=|b_barrio_campodonico_ex_barrio_gobernador_ingeniero_david_chavez|-31.53244,-68.49787|Barrio Campodónico
b_complejo_enriqueta||b|alto_de_sierra|-31.53482,-68.4626|Complejo Enriqueta
b_kennedy||=|b_barrio_kennedy|-31.52737,-68.50666|Barrio Kennedy
b_la_don_arturo||=|b_villa_don_arturo|-31.53521,-68.47237|Villa La Don Arturo
b_las_moreras||=|b_barrio_las_moreras|-31.53522,-68.49906|Barrio Las Moreras
b_lote_hogar_n_21||b|colonia_gutierrez|-31.52015,-68.48886|Lote Hogar Nº 21
b_loteo_angelita||b|santa_lucia|-31.52084,-68.49835|Loteo Angelita
b_loteo_campos_de_suenos||b|colonia_gutierrez|-31.53772,-68.48008|Loteo Campos de Sueños
b_loteo_familiar_maimara_ii||b|colonia_gutierrez|-31.51048,-68.49722|Loteo Familiar Maimara II
b_loteo_la_comarca||b|alto_de_sierra|-31.54192,-68.45022|Loteo La Comarca
b_loteo_la_stanza||b|colonia_gutierrez|-31.53739,-68.47651|Loteo La Stanza
b_loteo_maffezzini||b|santa_lucia|-31.54343,-68.50509|Loteo Maffezzini
b_loteo_publico_altamira_alta_mira||b|colonia_gutierrez|-31.51281,-68.49753|Loteo Público Altamira (Alta Mira)
b_loteo_sauzales_de_rizzo||b|santa_lucia|-31.53743,-68.49518|Loteo Sauzales de Rizzo
b_loteo_villa_sol||b|colonia_gutierrez|-31.50343,-68.48922|Loteo Villa Sol
b_villa_alba||b|colonia_gutierrez|-31.50537,-68.50375|Villa Alba
b_villa_balcarce||b|alto_de_sierra|-31.536,-68.46545|Villa Balcarce
b_villa_castro_guzman_de_agurado||b|santa_lucia|-31.52476,-68.50655|Villa Castro Guzmán de Agurado
b_villa_don_arturo||b||-31.53521,-68.47237|Villa Don Arturo
b_villa_ferrer_yanzi||b|santa_lucia|-31.54363,-68.50635|Villa Ferrer Yanzi
b_villa_ford_barrio_independencia||b|santa_lucia|-31.53265,-68.49222|Villa Ford (Barrio Independencia)
b_villa_larrain||b|santa_lucia|-31.52964,-68.50121|Villa Larrain
b_villa_libertador||b|alto_de_sierra|-31.53484,-68.45145|Villa Libertador
b_villa_luz_del_mundo||b|colonia_gutierrez|-31.53307,-68.48078|Villa Luz del Mundo
b_villa_manuelita||b|colonia_gutierrez|-31.51555,-68.49769|Villa Manuelita
b_villa_manzini||b|colonia_gutierrez|-31.51144,-68.50029|Villa Manzini
b_villa_maria||=|b_barrio_cooperativa_villa_maria|-31.54529,-68.49348|Villa María
b_villa_marini||b|santa_lucia|-31.51902,-68.50272|Villa Marini
b_villa_munoz||b|santa_lucia|-31.52334,-68.50791|Villa Muñoz
b_villa_pueyrredon||b|santa_lucia|-31.5143,-68.50204|Villa Pueyrredón
b_villa_rizzo||b|santa_lucia|-31.53861,-68.49678|Villa Rizzo
b_villa_san_pablo||b|colonia_gutierrez|-31.52185,-68.49133|Villa San Pablo
b_villa_sargento_cabral||b|santa_lucia|-31.51673,-68.50219|Villa Sargento Cabral
b_villa_urquiza||b|colonia_gutierrez|-31.50662,-68.50382|Villa Urquiza
colonia_gutierrez||d||-31.52729,-68.47222|Colonia Gutiérrez
colonia_richet_zapata||d||-31.5509,-68.45294|Colonia Richet-Zapata
santa_lucia||d||-31.54054,-68.49787|Santa Lucía
`,
  sarmiento: `
b_barrio_celeste_y_blanco|barrio_celeste_y_blanco|b|villa_media_agua|-31.98608,-68.438|Barrio Celeste y Blanco
b_barrio_cienaguita|barrio_cienaguita|b|cienaguita|-32.07694,-68.68604|Barrio Cienaguita
b_barrio_cochagual|barrio_cochagual|b|punta_del_medano|-31.91356,-68.37546|Barrio Cochagual
b_barrio_covisar|barrio_covisar|b|villa_media_agua|-31.98106,-68.43787|Barrio CoViSar
b_barrio_del_carmen_ii|barrio_del_carmen_ii|b|los_berros|-31.95639,-68.64458|Barrio del Carmen II
b_barrio_guell|barrio_guell|b|villa_media_agua|-31.978,-68.41987|Barrio Güell
b_barrio_lagunas_del_rosario|barrio_lagunas_del_rosario|b|villa_media_agua|-31.993,-68.42044|Barrio Lagunas del Rosario
b_barrio_la_silvica|barrio_la_silvica|b|las_lagunas|-31.96982,-68.32515|Barrio La Silvica
b_barrio_las_lagunas|barrio_las_lagunas|b|las_lagunas|-32.04441,-68.36807|Barrio Las Lagunas
b_barrio_los_berros|barrio_los_berros|b|los_berros|-31.9583,-68.65807|Barrio Los Berros
b_barrio_moreno|barrio_moreno|b|villa_media_agua|-31.97366,-68.42002|Barrio Moreno
b_barrio_municipal_sur_sector_1|barrio_municipal_sur_sector_1|b|villa_media_agua|-31.98297,-68.41886|Barrio Municipal Sur - Sector 1
b_barrio_patino|barrio_patino|b|villa_media_agua|-31.99015,-68.42355|Barrio Patiño
b_barrio_punta_del_medano|barrio_punta_del_medano|b|punta_del_medano|-31.89486,-68.41828|Barrio Punta del Médano
b_barrio_sarmiento_conjunto_1_barrio_sarmiento_i_barrio_cochagual_norte|barrio_sarmiento_conjunto_1_barrio_sarmiento_i_barrio_cochagual_norte|b|punta_del_medano|-31.88131,-68.38524|Barrio Sarmiento Conjunto 1 (Barrio Sarmiento I - Barrio Cochagual Norte)
b_barrio_sarmiento_conjunto_vi|barrio_sarmiento_conjunto_vi|b|colonia_fiscal|-31.89812,-68.47289|Barrio Sarmiento Conjunto VI
b_barrio_solares_del_sur|barrio_solares_del_sur|b|villa_media_agua|-31.98679,-68.4343|Barrio Solares del Sur
b_barrio_toranzo|barrio_toranzo|b|villa_media_agua|-31.98112,-68.44219|Barrio Toranzo
b_barrio_tres_esquinas|barrio_tres_esquinas|b|las_lagunas|-32.06616,-68.42921|Barrio Tres Esquinas
b_barrio_villa_media_agua_i_villa_media_agua_1|barrio_villa_media_agua_i_villa_media_agua_1|b|villa_media_agua|-31.99372,-68.42042|Barrio Villa Media Agua I (Villa Media Agua 1)
b_barrio_virgen_de_lujan_ii|barrio_virgen_de_lujan_ii|b|villa_media_agua|-31.99314,-68.41762|Barrio Virgen de Luján II
canada_honda||d||-31.98513,-68.54866|Cañada Honda
cienaguita||d||-32.07716,-68.69353|Cienaguita
colonia_fiscal||d||-31.90221,-68.47071|Colonia Fiscal
divisadero||d||-32.00727,-68.69387|Divisadero
guanacache||d||-32.06444,-68.58969|Guanacache
las_lagunas||d||-32.04415,-68.36796|Las Lagunas
los_berros||d||-31.95283,-68.65415|Los Berros
p_alto_verde||p|guanacache|-32.25151,-68.50872|Alto Verde
p_cochagual||p|punta_del_medano|-31.90118,-68.38979|Cochagual
p_colonia_san_antonio||p|las_lagunas|-32.02086,-68.39115|Colonia San Antonio
pedernal||d||-31.99641,-68.76395|Pedernal
p_el_acequion||p|pedernal|-32.09476,-68.88425|El Acequión
p_los_nogales||p|las_lagunas|-31.97248,-68.3122|Los Nogales
p_ramblon||p|cienaguita|-32.30701,-68.65952|Ramblón
p_retamito||p|guanacache|-32.1032,-68.5988|Retamito
p_san_carlos||p|las_lagunas|-32.10115,-68.45983|San Carlos
p_tres_esquinas||p|las_lagunas|-32.06629,-68.42916|Tres Esquinas
punta_del_medano||d||-31.89418,-68.41876|Punta del Médano
villa_media_agua||d||-31.98145,-68.42667|Villa Media Agua
`,
  ullum: `
b_asentamiento_el_chilote|asentamiento_el_chilote|b|villa_ibanez|-31.42947,-68.71793|Asentamiento El Chilote
b_asentamiento_villa_del_lago|asentamiento_villa_del_lago|b|villa_ibanez|-31.4706,-68.72356|Asentamiento Villa del Lago
b_barrio_25_de_mayo|barrio_25_de_mayo|b|villa_ibanez|-31.46787,-68.73672|Barrio 25 de Mayo
b_barrio_agapito_floro_gil_ullum_conjunto_1|barrio_agapito_floro_gil_ullum_conjunto_1|b|villa_ibanez|-31.47524,-68.75276|Barrio Agapito Floro Gil (Ullum Conjunto 1)
b_barrio_agua_y_energia|barrio_agua_y_energia|b|villa_ibanez|-31.4631,-68.73822|Barrio Agua y Energía
b_barrio_dique_de_ullum_dique_de_ullum_i|barrio_dique_de_ullum_dique_de_ullum_i|b|villa_ibanez|-31.46641,-68.73467|Barrio Dique de Ullum (Dique de Ullum I)
b_barrio_dique_de_ullum_ii|barrio_dique_de_ullum_ii|b|villa_ibanez|-31.46542,-68.73335|Barrio Dique de Ullum II
b_barrio_entre_aguas_loteo_residencial|barrio_entre_aguas_loteo_residencial|b|villa_ibanez|-31.47027,-68.73277|Barrio Entre Aguas - Loteo Residencial
b_barrio_feres|barrio_feres|b|villa_ibanez|-31.46461,-68.74713|Barrio Feres
b_barrio_higueritas_ii_las_higueritas_2|barrio_higueritas_ii_las_higueritas_2|b|villa_ibanez|-31.47187,-68.74912|Barrio Higueritas II (Las Higueritas 2)
b_barrio_higueritas_i_las_higueritas_1|barrio_higueritas_i_las_higueritas_1|b|villa_ibanez|-31.47609,-68.75392|Barrio Higueritas I (Las Higueritas 1)
b_barrio_jose_americo_grimalt_sectores_i_ii_y_iii|barrio_jose_americo_grimalt_sectores_i_ii_y_iii|b|villa_ibanez|-31.46821,-68.7456|Barrio José Américo Grimalt (Sectores I, II y III)
b_barrio_lago_de_ullum|barrio_lago_de_ullum|b|villa_ibanez|-31.47339,-68.74644|Barrio Lago de Ullum
b_barrio_margarita_ferra_de_bartol_ullum_conjunto_ii|barrio_margarita_ferra_de_bartol_ullum_conjunto_ii|b|villa_ibanez|-31.46716,-68.74104|Barrio Margarita Ferrá de Bartol (Ullum Conjunto II)
b_barrio_radio_colon|barrio_radio_colon|b|villa_ibanez|-31.45885,-68.72942|Barrio Radio Colón
b_barrio_sierra_de_la_invernada|barrio_sierra_de_la_invernada|b|villa_ibanez|-31.46648,-68.73873|Barrio Sierra de la Invernada
b_barrio_ullum_ii|barrio_ullum_ii|b|villa_ibanez|-31.47085,-68.74534|Barrio Ullum II
b_lote_hogar_n_55|lote_hogar_n_55|b|villa_ibanez|-31.46718,-68.73961|Lote Hogar Nº 55
b_loteo_municipal|loteo_municipal|b|villa_ibanez|-31.47569,-68.74657|Loteo Municipal
b_loteo_residencial_las_palmeras_ii|loteo_residencial_las_palmeras_ii|b|villa_ibanez|-31.45165,-68.72491|Loteo Residencial Las Palmeras II
b_villa_aurora|villa_aurora|b|villa_ibanez|-31.47111,-68.74682|Villa Aurora
b_villa_santa_rosa|villa_santa_rosa|b|villa_ibanez|-31.47679,-68.75252|Villa Santa Rosa
p_barrio_costa_magna||p|villa_ibanez|-31.44248,-68.67589|Barrio Costa Magna
p_dique_punta_negra||p|villa_ibanez|-31.51535,-68.81046|Dique Punta Negra
p_dique_ullum||p|villa_ibanez|-31.46343,-68.65285|Dique Ullum
p_hualilan||p||-30.735,-68.95497|Hualilán
p_la_banderita||p|villa_ibanez|-31.06646,-68.52087|La Banderita
p_la_cienaga||p||-30.86423,-68.94541|La Ciénaga
p_la_invernada||p||-30.9479,-69.08408|La Invernada
p_quebrada_de_los_gauchos||p|villa_ibanez|-31.01552,-68.76574|Quebrada de los Gauchos
p_talacasto||p|villa_ibanez|-31.09862,-68.63995|Talacasto
p_termas_de_talacasto||p|villa_ibanez|-31.02273,-68.74814|Termas de Talacasto
villa_ibanez||d||-31.46569,-68.73471|Villa Ibáñez
`,
  valle_fertil: `
astica||d||-30.95506,-67.30447|Astica
balde_del_rosario||d||-30.32094,-67.69683|Balde del Rosario
b_barrio_margarita_ferra_de_bartol_valle_fertil_conjunto_2|barrio_margarita_ferra_de_bartol_valle_fertil_conjunto_2|b|villa_san_agustin|-30.64522,-67.46256|Barrio Margarita Ferrá de Bartol (Valle Fértil Conjunto 2)
b_barrio_usno|barrio_usno|b|usno|-30.56788,-67.53517|Barrio Usno
b_barrio_valle_norte|barrio_valle_norte|b|villa_san_agustin|-30.62986,-67.46073|Barrio Valle Norte
chucuma||d||-31.06942,-67.28211|Chucuma
las_tumanas||d||-30.86472,-67.32222|Las Tumanas
los_baldecitos||d||-30.22154,-67.69539|Los Baldecitos
p_agua_cercada||p|astica|-30.80486,-67.36633|Agua Cercada
p_balde_del_norte||p|villa_san_agustin|-30.58634,-67.42532|Balde del Norte
p_baldes_de_astica||p|astica|-30.91624,-67.24297|Baldes de Astica
p_baldes_de_la_chilca||p|villa_san_agustin|-30.64103,-67.4157|Baldes de la Chilca
p_baldes_del_sur||p|villa_san_agustin|-30.6927,-67.38934|Baldes del Sur
p_colonia_los_valencianos||p|villa_san_agustin|-30.60061,-67.41571|Colonia Los Valencianos
p_cuchillaco||p|astica|-30.91084,-67.31586|Cuchillaco
p_ischigualasto||p|los_baldecitos|-30.16345,-67.84279|Ischigualasto
p_la_majadita||p|villa_san_agustin|-30.68075,-67.50551|La Majadita
p_las_juntas||p|villa_san_agustin|-30.73016,-67.58613|Las Juntas
p_las_salinas||p|chucuma|-31.43853,-67.18376|Las Salinas
p_los_bretes||p|villa_san_agustin|-30.76649,-67.47443|Los Bretes
p_rincon_chico||p|balde_del_rosario|-30.29062,-67.7176|Rincón Chico
p_san_antonio||p|balde_del_rosario|-30.35682,-67.68627|San Antonio
usno||d||-30.56707,-67.54206|Usno
villa_san_agustin||d||-30.63464,-67.46782|Villa San Agustín
`,
  veinticinco_de_mayo: `
b_barrio_20_de_junio|barrio_20_de_junio|b|tupeli|-31.83764,-68.35314|Barrio 20 de Junio
b_barrio_25_de_mayo_conjunto_ii_barrio_santa_rosa_2|barrio_25_de_mayo_conjunto_ii_barrio_santa_rosa_2|b|villa_santa_rosa|-31.74293,-68.31948|Barrio 25 de Mayo Conjunto II (Barrio Santa Rosa 2)
b_barrio_25_de_mayo_conjunto_iii_conjunto_3_sector_norte|barrio_25_de_mayo_conjunto_iii_conjunto_3_sector_norte|b|villa_borjas_la_chimbera|-31.80468,-68.32947|Barrio 25 de Mayo Conjunto III (Conjunto 3) - Sector Norte
b_barrio_25_de_mayo_conjunto_iii_conjunto_3_sector_sur|barrio_25_de_mayo_conjunto_iii_conjunto_3_sector_sur|b|villa_borjas_la_chimbera|-31.80723,-68.32972|Barrio 25 de Mayo Conjunto III (Conjunto 3) - Sector Sur
b_barrio_27_de_diciembre|barrio_27_de_diciembre|b|villa_santa_rosa|-31.74513,-68.32192|Barrio 27 de Diciembre
b_barrio_algarrobo_verde|barrio_algarrobo_verde|b|villa_santa_rosa|-31.75295,-68.31183|Barrio Algarrobo Verde
b_barrio_antonio_torres|barrio_antonio_torres|b|villa_santa_rosa|-31.74079,-68.32087|Barrio Antonio Torres
b_barrio_don_bosco|barrio_don_bosco|b|villa_santa_rosa|-31.74036,-68.32079|Barrio Don Bosco
b_barrio_el_chanar_barrio_esquina_el_chanar|barrio_el_chanar_barrio_esquina_el_chanar|b|villa_santa_rosa|-31.75388,-68.34289|Barrio El Chañar (Barrio Esquina El Chañar)
b_barrio_juan_albarracin|barrio_juan_albarracin|b|el_encon|-32.2153,-67.79531|Barrio Juan Albarracín
b_barrio_la_chimbera_i|barrio_la_chimbera_i|b|villa_borjas_la_chimbera|-31.83013,-68.2461|Barrio La Chimbera I
b_barrio_la_chimbera_ii|barrio_la_chimbera_ii|b|villa_borjas_la_chimbera|-31.82692,-68.24717|Barrio La Chimbera II
b_barrio_los_algarrobos|barrio_los_algarrobos|b|villa_santa_rosa|-31.74137,-68.31143|Barrio Los Algarrobos
b_barrio_lote_hogar_villa_yanello|barrio_lote_hogar_villa_yanello|b|villa_el_tango|-31.73353,-68.25141|Barrio Lote Hogar Villa Yanello
b_barrio_peniel_primera_etapa|barrio_peniel_primera_etapa|b|villa_santa_rosa|-31.73935,-68.31988|Barrio Peniel - Primera Etapa
b_barrio_peniel_segunda_etapa|barrio_peniel_segunda_etapa|b|villa_santa_rosa|-31.7389,-68.32248|Barrio Peniel - Segunda Etapa
b_barrio_s_casu|barrio_s_casu|b|villa_santa_rosa|-31.74174,-68.32216|Barrio S. Casú
b_barrio_tupeli_sector_ii_tupeli_sector_2|barrio_tupeli_sector_ii_tupeli_sector_2|b|tupeli|-31.83732,-68.35168|Barrio Tupelí Sector II (Tupelí Sector 2)
b_barrio_villa_borjas|barrio_villa_borjas|b|villa_borjas_la_chimbera|-31.80576,-68.32962|Barrio Villa Borjas
b_villa_beretta_villa_bereta|villa_beretta_villa_bereta|b|villa_borjas_la_chimbera|-31.83029,-68.33166|Villa Beretta (Villa Bereta)
b_villa_carino|villa_carino|b|villa_el_tango|-31.76318,-68.22183|Villa Cariño
b_villa_dominga_yanello_villa_yanelo|villa_dominga_yanello_villa_yanelo|b|villa_el_tango|-31.73501,-68.2494|Villa Dominga Yanello (Villa Yanelo)
b_villa_el_tango_villa_la_salud|villa_el_tango_villa_la_salud|b|villa_el_tango|-31.74901,-68.23587|Villa El Tango (Villa La Salud)
el_encon||d||-32.21706,-67.79577|El Encón
p_algarrobo_verde||p|villa_santa_rosa|-31.77268,-68.30445|Algarrobo Verde
p_camarico||p|el_encon|-32.04661,-68.00246|Camarico
p_cristo_peregrino||p|el_encon|-32.096,-67.93794|Cristo Peregrino
p_cruz_de_san_pedro||p|el_encon|-32.21848,-67.47608|Cruz de San Pedro
p_cuatro_esquinas||p|villa_santa_rosa|-31.73108,-68.34418|Cuatro Esquinas
p_las_casuarinas||p|villa_borjas_la_chimbera|-31.78601,-68.29503|Las Casuarinas
p_la_tranca||p||-32.31905,-67.30569|La Tranca
p_pozo_del_salado||p|villa_el_tango|-31.71275,-68.24526|Pozo del Salado
p_punta_del_agua||p|tupeli|-32.04083,-68.16837|Punta del Agua
p_punta_del_medano||p|el_encon|-32.25974,-67.40551|Punta del Médano
tupeli||d||-31.83611,-68.35852|Tupelí
villa_borjas_la_chimbera||d||-31.81015,-68.32845|Villa Borjas - La Chimbera
villa_el_tango||d||-31.74926,-68.23609|Villa El Tango
villa_santa_rosa||d||-31.74482,-68.31429|Villa Santa Rosa
`,
  zonda: `
b_barrio_altos_de_zonda_altos_de_zonda_i|barrio_altos_de_zonda_altos_de_zonda_i|b|sierras_azules|-31.56392,-68.7333|Barrio Altos de Zonda (Altos de Zonda I)
b_barrio_altos_de_zonda_ii|barrio_altos_de_zonda_ii|b|sierras_azules|-31.56527,-68.7313|Barrio Altos de Zonda II
b_barrio_basilio_nievas|barrio_basilio_nievas|b|villa_basilio_nievas|-31.54857,-68.72793|Barrio Basilio Nievas
b_barrio_las_totoras|barrio_las_totoras|b|villa_basilio_nievas|-31.54098,-68.75067|Barrio Las Totoras
b_barrio_obrero_municipal|barrio_obrero_municipal|b|villa_basilio_nievas|-31.53821,-68.75136|Barrio Obrero Municipal
b_barrio_portal_de_la_montana|barrio_portal_de_la_montana|b|sierras_azules|-31.56337,-68.74402|Barrio Portal de la Montaña
b_barrio_ricardo_colombo|barrio_ricardo_colombo|b|villa_basilio_nievas|-31.54213,-68.74601|Barrio Ricardo Colombo
b_barrio_serranias|barrio_serranias|b|villa_basilio_nievas|-31.55269,-68.73168|Barrio Serranías
b_barrio_sierras_azules_i|barrio_sierras_azules_i|b|sierras_azules|-31.56433,-68.75246|Barrio Sierras Azules I
b_barrio_sierras_azules_ii|barrio_sierras_azules_ii|b|sierras_azules|-31.56883,-68.74925|Barrio Sierras Azules II
b_barrio_tontal|barrio_tontal|b|villa_basilio_nievas|-31.54758,-68.73099|Barrio Tontal
b_barrio_villa_esperanza_barrio_la_esperanza_sector_a_primera_etapa_etapa_a1|barrio_villa_esperanza_barrio_la_esperanza_sector_a_primera_etapa_etapa_a1|b|villa_basilio_nievas|-31.5478,-68.73891|Barrio Villa Esperanza (Barrio La Esperanza) - Sector A Primera Etapa (Etapa A1)
b_barrio_villa_esperanza_barrio_la_esperanza_sector_a_segunda_etapa_etapa_a2|barrio_villa_esperanza_barrio_la_esperanza_sector_a_segunda_etapa_etapa_a2|b|villa_basilio_nievas|-31.54771,-68.73765|Barrio Villa Esperanza (Barrio La Esperanza) - Sector A Segunda Etapa (Etapa A2)
b_barrio_villa_esperanza_barrio_la_esperanza_sector_b|barrio_villa_esperanza_barrio_la_esperanza_sector_b|b|villa_basilio_nievas|-31.55183,-68.73819|Barrio Villa Esperanza (Barrio La Esperanza) - Sector B
b_barrio_zonda_conjunto_2_ampliacion|barrio_zonda_conjunto_2_ampliacion|b|villa_basilio_nievas|-31.54734,-68.73988|Barrio Zonda Conjunto 2 Ampliación
b_barrio_zonda_conjunto_i|barrio_zonda_conjunto_i|b|villa_basilio_nievas|-31.54605,-68.74116|Barrio Zonda Conjunto I
b_barrio_zonda_conjunto_ii|barrio_zonda_conjunto_ii|b|villa_basilio_nievas|-31.54565,-68.73991|Barrio Zonda Conjunto II
b_complejo_casas_de_zonda|complejo_casas_de_zonda|b|villa_tacu|-31.53836,-68.71244|Complejo Casas de Zonda
b_complejo_tres_lagos|complejo_tres_lagos|b|villa_basilio_nievas|-31.51746,-68.76816|Complejo Tres Lagos
b_loteo_la_lucinda_primera_etapa|loteo_la_lucinda_primera_etapa|b|villa_basilio_nievas|-31.5447,-68.71145|Loteo La Lucinda - Primera Etapa
b_loteo_la_lucinda_segunda_etapa|loteo_la_lucinda_segunda_etapa|b|villa_basilio_nievas|-31.54433,-68.7127|Loteo La Lucinda - Segunda Etapa
b_loteo_recabarren|loteo_recabarren|b|villa_basilio_nievas|-31.55206,-68.72473|Loteo Recabarren
b_loteo_serrano_rincon_de_sierra_chica|loteo_serrano_rincon_de_sierra_chica|b|villa_tacu|-31.53114,-68.69803|Loteo Serrano Rincón de Sierra Chica
b_villa_lihue_tierra_de_vida|villa_lihue_tierra_de_vida|b|villa_basilio_nievas|-31.54458,-68.74682|Villa Lihué - Tierra de Vida
p_agua_pinto||p|villa_basilio_nievas|-31.77054,-68.94015|Agua Pinto
p_dique_los_caracoles||p|villa_basilio_nievas|-31.51736,-68.96821|Dique Los Caracoles
p_las_higueras||p|villa_basilio_nievas|-31.53528,-68.84852|Las Higueras
p_pachaco||p|villa_basilio_nievas|-31.29708,-69.08823|Pachaco
p_portezuelo_el_tambolar||p|villa_basilio_nievas|-31.36784,-69.00941|Portezuelo El Tambolar
sierras_azules||d||-31.56514,-68.74206|Sierras Azules
villa_basilio_nievas||d||-31.55021,-68.73133|Villa Basilio Nievas
villa_tacu||d||-31.52617,-68.70525|Villa Tacú
`,
};

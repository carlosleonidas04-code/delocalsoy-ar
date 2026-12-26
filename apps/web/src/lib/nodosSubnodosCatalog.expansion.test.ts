import { describe, expect, it } from 'vitest';
import { NODOS_NAV_ITEMS, SUBNODOS_NAV_CATALOG, findSubnodoById, getNodoNavItem, getSubnodosByNode } from './nodosSubnodosCatalog';
import { BARRIOS_REPETIDOS } from './nodosSubnodosRepetidos';

// EXPANSIÓN 19 NODOS (mandato DH 14/12/2026): catálogo de 3 → 19 nodos con
// 238 entidades nuevas (77 distritos + 129 parajes + 32 barrios GSN).
// Honestidad R15: los puntos publicados citan fuente (seeds oficiales
// sincronizadas en #1020, Alto de Sierra Este en #1021, barrios GSN vía
// directorio GEOSanJuan ratificado por la DH); sin fuente → lat/lng null,
// sin pines inventados.
// TANDA 1 ALTAS (mandato DH 15/12/2026): 136 barrios nuevos de Capital con
// identidad en DB (seed-subnodos-barrios-gsn-t1.sql) y punto GEOSanJuan
// publicado en catálogo con ficha citada (ADR-036). Veredictos DH: excluidos
// Conjunto Loft 7 (edificio) y Barrio 7 de Septiembre (homónimo de Chimbas);
// CGT (Villa Urquiza) y Villa J. F. de Mallea («necesita confirmación») fuera
// de esta tanda.
// TANDA 2 ALTAS (mandato DH 15/12/2026): 225 altas nuevas de barrios,
// asentamientos y loteos de Chimbas (128) + Pocito (97) desde GEOSanJuan
// (seed-subnodos-barrios-gsn-t2.sql), punto GEOSanJuan citado por ficha
// (ADR-036). Excluidos: Barrio 7 de Septiembre (homónimo definitivo), Barrio
// Constitución (única ficha = Loteo Municipal de Ullum, DEPT_MISMATCH), Barrio
// Municipal / Quinto Cuartel / Ruta 40 (ya existen como distritos sj_pocito_*),
// Barrio Parque Industrial (no residencial) y 2 Loteos «Casas de Campo»
// (privados, a arbitrar DH); ya existentes: Villa Nacusi, Villa Barboza y
// Teresa de Calcuta (asentamientos Tanda 1, con punto desde #1022).
// «Barrio Chimbas» publica el punto de la única ficha del directorio,
// «Barrio Chimbas II» (misma URL 3196; homónimo resuelto por veredicto DH
// 16/12/2026).
// TANDA 3 ALTAS (mandato DH 15/12/2026): 347 altas nuevas de barrios,
// asentamientos y loteos de Rawson (207) + Rivadavia (140) desde GEOSanJuan
// (seed-subnodos-barrios-gsn-t3.sql), punto GEOSanJuan citado por ficha
// (ADR-036). Excluidos: dossier §6 (Lote Hogar literales, ex-asentamientos,
// conjuntos ambiguos, rurales, privados, «necesita confirmación»), dedupe
// contra existentes (Aramburu, Huazihul, CGT Rawson, San Ricardo, Médano de
// Oro, Hualilán Sur II, El Cóndor/SUTIAGA, San Cayetano/San José/Loteo San
// José; Marquesado I-III unificados en «Barrio Marquesado» sin punto);
// 3 fichas resultaron homónimos de otro departamento
// (Villa Santa Rosa→Ullum, Malvinas Argentinas→Jáchal, San Expedito→Albardón):
// NULL honesto. Homónimos cross-depto con 2 altas: Barrio Turf y Barrio
// Jardín 2 de Agosto (key por nodo).
// TANDA 4 ALTAS (mandato DH 15/12/2026): 179 altas nuevas de barrios de
// Albardón (42) + Santa Lucía (115) + Angaco (11) + 9 de Julio (11) desde
// GEOSanJuan (seed-subnodos-barrios-gsn-t4.sql), cosecha 16/12/2026 de punta
// a punta (paginado limit=20 + ficha individual por título). Todas con punto
// GEOSanJuan citado por ficha (veredicto DH 16/12/2026). EXCLUIDOS por la DH
// (8): las 6 sin ficha en el directorio (Libertador I, Los Troncos, Santa
// Lucía Conjunto V, Villa San Martín, Campo La Legua, Villa 20 de Junio), la
// ficha sin coordenada (Eduardo Bustelo) y el homónimo externo Villa
// Aberastain (sus fichas Aberastain I/II son de Pocito). Homónimos
// cross-depto dentro de la tanda: Barrio AOMA (Albardón + Santa Lucía).
// TANDA 5 ALTAS (mandato DH 15/12/2026): 127 altas nuevas de barrios de
// Caucete (57) + Iglesia (13) + Jáchal (32) + Calingasta (25) desde
// GEOSanJuan (seed-subnodos-barrios-gsn-t5.sql), cosecha 16/12/2026 de punta
// a punta. Todas con punto GEOSanJuan citado por ficha (veredicto DH
// 16/12/2026). EXCLUIDOS por la DH (5): las 2 sin ficha en el directorio
// (Villa Mercedes, El Mercedario), la ficha sin coordenada (Angualasto II)
// y los 2 homónimos externos (Los Nogales II → Chimbas, San José I →
// Rawson). Homónimo cross-depto dentro de la tanda: Barrio San Martín
// (Caucete + Jáchal).
// TANDA 6 ALTAS (mandato DH 15/12/2026): 114 altas nuevas de barrios de
// 25 de Mayo (23) + Zonda (24) + Ullum (22) + San Martín (21) + Sarmiento
// (21) + Valle Fértil (3) desde GEOSanJuan (seed-subnodos-barrios-gsn-t6.sql),
// cosecha 16/12/2026 de punta a punta. Todas con punto GEOSanJuan citado por
// ficha (veredicto DH 16/12/2026). EXCLUIDOS por la DH (6): los 3 homónimos
// de Capital (25 de Mayo Conjuntos 5, I y IV: sus fichas están en el dpto
// Capital), la ficha compartida (La Chimbera III apunta a la ficha de La
// Chimbera I) y las 2 sin ficha en el directorio (Padre Federico Maggio,
// Tehul). Recupero verificado: San Isidro Labrador - Sector Sur (ficha 5531,
// San Martín).

const PER_NODE: Record<string, number> = {
  "albardon": 50,
  "angaco": 19,
  "calingasta": 60,
  "chimbas": 127,
  "jachal": 69,
  "nueve_de_julio": 19,
  "pocito": 109,
  "rawson": 220,
  "rivadavia": 151,
  "san_martin": 30,
  "santa_lucia": 119,
  "sarmiento": 40,
  "ullum": 33,
  "veinticinco_de_mayo": 38,
  "valle_fertil": 24,
  "zonda": 32
};

describe('nodosSubnodosCatalog — expansión 19 nodos', () => {
  it('19 nodos en el nav: los 3 originales primero + 16 nuevos alfabéticos', () => {
    expect(NODOS_NAV_ITEMS.length).toBe(19);
    expect(NODOS_NAV_ITEMS.slice(0, 3).map((n) => n.slug)).toEqual(['capital', 'caucete', 'iglesia']);
    const nuevos = NODOS_NAV_ITEMS.slice(3).map((n) => n.slug);
    expect([...nuevos].sort()).toEqual(Object.keys(PER_NODE).sort());
    expect(new Set(nuevos)).toEqual(new Set(Object.keys(PER_NODE)));
  });

  it('catálogo: 19 + 1362 entradas (1377 menos los 15 barrios repetidos; 7 existentes + lotes expansión + tanda 1 asentamientos + 136 altas barrios Capital + 225 altas Tanda 2 Chimbas/Pocito + 347 altas Tanda 3 Rawson/Rivadavia + 179 altas Tanda 4 Albardón/Santa Lucía/Angaco/9 de Julio + 127 altas Tanda 5 Caucete/Iglesia/Jáchal/Calingasta + 114 altas Tanda 6 25 de Mayo/Zonda/Ullum/San Martín/Sarmiento/Valle Fértil)', () => {
    expect(SUBNODOS_NAV_CATALOG.length).toBe(19 + 1362);
  });

  it('los 15 barrios repetidos no están en el catálogo y su clave abre el que queda', () => {
    expect(BARRIOS_REPETIDOS).toHaveLength(15);
    for (const r of BARRIOS_REPETIDOS) {
      expect(SUBNODOS_NAV_CATALOG.some((s) => s.id === r.id), r.id).toBe(false);
      const queda = findSubnodoById(r.id);
      expect(queda?.id, r.id).toBe(r.quedaEn);
      expect(queda?.nodoId, r.id).toBe(r.nodoId);
      // Mismo lugar: a menos de unos 100 metros.
      expect(Math.abs(queda!.lat! - r.lat!), r.id).toBeLessThan(0.001);
      expect(Math.abs(queda!.lng! - r.lng!), r.id).toBeLessThan(0.001);
    }
  });

  it('cada nodo nuevo tiene su count de subnodos en el catálogo', () => {
    for (const [slug, n] of Object.entries(PER_NODE)) {
      const nodo = getNodoNavItem('nodo-' + slug + '-san-juan');
      expect(nodo.slug, 'nodo ' + slug).toBe(slug);
      expect(getSubnodosByNode(nodo.id).length, 'subnodos de ' + slug).toBe(n);
    }
  });

  it('los 3 nodos previos conservan sus entradas (capital 4+8+136 barrios Tanda 1, caucete 8+9 tanda 1 + 57 altas Tanda 5, iglesia 7 + 13 altas Tanda 5)', () => {
    expect(getSubnodosByNode('nodo-capital-san-juan').length).toBe(147); // 4 existentes + 8 barrios + 136 altas Tanda 1 − San Martín repetido
    expect(getSubnodosByNode('nodo-caucete-este').length).toBe(74); // 17 previos + 57 altas Tanda 5
    expect(getSubnodosByNode('nodo-valle-de-iglesia').length).toBe(20); // 7 previos + 13 altas Tanda 5
  });

  it('invariante de coordenadas: con punto oficial o null honesto, sin duplicados (R15)', () => {
    const ids = new Set<string>();
    let conPunto = 0;
    for (const s of SUBNODOS_NAV_CATALOG) {
      expect(ids.has(s.id), 'id duplicado: ' + s.id).toBe(false);
      ids.add(s.id);
      // Los 4 capital-* históricos no se auto-referencian en matchIds.
      if (s.id.startsWith('sj_')) {
        expect(s.matchIds, s.id).toContain(s.id);
      }
      const tienePunto = s.lat !== null && s.lng !== null;
      if (tienePunto) {
        conPunto++;
        // Punto oficial publicado: sin resguardo y dentro de San Juan.
        expect(s.coordsProtected, s.id).toBe(false);
        expect(s.lat as number, s.id).toBeGreaterThan(-33.6);
        expect(s.lat as number, s.id).toBeLessThan(-28.3);
        expect(s.lng as number, s.id).toBeGreaterThan(-71.0);
        expect(s.lng as number, s.id).toBeLessThan(-66.5);
        expect(s.notaR15, s.id).not.toBe('');
      } else {
        // Sin punto verificado: null honesto bajo resguardo (R15).
        expect(s.lat, s.id).toBeNull();
        expect(s.lng, s.id).toBeNull();
        expect(s.coordsProtected, s.id).toBe(true);
      }
    }
    // 14 previos (Capital + Caucete base) + 209 sincronizadas (Tanda 1)
    // + Alto de Sierra Este (#1021) + 30 barrios GSN (#1022) + 136 altas
    // barrios Capital con punto GEOSanJuan (Tanda 1) + 1 por el fix de San
    // Martín (flag #1022 resuelto con ficha Capital/Concepción) + 225 altas
    // Tanda 2 Chimbas/Pocito con punto GEOSanJuan (Barrio Chimbas incluido:
    // punto de su única ficha «Barrio Chimbas II», veredicto DH 16/12)
    // + 334 altas Tanda 3 Rawson/Rivadavia con punto GEOSanJuan (333 fichas
    // con coordenada + el homónimo Barrio Jardín 2 de Agosto, presente en
    // ambos nodos; 13 NULL honestos: 6 sin ficha, 3 fichas sin coordenada, el
    // Marquesado unificado por la DH 16/12 y 3 fichas que resultaron homónimos de otro departamento).
    // + 179 altas Tanda 4 con punto GEOSanJuan (veredicto DH 16/12/2026:
    // excluidos los 8 NULL honestos de la cosecha). Ningún null nuevo.
    // + 127 altas Tanda 5 Caucete/Iglesia/Jáchal/Calingasta con punto
    // GEOSanJuan (veredicto DH 16/12/2026: excluidos los 5 NULL honestos de
    // la cosecha: 2 sin ficha, 1 ficha sin coordenada y 2 homónimos externos
    // de otro departamento). Ningún null nuevo.
    // + 114 altas Tanda 6 25 de Mayo/Zonda/Ullum/San Martín/Sarmiento/Valle
    // Fértil con punto GEOSanJuan (veredicto DH 16/12/2026: excluidos los 6
    // NULL honestos de la cosecha: 3 homónimos de Capital, 1 ficha compartida
    // y 2 sin ficha). Ningún null nuevo.
    // − 5 puntos que caían en otro departamento según los límites del IGN
    // (control del 23/12/2026, WP-1.6): pasan a null honesto.
    // − 15 barrios repetidos, todos con punto (nodosSubnodosRepetidos.ts).
    expect(conPunto).toBe(1350);
  });

  it('spot-check centroides sincronizados (Tanda 1, Georef)', () => {
    const guayamas = SUBNODOS_NAV_CATALOG.find(s => s.id === 'sj_caucete_p_guayamas');
    expect(guayamas).toBeDefined();
    expect(guayamas!.lat).toBeCloseTo(-31.719413, 5);
    expect(guayamas!.lng).toBeCloseTo(-68.133696, 5);
    expect(guayamas!.coordsProtected).toBe(false);
    expect(guayamas!.notaR15).toContain('Georef');
    expect(guayamas!.notaR15).toContain('70035A01');
    expect(guayamas!.notaR15).toContain('Alta Tanda 1');
    // ADR-036: Castro IV sin ficha exacta en GEOSanJuan (solo Castro I y
    // IV Sector Sur): null honesto, a arbitrar por la DH.
    const castro = SUBNODOS_NAV_CATALOG.find(s => s.id === 'sj_caucete_b_barrio_justo_p_castro_iv');
    expect(castro!.lat).toBeNull();
    expect(castro!.lng).toBeNull();
    expect(castro!.coordsProtected).toBe(true);
    // GEOSanJuan ratificado (DH 15/12): los barrios GSN publican el punto
    // medio del directorio, con fuente citada en la nota.
    const carril = SUBNODOS_NAV_CATALOG.find(s => s.id === 'sj_capital_b_villa_del_carril');
    expect(carril!.lat).toBeCloseTo(-31.546550, 5);
    expect(carril!.lng).toBeCloseTo(-68.540732, 5);
    expect(carril!.coordsProtected).toBe(false);
    expect(carril!.notaR15).toContain('GEOSanJuan');
    // Tanda 1 altas (DH 15/12): San Martín resuelto con ficha Capital/Concepción;
    // alta nueva 12 de Octubre con punto GEOSanJuan citado por ficha.
    const sanmartin = SUBNODOS_NAV_CATALOG.find(s => s.id === 'sj_capital_b_barrio_san_martin');
    expect(sanmartin!.lat).toBeCloseTo(-31.521271, 5);
    expect(sanmartin!.lng).toBeCloseTo(-68.529558, 5);
    expect(sanmartin!.coordsProtected).toBe(false);
    const doce = SUBNODOS_NAV_CATALOG.find(s => s.id === 'sj_capital_b_barrio_12_de_octubre');
    expect(doce!.lat).toBeCloseTo(-31.558464, 5);
    expect(doce!.lng).toBeCloseTo(-68.520665, 5);
    expect(doce!.coordsProtected).toBe(false);
    expect(doce!.notaR15).toContain('GEOSanJuan');
    // Tanda 2 altas (Chimbas + Pocito): punto GEOSanJuan citado por ficha.
    const chimbasII = SUBNODOS_NAV_CATALOG.find(s => s.id === 'sj_chimbas_b_barrio_chimbas_ii');
    expect(chimbasII!.lat).toBeCloseTo(-31.501240, 5);
    expect(chimbasII!.lng).toBeCloseTo(-68.523938, 5);
    expect(chimbasII!.coordsProtected).toBe(false);
    expect(chimbasII!.notaR15).toContain('GEOSanJuan');
    // Homónimo resuelto (veredicto DH 16/12): punto de la única ficha
    // «Barrio Chimbas II» (misma URL 3196).
    // Era el mismo punto dos veces: la clave vieja abre «Barrio Chimbas II».
    expect(findSubnodoById('sj_chimbas_b_barrio_chimbas')?.id).toBe('sj_chimbas_b_barrio_chimbas_ii');
    // Tanda 3 altas (Rawson + Rivadavia): punto GEOSanJuan citado por ficha.
    const rim22 = SUBNODOS_NAV_CATALOG.find(s => s.id === 'sj_rivadavia_b_asentamiento_rim_22');
    expect(rim22!.lat).toBeCloseTo(-31.514622, 5);
    expect(rim22!.lng).toBeCloseTo(-68.619898, 5);
    expect(rim22!.coordsProtected).toBe(false);
    expect(rim22!.notaR15).toContain('GEOSanJuan');
    // Homónimo externo (la única ficha es de otro departamento): null honesto.
    const santaRosa = SUBNODOS_NAV_CATALOG.find(s => s.id === 'sj_rivadavia_b_villa_santa_rosa');
    expect(santaRosa!.lat).toBeNull();
    expect(santaRosa!.coordsProtected).toBe(true);
    // Homónimo cross-depto con 2 altas: el punto de la ficha 750 cae en
    // Rivadavia (límites del IGN), así que en Rawson queda sin punto.
    const jardinRawson = SUBNODOS_NAV_CATALOG.find(s => s.id === 'sj_rawson_b_barrio_jardin_2_de_agosto');
    const jardinRiv = SUBNODOS_NAV_CATALOG.find(s => s.id === 'sj_rivadavia_b_barrio_jardin_2_de_agosto');
    expect(jardinRawson!.lat).toBeNull();
    expect(jardinRawson!.coordsProtected).toBe(true);
    expect(jardinRiv!.lat).toBeCloseTo(-31.524217, 5);
    // Tanda 4 altas (Albardón + Santa Lucía + Angaco + 9 de Julio): punto
    // GEOSanJuan citado por ficha; homónimo cross-depto interno (Barrio AOMA).
    const aoma = SUBNODOS_NAV_CATALOG.find(s => s.id === 'sj_albardon_b_barrio_aoma_asociacion_obrera_minera_argentina');
    expect(aoma!.lat).toBeCloseTo(-31.428761, 5);
    expect(aoma!.lng).toBeCloseTo(-68.498762, 5);
    expect(aoma!.coordsProtected).toBe(false);
    expect(aoma!.notaR15).toContain('GEOSanJuan');
    const aomaSL = SUBNODOS_NAV_CATALOG.find(s => s.id === 'sj_santa_lucia_b_barrio_aoma_asociacion_obrera_minera_argentina');
    expect(aomaSL!.lat).not.toBeNull();
    // Veredicto DH 16/12/2026: «Villa Aberastain» y los NULL honestos de la
    // cosecha quedan FUERA de la tanda (sin alta).
    // D2: Las Liebres mantiene parent null (zona travesia) pero SÍ publica punto.
    const liebres = SUBNODOS_NAV_CATALOG.find(s => s.id === 'sj_caucete_p_las_liebres');
    expect(liebres!.lat).not.toBeNull();
    expect(liebres!.coordsProtected).toBe(false);
    expect(liebres!.notaR15).toContain('veredicto D2');
    // Veredicto DH 15/12: Alto de Sierra Este publica punto de fuente
    // alternativa ratificada; el de Santa Lucía sigue null honesto.
    const altoEste = SUBNODOS_NAV_CATALOG.find(s => s.id === 'sj_nueve_de_julio_alto_de_sierra_este');
    expect(altoEste!.lat).toBeCloseTo(-31.5383, 4);
    expect(altoEste!.lng).toBeCloseTo(-68.4136, 4);
    expect(altoEste!.coordsProtected).toBe(false);
    const altoSL = SUBNODOS_NAV_CATALOG.find(s => s.id === 'sj_santa_lucia_alto_de_sierra');
    expect(altoSL!.lat).toBeNull();
    expect(altoSL!.lng).toBeNull();
    expect(altoSL!.coordsProtected).toBe(true);
  });

  it('veredictos DH reflejados en el catálogo: Tierra Adentro y Alto de Sierra Este en 9 de Julio', () => {
    const nj = getSubnodosByNode('nodo-nueve_de_julio-san-juan').map((s) => s.id);
    expect(nj).toContain('sj_nueve_de_julio_tierra_adentro');
    expect(nj).toContain('sj_nueve_de_julio_alto_de_sierra_este');
    const sl = getSubnodosByNode('nodo-santa_lucia-san-juan').map((s) => s.id);
    expect(sl).toContain('sj_santa_lucia_alto_de_sierra');
    expect(sl).not.toContain('sj_nueve_de_julio_alto_de_sierra_este');
    const rawson = getSubnodosByNode('nodo-rawson-san-juan');
    expect(rawson.find((s) => s.id === 'sj_rawson_medano_de_oro')?.nombreCorto).toBe('Médano de Oro');
  });

  it('conciliación catálogo-base #1044 (ronda 3 del veedor): las 9 entradas del piloto referencian la clave real de la base', () => {
    // Ronda 3 del veedor (claude/REVISION_OLA0_PR1041_1042_1043.md §5): 11
    // entradas del catálogo no apuntaban a ninguna clave de la base; tras el
    // #1049 (Concepción y Trinidad sembradas) quedaban 9, que este cambio
    // concilia agregando la clave real a matchIds. Los ids web históricos
    // (capital-*, vig-*) y las claves *_provisional se conservan.
    const esperados: Record<string, string> = {
      'capital-centro': 'sj_capital_centro',
      'capital-desamparados': 'sj_capital_desamparados',
      'vig-distrito-angualasto': 'sj_iglesia_angualasto',
      'vig-distrito-bella-vista': 'sj_iglesia_bella_vista',
      'vig-distrito-las-flores': 'sj_iglesia_las_flores',
      'vig-localidad-pismanta': 'sj_iglesia_p_pismanta',
      'vig-distrito-rodeo': 'sj_iglesia_rodeo',
      'vig-distrito-tudcum': 'sj_iglesia_tudcum',
      'vig-distrito-villa-iglesia': 'sj_iglesia_villa_iglesia',
    };
    for (const [idEntrada, claveBase] of Object.entries(esperados)) {
      const e = SUBNODOS_NAV_CATALOG.find((s) => s.id === idEntrada);
      expect(e, idEntrada).toBeDefined();
      expect(e!.matchIds, idEntrada).toContain(claveBase);
    }
  });
});

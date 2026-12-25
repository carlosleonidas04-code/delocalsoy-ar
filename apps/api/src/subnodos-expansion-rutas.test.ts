import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { CONTEOS_ESPERADOS } from './conteos-esperados.js';

// EXPANSIÓN 19 NODOS (mandato DH 14/12/2026): los 16 departamentos nuevos de
// San Juan activan su base territorial: lote 1 = 77 distritos, lote 2 = 129
// parajes, lote 3 = 32 barrios GSN (type='barrio' RATIFICADO; los 8 barrios
// de Capital cuentan en el nodo capital, no en PER_NODE). Honestidad R15/R5:
// Georef/BAHRA inaccesible durante el aterrizaje → TODAS las entidades
// nuevas con lat/lng NULL (los centroides van a un PR posterior).
// Veredictos DH clave: Tierra Adentro es distrito de 9 de Julio (asiento
// cruzado BAHRA 70007A05); Alto de Sierra Este es de 9 de Julio (INDEC
// 12.498 hab), APARTE de Santa Lucía. Requiere Postgres/PostGIS real; sin
// base → skip honesto (patrón subnodos-rutas).
// TANDA 2 ALTAS (mandato DH 15/12/2026): 225 altas nuevas de barrios/
// asentamientos/loteos de Chimbas (128) + Pocito (97) desde GEOSanJuan
// (seed-subnodos-barrios-gsn-t2.sql), lat/lng NULL en DB (ADR-036), punto
// publicado solo en el catálogo web con ficha citada.
// TANDA 3 ALTAS (mandato DH 15/12/2026): 347 altas nuevas de Rawson (207)
// + Rivadavia (140) desde GEOSanJuan (seed-subnodos-barrios-gsn-t3.sql),
// lat/lng NULL en DB (ADR-036), punto publicado solo en el catálogo web.
// 3 fichas resultaron homónimos de otro departamento (NULL honesto);
// Veredicto DH 16/12/2026: excluidos Hualilán Sur II, El Cóndor/SUTIAGA
// (ficha compartida), San Cayetano/San José/Loteo San José (Rawson);
// Marquesado I-III unificados en «Barrio Marquesado» (sin punto).
// homónimos cross-depto (Barrio Turf, Barrio Jardín 2 de Agosto) con 2
// altas por nodo.
// TANDA 4 ALTAS (mandato DH 15/12/2026): 179 altas nuevas de barrios de
// Albardón (42) + Santa Lucía (115) + Angaco (11) + 9 de Julio (11) desde
// GEOSanJuan (seed-subnodos-barrios-gsn-t4.sql), lat/lng NULL en DB
// (ADR-036), punto publicado solo en el catálogo web con ficha citada.
// Veredicto DH 16/12/2026: excluidos los 8 NULL honestos de la cosecha
// (6 sin ficha, Bustelo sin coordenada y el homónimo externo Villa
// Aberastain); las 179 altas restantes tienen ficha con coordenada.
// TANDA 5 ALTAS (mandato DH 15/12/2026): 127 altas nuevas de barrios de
// Caucete (57) + Iglesia (13) + Jáchal (32) + Calingasta (25) desde
// GEOSanJuan (seed-subnodos-barrios-gsn-t5.sql), lat/lng NULL en DB
// (ADR-036), punto publicado solo en el catálogo web con ficha citada.
// Veredicto DH 16/12/2026: excluidos los 5 NULL honestos de la cosecha
// (2 sin ficha: Villa Mercedes y El Mercedario; Angualasto II sin
// coordenada; y los 2 homónimos externos Los Nogales II → Chimbas y
// San José I → Rawson). Homónimo cross-depto dentro de la tanda: Barrio
// San Martín (Caucete + Jáchal).
// TANDA 6 ALTAS (mandato DH 15/12/2026): 114 altas nuevas de barrios de
// 25 de Mayo (23) + Zonda (24) + Ullum (22) + San Martín (21) + Sarmiento
// (21) + Valle Fértil (3) desde GEOSanJuan (seed-subnodos-barrios-gsn-t6.sql),
// lat/lng NULL en DB (ADR-036), punto publicado solo en el catálogo web con
// ficha citada. Veredicto DH 16/12/2026: excluidos los 6 NULL honestos de la
// cosecha (3 homónimos de Capital: 25 de Mayo Conjuntos 5/I/IV; la ficha
// compartida de La Chimbera III; y 2 sin ficha: Padre Federico Maggio y
// Tehul). Recupero verificado: San Isidro Labrador - Sector Sur (ficha 5531,
// San Martín). Los 6 nodos no tenían barrios previos.
// WP-1.6 (D-LR-2, DH 19/12/2026): los puntos de las tandas pasaron a la base
// (seed-subnodos-puntos-geosanjuan.sql), con la ficha en external_id. Donde
// arriba dice «lat/lng NULL en DB» se describe la carga original.

process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

const dbUp = await prisma
  .$queryRaw`SELECT 1`
  .then(() => true)
  .catch(() => false);

let server: any;
let base = '';

beforeAll(async () => {
  execSync('pnpm --filter @delocalsoy/db db:seed', { cwd: repoRoot, stdio: 'pipe' });
  server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
}, 60000);

afterAll(async () => {
  await new Promise((resolve, reject) => {
    server.close((err: any) => {
      if (err) reject(err);
      else resolve(null);
    });
    if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
  });
});

const PER_NODE: Record<string, number> = {
  "albardon": 50,
  "angaco": 19,
  "calingasta": 61,
  "chimbas": 129,
  "jachal": 69,
  "nueve_de_julio": 19,
  "pocito": 110,
  "rawson": 222,
  "rivadavia": 152,
  "san_martin": 31,
  "santa_lucia": 125,
  "sarmiento": 40,
  "ullum": 33,
  "veinticinco_de_mayo": 38,
  "valle_fertil": 24,
  "zonda": 32
};

describe.skipIf(!dbUp)('Expansión 19 nodos — subnodos de los 16 departamentos nuevos', () => {
  it('cada nodo nuevo expone su base territorial con el count ratificado', async () => {
    for (const [key, expected] of Object.entries(PER_NODE)) {
      const res = await fetch(base + '/api/nodos/' + key + '/subnodos');
      expect(res.status, 'nodo ' + key).toBe(200);
      const body: any = await res.json();
      expect(body.success, 'nodo ' + key).toBe(true);
      expect(body.count, 'nodo ' + key).toBe(expected);
    }
  });

  it('integridad de centroides (R15): lat/lng vienen SIEMPRE en pareja y con fuente declarada; sin punto verificado = NULL', async () => {
    let conPunto = 0;
    for (const key of Object.keys(PER_NODE)) {
      const res = await fetch(base + '/api/nodos/' + key + '/subnodos');
      const body: any = await res.json();
      for (const s of body.data) {
        expect(s.lat !== null, s.key).toBe(s.lng !== null);
        if (s.lat !== null) {
          conPunto++;
          expect(s.external_source, s.key + ' sin provenancia').not.toBeNull();
          expect(s.lat, s.key + ' fuera de San Juan (lat)').toBeGreaterThanOrEqual(-33.6);
          expect(s.lat, s.key + ' fuera de San Juan (lat)').toBeLessThanOrEqual(-28.5);
          expect(s.lng, s.key + ' fuera de San Juan (lng)').toBeGreaterThanOrEqual(-71);
          expect(s.lng, s.key + ' fuera de San Juan (lng)').toBeLessThanOrEqual(-66);
        }
      }
    }
    // 64 distritos o más del PR #1016 y los barrios de GEOSanJuan del WP-1.6
    expect(conPunto, 'faltan puntos en la base').toBeGreaterThanOrEqual(1000);
  });

  it('WP-1.6: 1.141 barrios con el punto y la ficha de GEOSanJuan; fuera del Gran San Juan la zona queda sin clasificar (D-LR-4)', async () => {
    const barrios = await prisma.subnodos.findMany({ where: { type: 'barrio' } });
    const conPunto = barrios.filter((b: any) => b.lat !== null);
    expect(conPunto.length).toBe(1142); // y uno con punto de BAHRA: Justo P. Castro IV
    for (const b of conPunto.filter((x: any) => x.external_source !== 'bahra')) {
      expect(b.external_source, b.key).toBe('geosanjuan');
      expect(b.external_id, b.key).toBeTruthy();
      expect(b.boundary_status, b.key).toBe('provisional');
    }
    const afuera = ['calingasta', 'caucete', 'iglesia', 'jachal', 'valle_fertil'];
    for (const b of barrios.filter((x: any) => afuera.includes(x.nodo_key))) expect(b.zone, b.key).not.toBe('gran_san_juan');
  });

  it('los centros que faltaban: 7 de BAHRA y 7 promedios declarados; los otros 25 siguen en NULL', async () => {
    const promedios = await prisma.subnodos.findMany({ where: { external_source: 'promedio_barrios' } });
    expect(promedios).toHaveLength(7);
    for (const d of promedios) {
      const barrios = await prisma.subnodos.findMany({ where: { parent_key: d.key, external_source: 'geosanjuan' } });
      for (const eje of ['lat', 'lng'] as const) {
        const media = barrios.reduce((t: number, b: any) => t + b[eje], 0) / barrios.length;
        expect(d[eje], d.key).toBeCloseTo(media, 5);
      }
    }
    expect(await prisma.subnodos.count({ where: { lat: null } })).toBe(25);
    for (const key of ['sj_iglesia_angualasto', 'sj_santa_lucia_alto_de_sierra', 'sj_nueve_de_julio_tierra_adentro']) {
      expect((await prisma.subnodos.findUnique({ where: { key } }))!.lat, key).toBeNull();
    }
  });

  it('veredicto DH: Tierra Adentro es distrito de 9 de Julio con asiento cruzado BAHRA 70007A05', async () => {
    const res = await fetch(base + '/api/nodos/nueve_de_julio/subnodos');
    const body: any = await res.json();
    const ta: any = body.data.find((s: any) => s.key === 'sj_nueve_de_julio_tierra_adentro');
    expect(ta, 'falta Tierra Adentro').toBeDefined();
    expect(ta.type).toBe('district');
    expect(ta.assignment_status).toBe('dh_directive');
    expect(ta.zone).toBe('gran_san_juan');
    expect(ta.external_id).toBe('70007A05');
    expect(ta.external_source).toBe('bahra');
    expect(ta.parent_key).toBeNull();
  });

  it('veredicto DH: Alto de Sierra Este es de 9 de Julio, APARTE de Santa Lucía (INDEC 12.498 hab)', async () => {
    const nj = await (await fetch(base + '/api/nodos/nueve_de_julio/subnodos')).json();
    expect(nj.data.some((s: any) => s.key === 'sj_nueve_de_julio_alto_de_sierra_este')).toBe(true);
    const sl = await (await fetch(base + '/api/nodos/santa_lucia/subnodos')).json();
    const slKeys = sl.data.map((s: any) => s.key);
    expect(slKeys).toContain('sj_santa_lucia_alto_de_sierra');
    expect(slKeys).not.toContain('sj_nueve_de_julio_alto_de_sierra_este');
  });

  it('lote 1: los distritos son hijos directos del nodo con dh_directive', async () => {
    const res = await fetch(base + '/api/nodos/jachal/subnodos?type=district');
    const body: any = await res.json();
    expect(body.count).toBe(11);
    for (const d of body.data) {
      expect(d.parent_key).toBeNull();
      expect(d.assignment_status).toBe('dh_directive');
      expect(d.boundary_status).toBe('provisional');
    }
    const keys: string[] = body.data.map((s: any) => s.key);
    expect(keys).toContain('sj_jachal_san_jose_de_jachal');
    expect(keys).toContain('sj_jachal_huaco');
  });

  it('lote 2: parajes con parent cuelgan de su distrito por cercanía (provisional); sin parent, hijos directos unverified', async () => {
    const res = await fetch(base + '/api/nodos/calingasta/subnodos');
    const body: any = await res.json();
    expect(body.count).toBe(61); // 36 lote 1+2 (parajes + distritos) + 25 barrios GSN Tanda 5
    const parr = body.data.filter((s: any) => s.type === 'paraje');
    expect(parr.length).toBe(33);
    const cercania = parr.filter((s: any) => s.assignment_status === 'nearest_district_provisional');
    expect(cercania.length).toBe(23);
    const sorocayense: any = parr.find((s: any) => s.key === 'sj_calingasta_p_sorocayense');
    expect(sorocayense.parent_key).toBe('sj_calingasta_barreal');
    const pachon: any = parr.find((s: any) => s.key === 'sj_calingasta_p_mina_el_pachon');
    expect(pachon.parent_key).toBeNull();
    expect(pachon.zone).toBe('alta_cordillera');
  });

  it('lote 3 + altas Tanda 1 a Tanda 6: barrios GSN con type=barrio (Capital 144 = 8 AMSJ + 136 altas, Rivadavia 146 = 6 + 140 altas T3, Rawson 216 = 9 + 207 altas T3, Pocito 100 = 3 + 97 altas Tanda 2, Santa Lucía 121 = 6 + 115 altas T4, Albardón 42 + Angaco 11 + 9 de Julio 11 altas T4, Caucete 58 = 1 + 57 altas T5, Iglesia 13 + Jáchal 32 + Calingasta 25 altas T5, 25 de Mayo 23 + Zonda 24 + Ullum 22 + San Martín 21 + Sarmiento 21 + Valle Fértil 3 altas T6)', async () => {
    const esperado: Record<string, number> = { capital: 144, rivadavia: 146, rawson: 216, pocito: 100, santa_lucia: 121, albardon: 42, angaco: 11, nueve_de_julio: 11, caucete: 58, iglesia: 13, jachal: 32, calingasta: 25, veinticinco_de_mayo: 23, zonda: 24, ullum: 22, san_martin: 21, sarmiento: 21, valle_fertil: 3 };
    for (const [nodo, n] of Object.entries(esperado)) {
      const res = await fetch(base + '/api/nodos/' + nodo + '/subnodos?type=barrio');
      expect(res.status, 'nodo ' + nodo).toBe(200);
      const body: any = await res.json();
      expect(body.count, 'barrios de ' + nodo).toBe(n);
      for (const b of body.data) {
        expect(b.key.startsWith('sj_' + nodo + '_b_'), b.key).toBe(true);
      }
    }
    const rawson = await (await fetch(base + '/api/nodos/rawson/subnodos?type=barrio')).json();
    const hualilan: any = rawson.data.find((s: any) => s.key === 'sj_rawson_b_hualilan');
    expect(hualilan).toBeDefined(); // homónimo con paraje Hualilán de Ullum: keys por nodo evitan colisión
    const pocito = await (await fetch(base + '/api/nodos/pocito/subnodos?type=barrio')).json();
    const nacusi: any = pocito.data.find((s: any) => s.key === 'sj_pocito_b_villa_nacusi');
    expect(nacusi.parent_key).toBe('sj_pocito_villa_barboza_villa_nacusi');
  });

  it('nodos activados en la tabla nodos con población CPV2022', async () => {
    const rawson: any = await prisma.nodos.findUnique({ where: { key: 'rawson' } });
    expect(rawson).toBeDefined();
    expect(rawson.poblacion).toBe(136617);
    const zonda: any = await prisma.nodos.findUnique({ where: { key: 'zonda' } });
    expect(zonda.poblacion).toBe(6683);
  });

  it('sellos subnodo.creado: 1298 entidades en los 16 nodos nuevos + capitalB (238 expansión + 2 tanda 1 + 136 altas barrios Capital + 225 altas Tanda 2 + 347 altas Tanda 3 + 179 altas Tanda 4 Albardón/Santa Lucía/Angaco/9 de Julio + 57 altas Tanda 5 Jáchal/Calingasta + 114 altas Tanda 6 25 de Mayo/Zonda/Ullum/San Martín/Sarmiento/Valle Fértil; los sellos nuevos de Caucete (57) e Iglesia (13) cuentan en su propio test), idempotentes', async () => {
    const nodos = Object.keys(PER_NODE);
    let total = 0;
    for (const n of nodos) {
      const sellos: any[] = await prisma.events_raw.findMany({
        where: { type: 'subnodo.creado', hash: { startsWith: 'seed-subnodo-sj_' + n + '_' } },
      });
      total += sellos.length;
      for (const s of sellos) expect(['seed-expansion-19', 'seed-asentamientos-t1', 'seed-barrios-gsn-t1', 'seed-barrios-gsn-t2', 'seed-barrios-gsn-t3', 'seed-barrios-gsn-t4', 'seed-barrios-gsn-t5', 'seed-barrios-gsn-t6']).toContain(s.payload.source);
    }
    const capitalB: any[] = await prisma.events_raw.findMany({
      where: { type: 'subnodo.creado', hash: { startsWith: 'seed-subnodo-sj_capital_b_' } },
    });
    total += capitalB.length;
    expect(total).toBe(1298);
    expect(capitalB.length).toBe(CONTEOS_ESPERADOS.capital.barrios); // fuente única: conteos-esperados.ts
  });

  it('404 honesto para nodo inexistente; 400 para filtros inválidos', async () => {
    const missing = await fetch(base + '/api/nodos/no-existe/subnodos');
    expect(missing.status).toBe(404);
    const badType = await fetch(base + '/api/nodos/albardon/subnodos?type=pueblo');
    expect(badType.status).toBe(400);
  });

  it('los 3 nodos previos NO cambian de prefijo: iglesia y caucete con sus totales de la fuente única (crecen solo por su propia tanda)', async () => {
    const iglesia = await (await fetch(base + '/api/nodos/iglesia/subnodos')).json();
    expect(iglesia.count).toBe(CONTEOS_ESPERADOS.iglesia.total); // fuente única: conteos-esperados.ts
    const caucete = await (await fetch(base + '/api/nodos/caucete/subnodos')).json();
    expect(caucete.count).toBe(CONTEOS_ESPERADOS.caucete.total); // fuente única: conteos-esperados.ts
  });
});

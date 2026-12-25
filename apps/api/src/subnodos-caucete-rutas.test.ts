import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { CONTEOS_ESPERADOS } from './conteos-esperados.js';

// NODO-CAU R6 (activación territorial, #145, épica #137): subnodos del
// nodo Caucete — estructura v0.1 ratificada por la DH (2026-10-20): 10
// entidades Georef/INDEC del departamento como referencia estadística —
// 1 district (localidad censal Caucete, área operativa inicial) + 9
// locality (Bermejo, El Rincón, Las Talas - Los Médanos, Pie de Palo,
// Vallecito, Villa Independencia, Marayes, y las entidades Las Talas y
// Los Médanos como hijas de la localidad censal compuesta). A diferencia
// del Capital (puntos BAHRA a verificar → lat/lng null, R15), acá los
// centroides son oficiales y públicos (Georef, apis.datos.gob.ar,
// consultado 2026-10-20) → se publican (ADR-036: punto de dominio, no
// sensible). Todo nace provisional hasta ratificación municipal de
// límites (R15/ADR-035). El test ejecuta el seed REAL (db:seed, que corre
// seed.sql + seed-subnodos.sql + seed-subnodos-caucete.sql + los seeds
// VIG), no una copia de la lógica. Requiere Postgres/PostGIS real (job
// test de CI); sin base → skip honesto (patrón subnodos-rutas).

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

describe.skipIf(!dbUp)('Subnodos del Nodo Caucete — NC-R6 activación territorial (#145, épica #137)', () => {
  it('GET /api/nodos/caucete/subnodos — estructura ratificada: 76 entidades (10 Georef v0.1 + 9 altas Tanda 1 + 57 altas Tanda 5 barrios GSN)', async () => {
    const res = await fetch(base + '/api/nodos/caucete/subnodos');
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.success).toBe(true);
    expect(body.count).toBe(76);
    const keys: string[] = body.data.map((s: any) => s.key);
    for (const k of [
      'sj_caucete_ciudad',
      'sj_caucete_bermejo',
      'sj_caucete_el_rincon',
      'sj_caucete_las_talas_los_medanos',
      'sj_caucete_pie_de_palo',
      'sj_caucete_vallecito',
      'sj_caucete_villa_independencia',
      'sj_caucete_marayes',
      'sj_caucete_las_talas',
      'sj_caucete_los_medanos',
      'sj_caucete_p_pozo_de_los_algarrobos',
      'sj_caucete_p_la_puntilla',
      'sj_caucete_p_divisoria',
      'sj_caucete_p_guayamas',
      'sj_caucete_p_laguna_seca',
      'sj_caucete_p_nikizanga',
      'sj_caucete_p_las_chacras',
      'sj_caucete_p_las_liebres',
      'sj_caucete_b_barrio_justo_p_castro_iv',
    ]) {
      expect(keys, 'falta la entidad ' + k).toContain(k);
    }
  });

  it('la ciudad Caucete es el district operativo: centroide Georef oficial, provisional (R15)', async () => {
    const res = await fetch(base + '/api/nodos/caucete/subnodos?type=district');
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.count).toBe(1);
    const ciudad = body.data[0];
    expect(ciudad.key).toBe('sj_caucete_ciudad');
    expect(ciudad.label).toBe('Caucete');
    expect(ciudad.nodo_key).toBe('caucete');
    expect(ciudad.parent_key).toBeNull(); // hijo directo del nodo
    expect(ciudad.boundary_status).toBe('provisional'); // hasta ratificación municipal (ADR-035)
    expect(ciudad.assignment_status).toBe('dh_directive'); // estructura v0.1 ratificada por la DH
    expect(ciudad.zone).toBe('valle_de_tulum');
    expect(ciudad.external_id).toBe('70035020'); // localidad censal Caucete (Georef)
    expect(ciudad.external_source).toBe('georef');
    // centroide oficial Georef/INDEC de la localidad censal (-31.6515, -68.2820)
    expect(ciudad.lat).toBeCloseTo(-31.6515, 3);
    expect(ciudad.lng).toBeCloseTo(-68.2820, 3);
  });

  it('las 9 localidades del departamento: referencia estadística Georef, zona valle_de_tulum', async () => {
    const res = await fetch(base + '/api/nodos/caucete/subnodos?type=locality');
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.count).toBe(9);
    for (const l of body.data) {
      expect(l.nodo_key).toBe('caucete');
      expect(l.type).toBe('locality');
      expect(l.zone).toBe('valle_de_tulum');
      expect(l.external_source).toBe('georef');
      expect(typeof l.lat).toBe('number'); // centroide oficial publicado (ADR-036)
      expect(typeof l.lng).toBe('number');
      expect(l.boundary_status).toBe('provisional');
      expect(l.assignment_status).toBe('dh_directive');
    }
    // spot-check de extremos del departamento: Bermejo (este) y Marayes (sur)
    const bermejo = body.data.find((s: any) => s.key === 'sj_caucete_bermejo');
    expect(bermejo.external_id).toBe('70035010');
    const marayes = body.data.find((s: any) => s.key === 'sj_caucete_marayes');
    expect(marayes.external_id).toBe('70035050');
  });

  it('jerarquía Georef: Las Talas y Los Médanos son entidades de la localidad censal compuesta', async () => {
    const res = await fetch(base + '/api/nodos/caucete/subnodos?parent=sj_caucete_las_talas_los_medanos');
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.count).toBe(8); // Las Talas + Los Médanos (locality) + La Puntilla (paraje) + 5 barrios GSN agrupados por cercanía a la localidad censal compuesta (carga de distritos, tabla DH)
    for (const h of body.data) {
      expect(h.parent_key).toBe('sj_caucete_las_talas_los_medanos');
      expect(['locality', 'paraje', 'barrio']).toContain(h.type);
    }
    const puntilla = body.data.find((s: any) => s.key === 'sj_caucete_p_la_puntilla');
    expect(puntilla, 'falta La Puntilla (altas Tanda 1)').toBeDefined();
    expect(puntilla.type).toBe('paraje');
    expect(puntilla.external_id).toBe('70035A02');
    const talas = body.data.find((s: any) => s.key === 'sj_caucete_las_talas');
    expect(talas.external_id).toBe('7003504001');
    const medanos = body.data.find((s: any) => s.key === 'sj_caucete_los_medanos');
    expect(medanos.external_id).toBe('7003504002');
  });

  it('filtros honestos: 11 hijos directos (parent=none), parajes → 8, nodo inexistente → 404, type=pueblo → 400', async () => {
    const directos = await fetch(base + '/api/nodos/caucete/subnodos?parent=none');
    expect(directos.status).toBe(200);
    const bodyDirectos: any = await directos.json();
    expect(bodyDirectos.count).toBe(11); // 9 previos (ciudad + 7 localidades + Las Liebres) + 2 barrios fuera de la lista (Barrio Felipe Cobas y Barrio San Martín, sin dato en la tabla); los 55 barrios de la tabla cuelgan de su distrito o localidad (carga de distritos, PR de carga)
    for (const s of bodyDirectos.data) {
      expect(s.parent_key).toBeNull(); // hijos directos del nodo
    }

    const parajes = await fetch(base + '/api/nodos/caucete/subnodos?type=paraje');
    expect(parajes.status).toBe(200);
    const bodyParajes: any = await parajes.json();
    expect(bodyParajes.count).toBe(8); // Tanda 1: 8 parajes del tramo travesía/sierras (veredicto D1)

    const missing = await fetch(base + '/api/nodos/no-existe/subnodos');
    expect(missing.status).toBe(404);

    const badType = await fetch(base + '/api/nodos/caucete/subnodos?type=pueblo');
    expect(badType.status).toBe(400);
  });

  it('las estructuras de Iglesia y Capital quedan intactas (conteos desde la fuente única, ESPECIFICACION_SLICE_UNA_SOLA_FUENTE.md §5)', async () => {
    const iglesia = await fetch(base + '/api/nodos/iglesia/subnodos');
    const bodyIglesia: any = await iglesia.json();
    expect(bodyIglesia.count).toBe(CONTEOS_ESPERADOS.iglesia.total); // fuente única: conteos-esperados.ts
    const capital = await fetch(base + '/api/nodos/capital/subnodos');
    const bodyCapital: any = await capital.json();
    expect(bodyCapital.count).toBe(CONTEOS_ESPERADOS.capital.total); // pin cruzado desde la fuente única (aquí falló el #1049: lección #1014)
  });

  it('Tanda 1 (veredictos D1-D3): parajes con id/centroide oficiales georef; Las Liebres hijo directo travesía; barrio Castro IV tipo barrio', async () => {
    const res = await fetch(base + '/api/nodos/caucete/subnodos');
    const body: any = await res.json();
    const guayamas: any = body.data.find((s: any) => s.key === 'sj_caucete_p_guayamas');
    expect(guayamas.type).toBe('paraje');
    expect(guayamas.external_id).toBe('70035A01');
    expect(guayamas.external_source).toBe('georef');
    expect(guayamas.parent_key).toBe('sj_caucete_pie_de_palo');
    expect(guayamas.assignment_status).toBe('nearest_district_provisional');
    expect(guayamas.lat).toBeCloseTo(-31.719413, 5);
    expect(guayamas.lng).toBeCloseTo(-68.133696, 5);
    const liebres: any = body.data.find((s: any) => s.key === 'sj_caucete_p_las_liebres');
    expect(liebres.parent_key).toBeNull(); // veredicto D2: >55 km → hijo directo
    expect(liebres.zone).toBe('travesia');
    expect(liebres.assignment_status).toBe('unverified');
    const castro: any = body.data.find((s: any) => s.key === 'sj_caucete_b_barrio_justo_p_castro_iv');
    expect(castro.type).toBe('barrio'); // veredicto D3: hiperlocalidad recursiva
    expect(castro.parent_key).toBe('sj_caucete_ciudad');
    expect(castro).toMatchObject({ external_source: 'bahra', lat: -31.627937, lng: -68.30207 });
    const sellosT1: any[] = await prisma.events_raw.findMany({
      where: { type: 'subnodo.creado', hash: { startsWith: 'seed-subnodo-sj_caucete_' } },
    });
    const nuevasT1: any[] = sellosT1.filter((e: any) => e.payload.source === 'seed-asentamientos-t1');
    expect(nuevasT1.length).toBe(9);
  });

  it('db:seed re-ejecutado no duplica subnodos ni sellos (idempotencia total)', async () => {
    const antes = await Promise.all([
      prisma.subnodos.count(),
      prisma.events_raw.count({ where: { type: 'subnodo.creado' } }),
    ]);
    execSync('pnpm --filter @delocalsoy/db db:seed', { cwd: repoRoot, stdio: 'pipe' });
    const despues = await Promise.all([
      prisma.subnodos.count(),
      prisma.events_raw.count({ where: { type: 'subnodo.creado' } }),
    ]);
    expect(despues).toEqual(antes);
  }, 60000);

  it('sellos subnodo.creado de Caucete: 76 (10 v0.1 seed-nc-r6 + 9 Tanda 1 seed-asentamientos-t1 + 57 Tanda 5 seed-barrios-gsn-t5), hash idempotente, sin PII', async () => {
    const sellos: any[] = await prisma.events_raw.findMany({
      where: { type: 'subnodo.creado', hash: { startsWith: 'seed-subnodo-sj_caucete_' } },
    });
    expect(sellos.length).toBe(76);
    const ciudad: any = sellos.find((e: any) => e.hash === 'seed-subnodo-sj_caucete_ciudad');
    expect(ciudad, 'falta el sello de la ciudad Caucete').toBeDefined();
    expect(ciudad.payload.nodo_key).toBe('caucete');
    expect(ciudad.payload.key).toBe('sj_caucete_ciudad');
    expect(ciudad.payload.type).toBe('district');
    expect(ciudad.payload.parent_key).toBeNull();
    expect(ciudad.payload.source).toBe('seed-nc-r6');
    // el sello no lleva PII: solo claves territoriales y procedencia
    const payloadKeys = Object.keys(ciudad.payload).sort();
    expect(payloadKeys).toEqual(['key', 'nodo_key', 'parent_key', 'source', 'type']);
    // las entidades hijas llevan el parent_key de la LC compuesta
    const talas: any = sellos.find((e: any) => e.hash === 'seed-subnodo-sj_caucete_las_talas');
    expect(talas, 'falta el sello de Las Talas').toBeDefined();
    expect(talas.payload.parent_key).toBe('sj_caucete_las_talas_los_medanos');
    expect(talas.payload.source).toBe('seed-nc-r6');
  });
});

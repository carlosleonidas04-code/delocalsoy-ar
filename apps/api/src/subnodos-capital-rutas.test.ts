import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { CONTEOS_ESPERADOS } from './conteos-esperados.js';

// NODO-CAPITAL NCAP-R2 (activación territorial, #154, épica #152): subnodos
// del nodo Capital — estructura v0.1 ratificada por la DH («RATIFICADO» en
// #154, 2026-10-13): los 2 distritos documentados en el PEC 2025 (Centro y
// Desamparados) como hijos directos del nodo; datos de la Ola 0 (#1044,
// decisión DH 19-dic-2026; sin cambio de contrato, ronda 3 del veedor):
// las 2 áreas funcionales del lote 4 NCAP-R2 con anclaje
// territorial propio (Concepción y Trinidad, contrato nodoCapital.ts,
// ratificado 2026-10-17) se siembran como distritos provisionales más
// (seed-subnodos-capital-lote4.sql). centro_historico y
// eje_universitario siguen SOLO en contratos (siembra futura a decisión
// DH). Regla de modelado central
// (#154): distrito oficial ≠ área funcional ≠ relación por corredor — las
// áreas analíticas (microcentro/macrocentro/centro cívico) y las
// centralidades (Plaza de Desamparados, Facultad de Ingeniería UNSJ,
// Parque de Mayo) NO se siembran como subnodos. Todo nace provisional
// hasta contraste UNIDE/Catastro (ADR-035); los puntos BAHRA/Georef están
// A VERIFICAR → lat/lng null honesto (R15). El test ejecuta el seed REAL
// (db:seed, que corre seed.sql + seed-subnodos.sql + seed-subnodos-capital.sql
// + los seeds VIG), no una copia de la lógica. Requiere Postgres/PostGIS
// real (job test de CI); sin base → skip honesto (patrón subnodos-rutas).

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

describe.skipIf(!dbUp)('Subnodos del Nodo Capital — NCAP-R2 activación territorial (#154, épica #152)', () => {
  it('GET /api/nodos/capital/subnodos — estructura ampliada: 4 distritos + 8 barrios del AMSJ + 136 altas Tanda 1 (total desde CONTEOS_ESPERADOS)', async () => {
    const res = await fetch(base + '/api/nodos/capital/subnodos');
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.success).toBe(true);
    expect(body.count).toBe(CONTEOS_ESPERADOS.capital.total); // fuente única: conteos-esperados.ts (ESPECIFICACION_SLICE_UNA_SOLA_FUENTE.md §5)
    const keys: string[] = body.data.map((s: any) => s.key);
    expect(keys).toContain('sj_capital_centro');
    expect(keys).toContain('sj_capital_desamparados');
    expect(keys).toContain('sj_capital_concepcion'); // lote 4, decisión DH 19-dic-2026
    expect(keys).toContain('sj_capital_trinidad'); // lote 4, decisión DH 19-dic-2026
  });

  it('los 4 distritos (2 PEC 2025 + 2 lote 4) son hijos directos del nodo, provisionales y con su centro y la fuente declarada', async () => {
    const res = await fetch(base + '/api/nodos/capital/subnodos?type=district');
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.count).toBe(CONTEOS_ESPERADOS.capital.distritos); // Centro/Desamparados (PEC 2025) + Concepción/Trinidad (lote 4, decisión DH)
    for (const d of body.data) {
      expect(d.nodo_key).toBe('capital');
      expect(d.type).toBe('district');
      expect(d.parent_key).toBeNull();
      expect(d.boundary_status).toBe('provisional'); // hasta contraste UNIDE/Catastro (ADR-035)
      expect(d.assignment_status).toBe('dh_directive'); // estructura v0.1 ratificada por la DH
      expect(d.zone).toBe('gran_san_juan');
      // seed-subnodos-centros.sql: Centro lleva el punto de la ciudad; los otros, el promedio de sus barrios
      const esCentro = d.key === 'sj_capital_centro';
      expect(d.external_source, d.key).toBe(esCentro ? 'bahra' : 'promedio_barrios');
      expect(d.external_id, d.key).toBe(esCentro ? '70028010' : null);
      expect(d.lat).toBeCloseTo(-31.53, 1);
      expect(d.lng).toBeCloseTo(-68.53, 1);
    }
    const centro = body.data.find((s: any) => s.key === 'sj_capital_centro');
    expect(centro.label).toBe('Centro');
    const desamparados = body.data.find((s: any) => s.key === 'sj_capital_desamparados');
    expect(desamparados.label).toBe('Desamparados');
    // Ola 0 (#1044): nombre público «Concepción»/«Trinidad» (ronda 3 del
    // veedor: igual que «Centro»/«Desamparados» y que el catálogo web); el
    // nombre del área funcional vive SOLO en el contrato
    // (SUBNODOS_CAPITAL_REGISTRO, nodoCapital.ts).
    const concepcion = body.data.find((s: any) => s.key === 'sj_capital_concepcion');
    expect(concepcion, 'falta el distrito Concepción (lote 4, decisión DH 19-dic-2026)').toBeDefined();
    expect(concepcion.label).toBe('Concepción');
    const trinidad = body.data.find((s: any) => s.key === 'sj_capital_trinidad');
    expect(trinidad, 'falta el distrito Trinidad (lote 4, decisión DH 19-dic-2026)').toBeDefined();
    expect(trinidad.label).toBe('Trinidad');
  });

  it('regla de modelado #154: áreas funcionales y centralidades NO son subnodos', async () => {
    const res = await fetch(base + '/api/nodos/capital/subnodos');
    const body: any = await res.json();
    expect(body.count).toBe(148); // 2 distritos PEC 2025 + 2 áreas funcionales del lote 4 sembradas por decisión DH 19-dic-2026 (#1044) + 8 barrios del AMSJ + 136 altas Tanda 1; las áreas ANALÍTICAS y centralidades siguen fuera (regla #154)
    const keys: string[] = body.data.map((s: any) => s.key);
    // microcentro/macrocentro/centro_cívico son áreas ANALÍTICAS del distrito
    // Centro (PEC 2025); las centralidades participan por relaciones
    // near/connects (NCAP-R4) SIN asignación distrital.
    for (const noSubnodo of [
      'microcentro',
      'macrocentro',
      'centro_civico',
      'sj_capital_plaza_desamparados',
      'sj_capital_facultad_ingenieria_unsj',
      'sj_capital_parque_de_mayo',
    ]) {
      expect(keys, 'un área funcional/centralidad NO debe sembrarse como subnodo: ' + noSubnodo).not.toContain(noSubnodo);
    }
  });

  it('filtros honestos: parajes → 0, hijos directos (parent=none) → 7, nodo inexistente → 404', async () => {
    const parajes = await fetch(base + '/api/nodos/capital/subnodos?type=paraje');
    expect(parajes.status).toBe(200);
    const bodyParajes: any = await parajes.json();
    expect(bodyParajes.count).toBe(0); // el nodo urbano no tiene parajes: 0 honesto

    const directos = await fetch(base + '/api/nodos/capital/subnodos?parent=none');
    const bodyDirectos: any = await directos.json();
    expect(bodyDirectos.count).toBe(7); // carga de distritos (tabla DH, PR de carga): los 141 barrios de la lista cuelgan de su distrito provisional; quedan los 4 distritos + 3 barrios fuera de la lista (Barrio San Martín, repetido; Barrio Del Bono y Villa Mallea, sin dato en la tabla)

    const missing = await fetch(base + '/api/nodos/no-existe/subnodos');
    expect(missing.status).toBe(404);
  });

  it('la estructura del Valle de Iglesia: 65 entidades (52 VIG-001 + 13 barrios GSN Tanda 5)', async () => {
    const res = await fetch(base + '/api/nodos/iglesia/subnodos');
    const body: any = await res.json();
    expect(body.count).toBe(65); // 52 semilla VIG-001 intocada + 13 barrios GSN Tanda 5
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

  it('sellos subnodo.creado de Capital: hash idempotente, sin PII (total desde CONTEOS_ESPERADOS)', async () => {
    const sellos: any[] = await prisma.events_raw.findMany({
      where: { type: 'subnodo.creado', hash: { startsWith: 'seed-subnodo-sj_capital_' } },
    });
    expect(sellos.length).toBe(CONTEOS_ESPERADOS.capital.sellos); // un sello por subnodo sembrado (fuente única: conteos-esperados.ts)
    const centro: any = sellos.find((e: any) => e.hash === 'seed-subnodo-sj_capital_centro');
    expect(centro, 'falta el sello del distrito Centro').toBeDefined();
    expect(centro.payload.nodo_key).toBe('capital');
    expect(centro.payload.key).toBe('sj_capital_centro');
    expect(centro.payload.type).toBe('district');
    expect(centro.payload.source).toBe('seed-ncap-r2');
    // el sello no lleva PII: solo claves territoriales y procedencia
    const payloadKeys = Object.keys(centro.payload).sort();
    expect(payloadKeys).toEqual(['key', 'nodo_key', 'parent_key', 'source', 'type']);
    const desamparados: any = sellos.find((e: any) => e.hash === 'seed-subnodo-sj_capital_desamparados');
    expect(desamparados, 'falta el sello del distrito Desamparados').toBeDefined();
    expect(desamparados.payload.parent_key).toBeNull();
    // Datos de la Ola 0 (#1044): sellos del lote 4 con source propio para trazabilidad
    // de la decisión DH (mismas 5 claves de payload, sin PII).
    const concepcionSello: any = sellos.find((e: any) => e.hash === 'seed-subnodo-sj_capital_concepcion');
    expect(concepcionSello, 'falta el sello de Concepción (lote 4, decisión DH 19-dic-2026)').toBeDefined();
    expect(concepcionSello.payload.source).toBe('seed-capital-lote4-dh');
    const trinidadSello: any = sellos.find((e: any) => e.hash === 'seed-subnodo-sj_capital_trinidad');
    expect(trinidadSello, 'falta el sello de Trinidad (lote 4, decisión DH 19-dic-2026)').toBeDefined();
    expect(trinidadSello.payload.source).toBe('seed-capital-lote4-dh');
  });

  it('altas Tanda 1 (barrios): el punto de GEOSanJuan está en la base con su ficha (WP-1.6, D-LR-2); sin ficha, NULL honesto', async () => {
    const res = await fetch(base + '/api/nodos/capital/subnodos?type=barrio');
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.count).toBe(CONTEOS_ESPERADOS.capital.barrios); // 8 barrios AMSJ + 136 altas Tanda 1 (fuente única)
    for (const b of body.data) {
      expect(b.key.startsWith('sj_capital_b_'), b.key).toBe(true);
      expect(b.type, b.key).toBe('barrio');
      const conPunto = b.lat !== null;
      expect(b.lng !== null, b.key).toBe(conPunto);
      expect(b.external_source, b.key).toBe(conPunto ? 'geosanjuan' : null);
      expect(b.external_id !== null, b.key + ' cita su ficha').toBe(conPunto);
    }
    const doce: any = body.data.find((s: any) => s.key === 'sj_capital_b_barrio_12_de_octubre');
    expect(doce, 'falta alta Tanda 1: 12 de Octubre').toBeDefined();
    expect(doce.label).toBe('Barrio 12 de Octubre');
    expect(doce.boundary_status).toBe('provisional'); // punto medio del directorio, no un límite
    expect(doce.lat).toBeCloseTo(-31.558464, 5);
    expect(doce.lng).toBeCloseTo(-68.520665, 5);
    expect(doce.external_id).toBe('Barrio 12 de Octubre');
    // carga de distritos (tabla DH 22-dic-2026): agrupado por cercanía a
    // Trinidad, provisional hasta confirmación (regla 7 de la carga)
    expect(doce.parent_key).toBe('sj_capital_trinidad');
    expect(doce.assignment_status).toBe('nearest_district_provisional');
  });
});

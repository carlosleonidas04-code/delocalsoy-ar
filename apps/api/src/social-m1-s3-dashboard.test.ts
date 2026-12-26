import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M1-S3 (#485, épica #459): dashboard
// stats/resumen extendido (ADR-048/049), extremo a extremo:
// - estructura honesta (R15): por_subnodo / insuficiente_datos /
//   corredores_vinculados presentes; sin datos, vacíos y 0 real
// - k-anonimato ≥5 (ADR-069): subnodo con 4 oportunidades → NO se expone
//   (consolidado en insuficiente_datos); con 6 → fila pública con conteo
// - corredores cor_* RATIFICADOS ('validated') vinculados por su grafo de
//   segmentos al subnodo con gate; 'candidate' jamás aparece (R15)
// - anti-ranking: por_subnodo orden alfabético, jamás por conteo (R5/ADR-036)
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m1-s3-485';

const { createApp } = await import('./app.js');
const prisma = (await import('./lib/prisma.js')).default;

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
  // La prueba del catálogo de corredores espera solo los cargados: no se dejan los de acá.
  if (dbUp) await prisma.corredores.deleteMany({ where: { key: { startsWith: 'cor_m1s3' } } });
  await new Promise((resolve, reject) => {
    server.close((err: any) => {
      if (err) reject(err);
      else resolve(null);
    });
    if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
  });
});

describe.skipIf(!dbUp)('Dashboard stats/resumen (M1-S3 — #485, épica #459)', () => {
  const ts = Date.now();
  const SUBNODO = 'sj_m1s3_a_' + ts;

  async function crearOportunidad(i: number): Promise<string> {
    const fila = await prisma.oportunidades.create({
      data: {
        tipo: 'capacidad',
        titulo: 'Oportunidad de prueba M1-S3 ' + i,
        descripcion: 'Fixture del dashboard k-anónimo del slice M1-S3 (#485)',
        estado: 'validated',
        nodo_key: 'caucete',
        subnodo_key: SUBNODO,
        evidencia: {},
        actores: [],
        tags: [],
        created_by_hash: 'testsha32m1s3dashboard0000000000',
        hash: 'm1s3-' + ts + '-' + i,
      },
    });
    return fila.id;
  }

  it('estructura honesta (R15): claves presentes y vacías/0 reales sin fixture', async () => {
    const res = await fetch(base + '/api/oportunidades/stats/resumen');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(Array.isArray(body.data.por_subnodo)).toBe(true);
    expect(typeof body.data.insuficiente_datos).toBe('number');
    expect(Array.isArray(body.data.corredores_vinculados)).toBe(true);
  });

  it('k-anonimato ≥5 (ADR-069): 4 oportunidades → consolidado en insuficiente_datos; 6 → fila pública', async () => {
    for (let i = 0; i < 4; i++) await crearOportunidad(i);
    let res = await fetch(base + '/api/oportunidades/stats/resumen');
    let body = (await res.json()) as any;
    const antes = body.data.por_subnodo.find((p: any) => p.subnodo_key === SUBNODO);
    expect(antes).toBeUndefined();
    expect(body.data.insuficiente_datos).toBeGreaterThanOrEqual(4);
    await crearOportunidad(4);
    await crearOportunidad(5);
    res = await fetch(base + '/api/oportunidades/stats/resumen');
    body = (await res.json()) as any;
    const fila = body.data.por_subnodo.find((p: any) => p.subnodo_key === SUBNODO);
    expect(fila).toBeDefined();
    expect(fila.oportunidades).toBe(6);
    expect(fila.nodo_key).toBe('caucete');
  });

  it('corredores ratificados: validated vinculado por segmento aparece; candidate jamás (R15)', async () => {
    const corValidado = await prisma.corredores.create({
      data: { key: 'cor_m1s3_' + ts, nodo_key: 'caucete', label: 'Corredor de prueba M1-S3', proposito: 'Conexión de prueba del dashboard del slice M1-S3', status: 'validated' },
    });
    await prisma.corredor_segmentos.create({
      data: { corredor_id: corValidado.id, secuencia: 1, from_tipo: 'subnodo', from_key: SUBNODO, to_tipo: 'hito', to_key: 'hit_m1s3_' + ts, modos: ['walk'], observed_at: new Date(), fuentes: [] },
    });
    const corCandidato = await prisma.corredores.create({
      data: { key: 'cor_m1s3c_' + ts, nodo_key: 'caucete', label: 'Corredor candidato M1-S3', proposito: 'Hipótesis de diseño DH — nunca traza oficial (R15)', status: 'candidate' },
    });
    await prisma.corredor_segmentos.create({
      data: { corredor_id: corCandidato.id, secuencia: 1, from_tipo: 'subnodo', from_key: SUBNODO, to_tipo: 'hito', to_key: 'hit_m1s3c_' + ts, modos: ['walk'], observed_at: new Date(), fuentes: [] },
    });
    const res = await fetch(base + '/api/oportunidades/stats/resumen');
    const body = (await res.json()) as any;
    const keys = (body.data.corredores_vinculados as any[]).map((c) => c.key);
    expect(keys).toContain('cor_m1s3_' + ts);
    expect(keys).not.toContain('cor_m1s3c_' + ts);
    const vinc = (body.data.corredores_vinculados as any[]).find((c) => c.key === 'cor_m1s3_' + ts);
    expect(vinc.status).toBe('validated');
    // honestidad: el vínculo no expone el conteo de oportunidades del subnodo
    expect(Object.keys(vinc).sort()).toEqual(['key', 'label', 'nodo_key', 'status']);
  });

  it('anti-ranking: por_subnodo orden alfabético, jamás por conteo (R5/ADR-036)', async () => {
    const res = await fetch(base + '/api/oportunidades/stats/resumen');
    const body = (await res.json()) as any;
    const claves = (body.data.por_subnodo as any[]).map((p: any) => p.nodo_key + '|' + p.subnodo_key);
    const ordenado = [...claves].sort((a, b) => a.localeCompare(b));
    expect(claves).toEqual(ordenado);
    for (const p of body.data.por_subnodo as any[]) expect(p.oportunidades).toBeGreaterThanOrEqual(5);
  });
});

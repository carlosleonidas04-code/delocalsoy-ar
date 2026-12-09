import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M2-S1 (#503, épica #459): dominio mercado —
// ciclos_pedido (ADR-062/D22, patrón OFN/Katuma), extremo a extremo:
// - nace VACÍA (R15): catálogo honesto
// - alta sin sesión → 401 (la escritura jamás es anónima)
// - alta → 201 'borrador' + sello mercado.ciclo_declarado SIN PII;
//   re-post igual → 409 (idempotencia)
// - anti-PII: nombre con email → 400 SIN eco (Ley 25.326/ADR-027)
// - cambio de estado sin sesión → 401; por quien no declaró → 403
// - matriz CERRADA (ADR-062): salto borrador → entregado → 409; ciclo
//   completo borrador → abierto → cerrado → entregado; terminal → 409
// - 'cancelado' SIN motivo → 400 (refine de contrato); con motivo → ok
// - catálogo público sin hashes (Ley 25.326/ECO-1) + resumen por nodo
//   honesto (los ciclos son recursos: el 0 es dato honesto, DL-5)
// - sin pagos en v1 (ADR-064): nada de montos ni liquidación en el contrato
//
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m2-s1-503';

const { createApp } = await import('./app.js');
const prisma = (await import('./lib/prisma.js')).default;

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));

const dbUp = await prisma
  .$queryRawUnsafe('SELECT 1')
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

describe.skipIf(!dbUp)('Mercado — ciclos de pedido (M2-S1 — #503, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  const tokens: string[] = ['', '', '', ''];

  beforeAll(async () => {
    for (let idx = 0; idx < 4; idx += 1) {
      const email = 'm2s1-ciclos-' + idx + '-' + ts + '@test.local';
      const reg = await fetch(base + '/api/auth/register', {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({ email, password: PASSWORD }),
      });
      expect(reg.status, 'register ' + idx).toBe(201);
      const login = await fetch(base + '/api/auth/login', {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({ email, password: PASSWORD }),
      });
      expect(login.status, 'login ' + idx).toBe(200);
      tokens[idx] = ((await login.json()) as any).data.token as string;
    }
  }, 60000);

  it('nace honesto: el catálogo responde 200 con regla y cautela declaradas (R15/DL-5)', async () => {
    const res = await fetch(base + '/api/mercado/ciclos');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(Array.isArray(body.data.ciclos)).toBe(true);
    expect(Array.isArray(body.data.por_nodo)).toBe(true);
    expect(typeof body.data.regla).toBe('string');
    expect(typeof body.data.cautela).toBe('string');
  });

  it('alta sin sesión → 401 (la escritura jamás es anónima)', async () => {
    const anon = await fetch(base + '/api/mercado/ciclos', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', nombre: 'Canasta comunitaria ' + ts }),
    });
    expect(anon.status).toBe(401);
  });

  it('alta → 201 borrador + sello SIN PII; re-post igual → 409 (idempotencia)', async () => {
    const payload = { nodo_key: 'caucete', nombre: 'Canasta comunitaria ' + ts, descripcion: 'Ciclo de pedido de la economía social del subnodo' };
    const res = await fetch(base + '/api/mercado/ciclos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify(payload),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.estado).toBe('borrador');
    expect(body.data.nodo_key).toBe('caucete');
    expect(body.data.motivo_cancelacion).toBeNull();
    const crudo = JSON.stringify(body);
    expect(crudo).not.toContain('titular_hash');
    expect(crudo).not.toContain('created_by_hash');

    const sello = await prisma.events_raw.findFirst({ where: { type: 'mercado.ciclo_declarado' }, orderBy: { occurred_at: 'desc' } });
    expect(sello).not.toBeNull();
    expect(JSON.stringify((sello as any).payload)).not.toMatch(/@test\.local/);

    const repost = await fetch(base + '/api/mercado/ciclos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify(payload),
    });
    expect(repost.status).toBe(409);
  });

  it('anti-PII: nombre con email → 400 SIN eco (Ley 25.326/ADR-027)', async () => {
    const res = await fetch(base + '/api/mercado/ciclos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ nodo_key: 'caucete', nombre: 'Coordinador juan@test.local ' + ts }),
    });
    expect(res.status).toBe(400);
    const text = JSON.stringify(await res.json());
    expect(text).not.toContain('juan@test.local');
  });

  it('cambio de estado sin sesión → 401; por quien no declaró → 403', async () => {
    const alta = await fetch(base + '/api/mercado/ciclos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ nodo_key: 'caucete', nombre: 'Ollas del ciclo ' + ts }),
    });
    expect(alta.status).toBe(201);
    const cicloId = ((await alta.json()) as any).data.id as string;

    const anon = await fetch(base + '/api/mercado/ciclos/' + cicloId + '/estado', {
      method: 'PATCH',
      headers: jsonHeaders,
      body: JSON.stringify({ estado: 'abierto' }),
    });
    expect(anon.status).toBe(401);

    const ajeno = await fetch(base + '/api/mercado/ciclos/' + cicloId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: JSON.stringify({ estado: 'abierto' }),
    });
    expect(ajeno.status).toBe(403);
  });

  it('matriz CERRADA: salto borrador → entregado → 409; cancelado sin motivo → 400', async () => {
    const alta = await fetch(base + '/api/mercado/ciclos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: JSON.stringify({ nodo_key: 'caucete', nombre: 'Almacén del ciclo ' + ts }),
    });
    expect(alta.status).toBe(201);
    const cicloId = ((await alta.json()) as any).data.id as string;

    const salto = await fetch(base + '/api/mercado/ciclos/' + cicloId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: JSON.stringify({ estado: 'entregado' }),
    });
    expect(salto.status).toBe(409);

    const sinMotivo = await fetch(base + '/api/mercado/ciclos/' + cicloId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: JSON.stringify({ estado: 'cancelado' }),
    });
    expect(sinMotivo.status).toBe(400);
  });

  it('ciclo completo: borrador → abierto → cerrado → entregado; terminal → 409; sello por transición', async () => {
    const alta = await fetch(base + '/api/mercado/ciclos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[3] },
      body: JSON.stringify({ nodo_key: 'caucete', nombre: 'Ciclo completo ' + ts }),
    });
    expect(alta.status).toBe(201);
    const cicloId = ((await alta.json()) as any).data.id as string;

    const auth = { ...jsonHeaders, authorization: 'Bearer ' + tokens[3] };
    for (const estado of ['abierto', 'cerrado', 'entregado']) {
      const paso = await fetch(base + '/api/mercado/ciclos/' + cicloId + '/estado', {
        method: 'PATCH',
        headers: auth,
        body: JSON.stringify({ estado }),
      });
      expect(paso.status, 'transición a ' + estado).toBe(200);
      expect(((await paso.json()) as any).data.estado).toBe(estado);
    }

    const terminal = await fetch(base + '/api/mercado/ciclos/' + cicloId + '/estado', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ estado: 'abierto' }),
    });
    expect(terminal.status).toBe(409);

    const sellos = await prisma.events_raw.findMany({ where: { type: 'mercado.ciclo_estado' }, orderBy: { occurred_at: 'asc' } });
    const delCiclo = (sellos as any[]).filter((s) => (s.payload as any)?.ciclo_id === cicloId);
    expect(delCiclo).toHaveLength(3);
    for (const s of delCiclo) {
      expect(JSON.stringify(s.payload)).not.toMatch(/@test\.local/);
    }
  });

  it('catálogo público sin hashes y resumen por nodo honesto (el 0 es dato honesto)', async () => {
    const res = await fetch(base + '/api/mercado/ciclos');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    const crudo = JSON.stringify(body);
    expect(crudo).not.toContain('titular_hash');
    expect(crudo).not.toContain('created_by_hash');
    const caucete = body.data.por_nodo.find((n: any) => n.nodo_key === 'caucete');
    if (caucete !== undefined) {
      expect(caucete.total).toBeGreaterThanOrEqual(1);
      expect(typeof caucete.por_estado).toBe('object');
    }
    // ADR-064: sin pagos en v1 — nada de montos en el catálogo
    expect(crudo).not.toContain('precio');
    expect(crudo).not.toContain('monto');
  });
});

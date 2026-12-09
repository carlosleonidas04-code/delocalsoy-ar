import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M2-S2 (#504, épica #459): dominio mercado —
// pedidos del ciclo (monetaria|mixta, ADR-062/064), extremo a extremo:
// - nace VACÍA (R15): catálogo honesto con regla y cautela declaradas
// - alta sin sesión → 401 (la escritura jamás es anónima)
// - alta en ciclo NO abierto → 409 (los pedidos se declaran en ciclos abiertos)
// - monetaria sin precio → 400 (el precio lo declara quien produce, ADR-062);
//   monetaria con horas → 400 (sin conversión horas-dinero, ADR-054/C14)
// - mixta sin horas → 400; con horas → 201
// - alta → 201 'declarado' + sello mercado.pedido_declarado SIN PII;
//   re-post igual → 409 (idempotencia)
// - anti-PII: título con email → 400 SIN eco (Ley 25.326/ADR-027)
// - cambio de estado sin sesión → 401; por quien no declaró → 403
// - matriz CERRADA (ADR-062): salto declarado → entregado → 409;
//   'entregado' SIN evidencia de liquidación externa → 400 (ADR-064);
//   'cancelado' sin motivo → 400; ciclo completo con sellos por transición
// - catálogo público sin hashes (Ley 25.326/ECO-1) + resumen por ciclo;
//   el precio aparece solo como fue declarado, jamás comparado (R5/ADR-036)
//
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m2-s2-504';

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

describe.skipIf(!dbUp)('Mercado — pedidos del ciclo (M2-S2 — #504, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  const tokens: string[] = ['', '', '', ''];

  beforeAll(async () => {
    for (let idx = 0; idx < 4; idx += 1) {
      const email = 'm2s2-pedidos-' + idx + '-' + ts + '@test.local';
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

  async function declararCiclo(tokenIdx: number, nombre: string, estadoInicial?: string): Promise<string> {
    const alta = await fetch(base + '/api/mercado/ciclos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[tokenIdx] },
      body: JSON.stringify({ nodo_key: 'caucete', nombre }),
    });
    expect(alta.status).toBe(201);
    const id = ((await alta.json()) as any).data.id as string;
    if (estadoInicial !== undefined) {
      const paso = await fetch(base + '/api/mercado/ciclos/' + id + '/estado', {
        method: 'PATCH',
        headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[tokenIdx] },
        body: JSON.stringify({ estado: estadoInicial }),
      });
      expect(paso.status, 'ciclo a ' + estadoInicial).toBe(200);
    }
    return id;
  }

  it('nace honesto: el catálogo responde 200 con regla y cautela declaradas (R15/DL-5)', async () => {
    const res = await fetch(base + '/api/mercado/pedidos');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(Array.isArray(body.data.pedidos)).toBe(true);
    expect(Array.isArray(body.data.por_ciclo)).toBe(true);
    expect(typeof body.data.regla).toBe('string');
    expect(typeof body.data.cautela).toBe('string');
    expect(body.data.cautela).toContain('sin comisión ni fees');
  });

  it('alta sin sesión → 401 (la escritura jamás es anónima)', async () => {
    const anon = await fetch(base + '/api/mercado/pedidos', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ ciclo_id: 'no-importa', titulo: 'Bolsa de verduras ' + ts, modo: 'monetaria', precio_declarado: 'Precio declarado por quien produce' }),
    });
    expect(anon.status).toBe(401);
  });

  it('alta en ciclo NO abierto → 409 (los pedidos se declaran en ciclos abiertos)', async () => {
    const cicloBorrador = await declararCiclo(0, 'Ciclo en borrador ' + ts);
    const res = await fetch(base + '/api/mercado/pedidos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ ciclo_id: cicloBorrador, titulo: 'Bolsa de verduras ' + ts, modo: 'monetaria', precio_declarado: 'Precio declarado por quien produce' }),
    });
    expect(res.status).toBe(409);
  });

  it('monetaria sin precio → 400; monetaria con horas → 400 (sin conversión, ADR-054/C14)', async () => {
    const cicloId = await declararCiclo(0, 'Ciclo monetaria ' + ts, 'abierto');
    const sinPrecio = await fetch(base + '/api/mercado/pedidos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ ciclo_id: cicloId, titulo: 'Bolsa de verduras ' + ts, modo: 'monetaria' }),
    });
    expect(sinPrecio.status).toBe(400);

    const conHoras = await fetch(base + '/api/mercado/pedidos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ ciclo_id: cicloId, titulo: 'Bolsa con horas ' + ts, modo: 'monetaria', precio_declarado: 'Precio declarado', horas_comprometidas: 2 }),
    });
    expect(conHoras.status).toBe(400);
  });

  it('alta monetaria → 201 declarado + sello SIN PII; re-post igual → 409 (idempotencia)', async () => {
    const cicloId = await declararCiclo(0, 'Ciclo alta ' + ts, 'abierto');
    const payload = { ciclo_id: cicloId, titulo: 'Huevos de granja ' + ts, modo: 'monetaria', precio_declarado: 'Precio declarado por quien produce' };
    const res = await fetch(base + '/api/mercado/pedidos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify(payload),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.estado).toBe('declarado');
    expect(body.data.modo).toBe('monetaria');
    expect(body.data.horas_comprometidas).toBeNull();
    expect(body.data.nodo_key).toBe('caucete');
    const crudo = JSON.stringify(body);
    expect(crudo).not.toContain('productor_hash');
    expect(crudo).not.toContain('created_by_hash');

    const sello = await prisma.events_raw.findFirst({ where: { type: 'mercado.pedido_declarado' }, orderBy: { occurred_at: 'desc' } });
    expect(sello).not.toBeNull();
    expect(JSON.stringify((sello as any).payload)).not.toMatch(/@test\.local/);

    const repost = await fetch(base + '/api/mercado/pedidos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify(payload),
    });
    expect(repost.status).toBe(409);
  });

  it('anti-PII: título con email → 400 SIN eco (Ley 25.326/ADR-027)', async () => {
    const cicloId = await declararCiclo(1, 'Ciclo PII ' + ts, 'abierto');
    const res = await fetch(base + '/api/mercado/pedidos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ ciclo_id: cicloId, titulo: 'Contacto juan@test.local ' + ts, modo: 'monetaria', precio_declarado: 'Precio declarado' }),
    });
    expect(res.status).toBe(400);
    const text = JSON.stringify(await res.json());
    expect(text).not.toContain('juan@test.local');
  });

  it('mixta sin horas → 400; mixta con horas (y precio opcional) → 201', async () => {
    const cicloId = await declararCiclo(1, 'Ciclo mixta ' + ts, 'abierto');
    const sinHoras = await fetch(base + '/api/mercado/pedidos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ ciclo_id: cicloId, titulo: 'Panadería mixta ' + ts, modo: 'mixta', precio_declarado: 'Precio declarado' }),
    });
    expect(sinHoras.status).toBe(400);

    const conHoras = await fetch(base + '/api/mercado/pedidos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ ciclo_id: cicloId, titulo: 'Panadería mixta ' + ts, modo: 'mixta', horas_comprometidas: 3 }),
    });
    expect(conHoras.status).toBe(201);
    const body = (await conHoras.json()) as any;
    expect(body.data.modo).toBe('mixta');
    expect(body.data.horas_comprometidas).toBe(3);
    expect(body.data.precio_declarado).toBeNull();
  });

  it('cambio de estado sin sesión → 401; por quien no declaró → 403', async () => {
    const cicloId = await declararCiclo(1, 'Ciclo permisos ' + ts, 'abierto');
    const alta = await fetch(base + '/api/mercado/pedidos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ ciclo_id: cicloId, titulo: 'Mermelada del ciclo ' + ts, modo: 'monetaria', precio_declarado: 'Precio declarado' }),
    });
    expect(alta.status).toBe(201);
    const pedidoId = ((await alta.json()) as any).data.id as string;

    const anon = await fetch(base + '/api/mercado/pedidos/' + pedidoId + '/estado', {
      method: 'PATCH',
      headers: jsonHeaders,
      body: JSON.stringify({ estado: 'confirmado' }),
    });
    expect(anon.status).toBe(401);

    const ajeno = await fetch(base + '/api/mercado/pedidos/' + pedidoId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: JSON.stringify({ estado: 'confirmado' }),
    });
    expect(ajeno.status).toBe(403);
  });

  it('matriz CERRADA: salto declarado → entregado → 409; entregado sin evidencia → 400 (ADR-064)', async () => {
    const cicloId = await declararCiclo(2, 'Ciclo matriz ' + ts, 'abierto');
    const alta = await fetch(base + '/api/mercado/pedidos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: JSON.stringify({ ciclo_id: cicloId, titulo: 'Queso del ciclo ' + ts, modo: 'monetaria', precio_declarado: 'Precio declarado' }),
    });
    expect(alta.status).toBe(201);
    const pedidoId = ((await alta.json()) as any).data.id as string;
    const auth = { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] };

    const salto = await fetch(base + '/api/mercado/pedidos/' + pedidoId + '/estado', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ estado: 'entregado', evidencia_liquidacion: 'Comprobante externo declarado por quien produce' }),
    });
    expect(salto.status).toBe(409);

    const confirmar = await fetch(base + '/api/mercado/pedidos/' + pedidoId + '/estado', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ estado: 'confirmado' }),
    });
    expect(confirmar.status).toBe(200);

    const sinEvidencia = await fetch(base + '/api/mercado/pedidos/' + pedidoId + '/estado', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ estado: 'entregado' }),
    });
    expect(sinEvidencia.status).toBe(400);
  });

  it('entrega completa con evidencia externa → 200; terminal → 409; sello por transición', async () => {
    const cicloId = await declararCiclo(3, 'Ciclo entrega ' + ts, 'abierto');
    const alta = await fetch(base + '/api/mercado/pedidos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[3] },
      body: JSON.stringify({ ciclo_id: cicloId, titulo: 'Harina del ciclo ' + ts, modo: 'monetaria', precio_declarado: 'Precio declarado' }),
    });
    expect(alta.status).toBe(201);
    const pedidoId = ((await alta.json()) as any).data.id as string;
    const auth = { ...jsonHeaders, authorization: 'Bearer ' + tokens[3] };

    const confirmar = await fetch(base + '/api/mercado/pedidos/' + pedidoId + '/estado', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ estado: 'confirmado' }),
    });
    expect(confirmar.status).toBe(200);

    const entregar = await fetch(base + '/api/mercado/pedidos/' + pedidoId + '/estado', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ estado: 'entregado', evidencia_liquidacion: 'Comprobante externo declarado por quien produce' }),
    });
    expect(entregar.status).toBe(200);
    expect(((await entregar.json()) as any).data.evidencia_liquidacion).toContain('Comprobante externo');

    const terminal = await fetch(base + '/api/mercado/pedidos/' + pedidoId + '/estado', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ estado: 'confirmado' }),
    });
    expect(terminal.status).toBe(409);

    const sellos = await prisma.events_raw.findMany({ where: { type: 'mercado.pedido_estado' }, orderBy: { occurred_at: 'asc' } });
    const delPedido = (sellos as any[]).filter((s) => (s.payload as any)?.pedido_id === pedidoId);
    expect(delPedido).toHaveLength(2);
    for (const s of delPedido) {
      expect(JSON.stringify(s.payload)).not.toMatch(/@test\.local/);
    }
  });

  it('cancelado sin motivo → 400; con motivo → 200 (D23: la deuda se declara)', async () => {
    const cicloId = await declararCiclo(2, 'Ciclo cancelar ' + ts, 'abierto');
    const alta = await fetch(base + '/api/mercado/pedidos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: JSON.stringify({ ciclo_id: cicloId, titulo: 'Dulce del ciclo ' + ts, modo: 'monetaria', precio_declarado: 'Precio declarado' }),
    });
    expect(alta.status).toBe(201);
    const pedidoId = ((await alta.json()) as any).data.id as string;
    const auth = { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] };

    const sinMotivo = await fetch(base + '/api/mercado/pedidos/' + pedidoId + '/estado', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ estado: 'cancelado' }),
    });
    expect(sinMotivo.status).toBe(400);

    const conMotivo = await fetch(base + '/api/mercado/pedidos/' + pedidoId + '/estado', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ estado: 'cancelado', motivo: 'No hay interesados en este ciclo' }),
    });
    expect(conMotivo.status).toBe(200);
    expect(((await conMotivo.json()) as any).data.motivo_cancelacion).toContain('No hay interesados');
  });

  it('catálogo público sin hashes y resumen por ciclo honesto (el precio jamás se compara)', async () => {
    const res = await fetch(base + '/api/mercado/pedidos');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    const crudo = JSON.stringify(body);
    expect(crudo).not.toContain('productor_hash');
    expect(crudo).not.toContain('created_by_hash');
    expect(body.data.regla).toContain('nunca se sugiere ni se compara');
    if (body.data.por_ciclo.length > 0) {
      for (const c of body.data.por_ciclo) {
        expect(typeof c.total).toBe('number');
        expect(typeof c.por_estado).toBe('object');
      }
    }
  });
});

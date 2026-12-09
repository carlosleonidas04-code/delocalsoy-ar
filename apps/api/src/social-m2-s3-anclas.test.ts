import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M2-S3 (#505, épica #459): dominio mercado —
// demanda_ancla institucional (ADR-063, patrón Preston/CLES), extremo a extremo:
// - nacen VACÍAS (R15): catálogo honesto con regla y cautela declaradas
// - alta sin sesión → 401 (la escritura jamás es anónima)
// - alta → 201 'publicada' con deuda 'sin_ofertas' + sello SIN PII;
//   re-post igual → 409 (idempotencia)
// - anti-PII: título con email → 400 SIN eco (Ley 25.326/ADR-027)
// - respuesta sin sesión → 401; con sesión → 201; duplicada → 409;
//   la deuda pasa a 'sin_respuesta' (deuda institucional visible)
// - cambio de estado sin sesión → 401; por quien no publicó → 403
// - matriz CERRADA (ADR-063): salto publicada → cumplida → 409;
//   'adjudicada' sin respuesta_id → 400; con respuesta ajena → 409;
//   'cancelada' sin motivo → 400; flujo completo con sellos por transición
// - catálogo público sin hashes (Ley 25.326/ECO-1) + resumen por nodo con
//   con_deuda honesto (las anclas son recursos institucionales: el 0 es dato
//   honesto, DL-5; sin gate k≥5, precedente ciclos)
//
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m2-s3-505';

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

describe.skipIf(!dbUp)('Mercado — demanda ancla institucional (M2-S3 — #505, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  const tokens: string[] = ['', '', '', ''];

  beforeAll(async () => {
    for (let idx = 0; idx < 4; idx += 1) {
      const email = 'm2s3-anclas-' + idx + '-' + ts + '@test.local';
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

  it('nace honesto: el catálogo responde 200 con regla, cautela y deuda visible declaradas (R15/DL-5)', async () => {
    const res = await fetch(base + '/api/mercado/anclas');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(Array.isArray(body.data.anclas)).toBe(true);
    expect(Array.isArray(body.data.por_nodo)).toBe(true);
    expect(typeof body.data.regla).toBe('string');
    expect(body.data.cautela).toContain('deuda institucional');
  });

  it('alta sin sesión → 401 (la escritura jamás es anónima)', async () => {
    const anon = await fetch(base + '/api/mercado/anclas', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'Merendero escolar ' + ts, plazo_fecha: '2027-03-01' }),
    });
    expect(anon.status).toBe(401);
  });

  it('alta → 201 publicada + sello SIN PII; re-post igual → 409 (idempotencia)', async () => {
    const payload = { nodo_key: 'caucete', titulo: 'Merendero escolar ' + ts, descripcion: 'Demanda institucional del barrio para el ciclo lectivo', plazo_fecha: '2027-03-01', referencia_externa: 'Escuela de la zona' };
    const res = await fetch(base + '/api/mercado/anclas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify(payload),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.estado).toBe('publicada');
    expect(body.data.deuda_institucional).toBe('sin_ofertas');
    expect(body.data.nodo_key).toBe('caucete');
    const crudo = JSON.stringify(body);
    expect(crudo).not.toContain('publicador_hash');
    expect(crudo).not.toContain('created_by_hash');

    const sello = await prisma.events_raw.findFirst({ where: { type: 'mercado.ancla_publicada' }, orderBy: { occurred_at: 'desc' } });
    expect(sello).not.toBeNull();
    expect(JSON.stringify((sello as any).payload)).not.toMatch(/@test\.local/);

    const repost = await fetch(base + '/api/mercado/anclas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify(payload),
    });
    expect(repost.status).toBe(409);
  });

  it('anti-PII: título con email → 400 SIN eco (Ley 25.326/ADR-027)', async () => {
    const res = await fetch(base + '/api/mercado/anclas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'Referente juan@test.local ' + ts, plazo_fecha: '2027-03-01' }),
    });
    expect(res.status).toBe(400);
    const text = JSON.stringify(await res.json());
    expect(text).not.toContain('juan@test.local');
  });

  it('respuesta sin sesión → 401; con sesión → 201; duplicada → 409; deuda pasa a sin_respuesta', async () => {
    const alta = await fetch(base + '/api/mercado/anclas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'Huerta del hospital ' + ts, plazo_fecha: '2027-06-01' }),
    });
    expect(alta.status).toBe(201);
    const anclaId = ((await alta.json()) as any).data.id as string;

    const anon = await fetch(base + '/api/mercado/anclas/' + anclaId + '/respuestas', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ propuesta: 'Propuesta del emprendimiento federado de la zona' }),
    });
    expect(anon.status).toBe(401);

    const resp = await fetch(base + '/api/mercado/anclas/' + anclaId + '/respuestas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: JSON.stringify({ propuesta: 'Propuesta del emprendimiento federado de la zona' }),
    });
    expect(resp.status).toBe(201);
    const cuerpo = JSON.stringify(await resp.json());
    expect(cuerpo).not.toContain('respondedor_hash');

    const sello = await prisma.events_raw.findFirst({ where: { type: 'mercado.ancla_respuesta' }, orderBy: { occurred_at: 'desc' } });
    expect(sello).not.toBeNull();
    expect(JSON.stringify((sello as any).payload)).not.toMatch(/@test\.local/);

    const dup = await fetch(base + '/api/mercado/anclas/' + anclaId + '/respuestas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: JSON.stringify({ propuesta: 'Segunda propuesta del mismo emprendimiento federado' }),
    });
    expect(dup.status).toBe(409);

    const cat = await fetch(base + '/api/mercado/anclas');
    const body = (await cat.json()) as any;
    const ancla = body.data.anclas.find((a: any) => a.id === anclaId);
    expect(ancla.respuestas).toBe(1);
    expect(ancla.deuda_institucional).toBe('sin_respuesta');
  });

  it('respuesta a ancla NO publicada → 409', async () => {
    const alta = await fetch(base + '/api/mercado/anclas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'Ancla a cancelar ' + ts, plazo_fecha: '2027-06-01' }),
    });
    expect(alta.status).toBe(201);
    const anclaId = ((await alta.json()) as any).data.id as string;
    const auth = { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] };

    const cancelar = await fetch(base + '/api/mercado/anclas/' + anclaId + '/estado', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ estado: 'cancelada', motivo: 'La institución retiró la demanda del ciclo' }),
    });
    expect(cancelar.status).toBe(200);

    const resp = await fetch(base + '/api/mercado/anclas/' + anclaId + '/respuestas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: JSON.stringify({ propuesta: 'Propuesta tardía del emprendimiento federado' }),
    });
    expect(resp.status).toBe(409);
  });

  it('cambio de estado sin sesión → 401; por quien no publicó → 403', async () => {
    const alta = await fetch(base + '/api/mercado/anclas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'Taller del municipio ' + ts, plazo_fecha: '2027-05-01' }),
    });
    expect(alta.status).toBe(201);
    const anclaId = ((await alta.json()) as any).data.id as string;

    const anon = await fetch(base + '/api/mercado/anclas/' + anclaId + '/estado', {
      method: 'PATCH',
      headers: jsonHeaders,
      body: JSON.stringify({ estado: 'cancelada', motivo: 'Intento anónimo de cierre de la ancla' }),
    });
    expect(anon.status).toBe(401);

    const ajeno = await fetch(base + '/api/mercado/anclas/' + anclaId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: JSON.stringify({ estado: 'cancelada', motivo: 'Intento de cierre por quien no publicó' }),
    });
    expect(ajeno.status).toBe(403);
  });

  it('matriz CERRADA: salto publicada → cumplida → 409; adjudicada sin respuesta_id → 400; con respuesta ajena → 409', async () => {
    const alta = await fetch(base + '/api/mercado/anclas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'Panificado escolar ' + ts, plazo_fecha: '2027-04-01' }),
    });
    expect(alta.status).toBe(201);
    const anclaId = ((await alta.json()) as any).data.id as string;
    const auth = { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] };

    const salto = await fetch(base + '/api/mercado/anclas/' + anclaId + '/estado', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ estado: 'cumplida' }),
    });
    expect(salto.status).toBe(409);

    const sinRespuesta = await fetch(base + '/api/mercado/anclas/' + anclaId + '/estado', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ estado: 'adjudicada' }),
    });
    expect(sinRespuesta.status).toBe(400);

    const resp = await fetch(base + '/api/mercado/anclas/' + anclaId + '/respuestas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[3] },
      body: JSON.stringify({ propuesta: 'Propuesta de panificación del emprendimiento federado' }),
    });
    expect(resp.status).toBe(201);
    const respuestaId = ((await resp.json()) as any).data.id as string;

    // otra ancla del mismo publicador con su propia respuesta
    const alta2 = await fetch(base + '/api/mercado/anclas', {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'Conservas escolares ' + ts, plazo_fecha: '2027-04-15' }),
    });
    expect(alta2.status).toBe(201);
    const ancla2Id = ((await alta2.json()) as any).data.id as string;
    const resp2 = await fetch(base + '/api/mercado/anclas/' + ancla2Id + '/respuestas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[3] },
      body: JSON.stringify({ propuesta: 'Propuesta de conservas del emprendimiento federado' }),
    });
    expect(resp2.status).toBe(201);
    const respuesta2Id = ((await resp2.json()) as any).data.id as string;

    const ajena = await fetch(base + '/api/mercado/anclas/' + anclaId + '/estado', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ estado: 'adjudicada', respuesta_id: respuesta2Id }),
    });
    expect(ajena.status).toBe(409);

    const ok = await fetch(base + '/api/mercado/anclas/' + anclaId + '/estado', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ estado: 'adjudicada', respuesta_id: respuestaId }),
    });
    expect(ok.status).toBe(200);
    const cuerpo = (await ok.json()) as any;
    expect(cuerpo.data.respuesta_adjudicada_id).toBe(respuestaId);
    expect(cuerpo.data.deuda_institucional).toBeNull();
  });

  it('flujo completo: adjudicada → cumplida; terminal → 409; sellos por transición SIN PII', async () => {
    const alta = await fetch(base + '/api/mercado/anclas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[3] },
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'Costura institucional ' + ts, plazo_fecha: '2027-07-01' }),
    });
    expect(alta.status).toBe(201);
    const anclaId = ((await alta.json()) as any).data.id as string;
    const auth = { ...jsonHeaders, authorization: 'Bearer ' + tokens[3] };

    const resp = await fetch(base + '/api/mercado/anclas/' + anclaId + '/respuestas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ propuesta: 'Propuesta de costura del emprendimiento federado' }),
    });
    expect(resp.status).toBe(201);
    const respuestaId = ((await resp.json()) as any).data.id as string;

    const adjudicar = await fetch(base + '/api/mercado/anclas/' + anclaId + '/estado', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ estado: 'adjudicada', respuesta_id: respuestaId }),
    });
    expect(adjudicar.status).toBe(200);

    const cumplir = await fetch(base + '/api/mercado/anclas/' + anclaId + '/estado', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ estado: 'cumplida' }),
    });
    expect(cumplir.status).toBe(200);

    const terminal = await fetch(base + '/api/mercado/anclas/' + anclaId + '/estado', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ estado: 'adjudicada', respuesta_id: respuestaId }),
    });
    expect(terminal.status).toBe(409);

    const sellos = await prisma.events_raw.findMany({ where: { type: 'mercado.ancla_estado' }, orderBy: { occurred_at: 'asc' } });
    const delAncla = (sellos as any[]).filter((s) => (s.payload as any)?.ancla_id === anclaId);
    expect(delAncla).toHaveLength(2);
    for (const s of delAncla) {
      expect(JSON.stringify(s.payload)).not.toMatch(/@test\.local/);
    }
  });

  it('cancelada sin motivo → 400 (refine de contrato; la deuda se declara, no se maquilla)', async () => {
    const alta = await fetch(base + '/api/mercado/anclas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'Ancla sin cierre ' + ts, plazo_fecha: '2027-08-01' }),
    });
    expect(alta.status).toBe(201);
    const anclaId = ((await alta.json()) as any).data.id as string;

    const sinMotivo = await fetch(base + '/api/mercado/anclas/' + anclaId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'cancelada' }),
    });
    expect(sinMotivo.status).toBe(400);
  });

  it('catálogo público sin hashes y resumen por nodo con con_deuda honesto (el 0 es dato honesto)', async () => {
    const res = await fetch(base + '/api/mercado/anclas');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    const crudo = JSON.stringify(body);
    expect(crudo).not.toContain('publicador_hash');
    expect(crudo).not.toContain('respondedor_hash');
    const caucete = body.data.por_nodo.find((n: any) => n.nodo_key === 'caucete');
    if (caucete !== undefined) {
      expect(caucete.total).toBeGreaterThanOrEqual(1);
      expect(caucete.con_deuda).toBeGreaterThanOrEqual(1);
      expect(typeof caucete.por_estado).toBe('object');
    }
    // ADR-064: sin pagos en v1 — nada de montos en el catálogo
    expect(crudo).not.toContain('monto');
  });
});

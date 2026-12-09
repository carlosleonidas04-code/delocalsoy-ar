import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M8-S4 (#526, épica #459): alertas_red (ADR-078),
// extremo a extremo:
// - señal de vacío de la RED (jamás de personas: anti-PII con rechazo sin eco)
// - cierre atendida|descartada EXIGE acta (contrato: resolución + resumen ≥20)
// - SOLO quien registró gestiona el cierre (403); una vez cerrada → 409
// - 401 anónimo; idempotencia 409; GET público con acta visible, sin hashes
//   ni @test.local; gate M9-S4 (auditoria_privacidad); sellos sin PII
//
// Requiere Postgres real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m8-s4-526';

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

describe.skipIf(!dbUp)('Asistente — alertas_red con acta (M8-S4 — #526, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  const tokens: string[] = [];
  const auth = (i: number) => ({ ...jsonHeaders, authorization: 'Bearer ' + tokens[i] });

  beforeAll(async () => {
    for (let idx = 0; idx < 3; idx += 1) {
      const email = 'm8s4-alerta-' + idx + '-' + ts + '@test.local';
      const reg = await fetch(base + '/api/auth/register', {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({ email, password: PASSWORD }),
      });
      expect(reg.status).toBe(201);
      const login = await fetch(base + '/api/auth/login', {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({ email, password: PASSWORD }),
      });
      expect(login.status).toBe(200);
      tokens[idx] = ((await login.json()) as any).data.token as string;
    }
  }, 90000);

  const DESCRIPCION = 'El tramo de cuidado de personas mayores del nodo no tiene oferta de acompañamiento registrada este mes, según el índice de acogida.';
  let alertaId = '';
  let alertaDescarteId = '';

  it('401 anónimo en escritura', async () => {
    const res = await fetch(base + '/api/alertas', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', vacio: 'tramo_sin_acompanamiento', descripcion: DESCRIPCION }),
    });
    expect(res.status).toBe(401);
  });

  it('señal con PII → 400 SIN ECO (las alertas son de la RED, jamás de personas)', async () => {
    const res = await fetch(base + '/api/alertas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', vacio: 'tramo_sin_acompanamiento', descripcion: 'A maria.lopez@mail.com nadie la acompaña este mes en el tramo de cuidado.' }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(JSON.stringify(body)).not.toContain('maria.lopez@mail.com');
  });

  it('señal de vacío: registrada abierta; idempotencia → 409', async () => {
    const res = await fetch(base + '/api/alertas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', vacio: 'tramo_sin_acompanamiento', descripcion: DESCRIPCION, referencia_metrica: 'indice_acogida k>=5' }),
    });
    expect(res.status).toBe(201);
    alertaId = ((await res.json()) as any).data.alerta_id;

    const descarte = await fetch(base + '/api/alertas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', vacio: 'demanda_sin_oferta', descripcion: 'Hay demanda de talleres de oficios sin oferta activa en el nodo según el tablero del trimestre.' }),
    });
    expect(descarte.status).toBe(201);
    alertaDescarteId = ((await descarte.json()) as any).data.alerta_id;

    const dup = await fetch(base + '/api/alertas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', vacio: 'tramo_sin_acompanamiento', descripcion: DESCRIPCION, referencia_metrica: 'indice_acogida k>=5' }),
    });
    expect(dup.status).toBe(409);
  });

  it('cierre sin acta → 400 (atención/descarte CON ACTA, ADR-078)', async () => {
    const res = await fetch(base + '/api/alertas/' + alertaId + '/estado', {
      method: 'PATCH',
      headers: auth(0),
      body: JSON.stringify({ estado: 'atendida' }),
    });
    expect(res.status).toBe(400);
  });

  it('SOLO quien registró gestiona el cierre → 403', async () => {
    const res = await fetch(base + '/api/alertas/' + alertaId + '/estado', {
      method: 'PATCH',
      headers: auth(1),
      body: JSON.stringify({ estado: 'atendida', acta: { resolucion_numero: 'RES-AL-2026-001', resumen: 'La asamblea del nodo resolvió atender el vacío con una convocatoria nueva.' } }),
    });
    expect(res.status).toBe(403);
  });

  it('cierre con acta visible; señal cerrada no admite segunda transición → 409', async () => {
    const res = await fetch(base + '/api/alertas/' + alertaId + '/estado', {
      method: 'PATCH',
      headers: auth(0),
      body: JSON.stringify({ estado: 'atendida', acta: { resolucion_numero: 'RES-AL-2026-001', resumen: 'La asamblea del nodo resolvió atender el vacío con una convocatoria nueva.' } }),
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.acta_visible).toBe(true);

    const dup = await fetch(base + '/api/alertas/' + alertaId + '/estado', {
      method: 'PATCH',
      headers: auth(0),
      body: JSON.stringify({ estado: 'descartada', acta: { resolucion_numero: 'RES-AL-2026-002', resumen: 'Intento de segunda transición sobre una señal ya cerrada con acta.' } }),
    });
    expect(dup.status).toBe(409);

    const descartar = await fetch(base + '/api/alertas/' + alertaDescarteId + '/estado', {
      method: 'PATCH',
      headers: auth(0),
      body: JSON.stringify({ estado: 'descartada', acta: { resolucion_numero: 'RES-AL-2026-003', resumen: 'La comisión del nodo desestimó la señal: la oferta existente ya cubre la demanda del trimestre.' } }),
    });
    expect(descartar.status).toBe(200);
  });

  it('GET público honesto: actas visibles, regla y cautela declaradas, sin hashes ni @test.local; gate M9-S4', async () => {
    const get = await fetch(base + '/api/alertas');
    expect(get.status).toBe(200);
    const gb = (await get.json()) as any;
    const texto = JSON.stringify(gb);
    expect(gb.data.regla).toContain('NUNCA decide sobre personas');
    expect(gb.data.cautela).toContain('jamás de personas');
    expect(gb.data.auditoria_privacidad).toBeDefined();
    expect(gb.data.resumen_red.abiertas).toBeGreaterThanOrEqual(0);
    expect(texto).not.toContain('@test.local');
    expect(texto).not.toMatch(/[0-9a-f]{32}/);
    const fila = (gb.data.alertas as any[]).find((a) => a.alerta_id === alertaId);
    expect(fila.estado).toBe('atendida');
    expect(fila.acta.resolucion_numero).toBe('RES-AL-2026-001');
  });

  it('sellos en events_raw sin PII: alertas.registrada y alertas.estado', async () => {
    const eventos = await prisma.events_raw.findMany({ where: { type: { startsWith: 'alertas.' } }, orderBy: { occurred_at: 'desc' }, take: 30 });
    const tipos = new Set(eventos.map((e: any) => e.type));
    expect(tipos.has('alertas.registrada')).toBe(true);
    expect(tipos.has('alertas.estado')).toBe(true);
    const texto = JSON.stringify(eventos.map((e: any) => e.payload));
    expect(texto).not.toContain('@test.local');
    expect(texto).not.toMatch(/[0-9a-f]{32}/);
  });
});

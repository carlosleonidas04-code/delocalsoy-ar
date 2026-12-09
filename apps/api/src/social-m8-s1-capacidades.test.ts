import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M8-S1 (#523, épica #459): dominio asistente —
// capacidades_asistente con activación asamblearia (ADR-081, *M.H.* 154),
// extremo a extremo:
// - alta SOLO con mandato asambleario (resolución numerada, ADR-081)
// - idempotencia (nodo + módulo + resolución) → 409
// - apagado VISIBLE: pausada EXIGE motivo ≥10 (contrato); reactivar EXIGE mandato nuevo
// - SOLO quien registró gestiona el estado (403)
// - evaluación semestral: ¿aumenta la acogida (M9)? aumenta_acogida=false →
//   pausa SERVER-SIDE con motivo visible; una por semestre (409)
// - 401 anónimo; anti-PII sin eco; GET público sin hashes ni @test.local;
//   gate M9-S4 (auditoria_privacidad); sellos sin PII
//
// Requiere Postgres real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m8-s1-523';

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

describe.skipIf(!dbUp)('Asistente — capacidades con activación asamblearia (M8-S1 — #523, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  const tokens: string[] = [];
  const auth = (i: number) => ({ ...jsonHeaders, authorization: 'Bearer ' + tokens[i] });

  beforeAll(async () => {
    for (let idx = 0; idx < 4; idx += 1) {
      const email = 'm8s1-cap-' + idx + '-' + ts + '@test.local';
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

  const DESCRIPCION = 'Capacidad del asistente para responder consultas del RAG único con citas visibles del contenido autorizado del nodo (C7).';
  const MANDATO = 'RES-M8-2026-' + ts.toString().slice(-6);
  const MANDATO_NUEVO = 'RES-M8-2026-' + ts.toString().slice(-6) + '-B';
  let capacidadId = '';

  it('401 anónimo en escritura', async () => {
    const res = await fetch(base + '/api/asistente/capacidades', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', modulo_capacidad: 'rag_consultas', descripcion: DESCRIPCION, mandato_asambleario: { resolucion_numero: MANDATO } }),
    });
    expect(res.status).toBe(401);
  });

  it('alta sin mandato asambleario → 400 (ADR-081)', async () => {
    const res = await fetch(base + '/api/asistente/capacidades', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', modulo_capacidad: 'rag_consultas', descripcion: DESCRIPCION }),
    });
    expect(res.status).toBe(400);
  });

  it('alta con mandato: nace activa; idempotencia (nodo+módulo+resolución) → 409', async () => {
    const res = await fetch(base + '/api/asistente/capacidades', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', modulo_capacidad: 'rag_consultas', descripcion: DESCRIPCION, mandato_asambleario: { resolucion_numero: MANDATO } }),
    });
    expect(res.status).toBe(201);
    capacidadId = ((await res.json()) as any).data.capacidad_id;
    expect(((await res.json()) as any).data.estado).toBe('activa');

    const dup = await fetch(base + '/api/asistente/capacidades', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', modulo_capacidad: 'rag_consultas', descripcion: DESCRIPCION, mandato_asambleario: { resolucion_numero: MANDATO } }),
    });
    expect(dup.status).toBe(409);
  });

  it('anti-PII sin eco en descripcion', async () => {
    const res = await fetch(base + '/api/asistente/capacidades', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', modulo_capacidad: 'lectura_facil', descripcion: 'Capacidad al cuidado de juan.perez@mail.com para lectura fácil del contenido autorizado del nodo.', mandato_asambleario: { resolucion_numero: MANDATO + '-LF' } }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(JSON.stringify(body)).not.toContain('juan.perez@mail.com');
  });

  it('apagado sin motivo → 400 (el apagado es VISIBLE, ADR-081)', async () => {
    const res = await fetch(base + '/api/asistente/capacidades/' + capacidadId + '/estado', {
      method: 'PATCH',
      headers: auth(0),
      body: JSON.stringify({ estado: 'pausada' }),
    });
    expect(res.status).toBe(400);
  });

  it('SOLO quien registró gestiona el estado → 403', async () => {
    const res = await fetch(base + '/api/asistente/capacidades/' + capacidadId + '/estado', {
      method: 'PATCH',
      headers: auth(1),
      body: JSON.stringify({ estado: 'pausada', motivo: 'La asamblea resolvió pausar la capacidad hasta revisar las fuentes.' }),
    });
    expect(res.status).toBe(403);
  });

  it('apagado con motivo visible → 200; reactivar sin mandato nuevo → 400; reactivar con mandato → 200', async () => {
    const res = await fetch(base + '/api/asistente/capacidades/' + capacidadId + '/estado', {
      method: 'PATCH',
      headers: auth(0),
      body: JSON.stringify({ estado: 'pausada', motivo: 'La asamblea resolvió pausar la capacidad hasta revisar las fuentes.' }),
    });
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.estado).toBe('pausada');
    expect(body.data.motivo_visible).toContain('pausar');

    const sinMandato = await fetch(base + '/api/asistente/capacidades/' + capacidadId + '/estado', {
      method: 'PATCH',
      headers: auth(0),
      body: JSON.stringify({ estado: 'activa' }),
    });
    expect(sinMandato.status).toBe(400);

    const reactivar = await fetch(base + '/api/asistente/capacidades/' + capacidadId + '/estado', {
      method: 'PATCH',
      headers: auth(0),
      body: JSON.stringify({ estado: 'activa', mandato_asambleario: { resolucion_numero: MANDATO_NUEVO } }),
    });
    expect(reactivar.status).toBe(200);
  });

  it('evaluación semestral: aumenta_acogida=false → pausa SERVER-SIDE visible; una por semestre → 409', async () => {
    const res = await fetch(base + '/api/asistente/capacidades/' + capacidadId + '/evaluaciones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ periodo: '2026-S2', aumenta_acogida: false, nota: 'La acogida no aumentó: las consultas con citas bajaron y el nodo decide pausar la capacidad.' }),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.pausada_por_evaluacion).toBe(true);

    const dup = await fetch(base + '/api/asistente/capacidades/' + capacidadId + '/evaluaciones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ periodo: '2026-S2', aumenta_acogida: true, nota: 'Segunda evaluación del mismo semestre, debe ser rechazada por idempotencia.' }),
    });
    expect(dup.status).toBe(409);

    const get = await fetch(base + '/api/asistente/capacidades');
    expect(get.status).toBe(200);
    const gb = (await get.json()) as any;
    const fila = (gb.data.capacidades as any[]).find((c) => c.capacidad_id === capacidadId);
    expect(fila.estado).toBe('pausada');
    expect(fila.motivo_estado).toContain('no aumenta la acogida');
  });

  it('GET público honesto: regla y cautela visibles, sin hashes ni @test.local; gate M9-S4', async () => {
    const get = await fetch(base + '/api/asistente/capacidades');
    expect(get.status).toBe(200);
    const gb = (await get.json()) as any;
    const texto = JSON.stringify(gb);
    expect(gb.data.regla).toContain('MANDATO ASAMBLEARIO');
    expect(gb.data.cautela).toContain('acogida');
    expect(gb.data.auditoria_privacidad).toBeDefined();
    expect(texto).not.toContain('@test.local');
    expect(texto).not.toMatch(/[0-9a-f]{32}/);
  });

  it('sellos en events_raw sin PII: capacidad_registrada, capacidad_estado, evaluacion_registrada', async () => {
    const eventos = await prisma.events_raw.findMany({ where: { type: { startsWith: 'asistente.' } }, orderBy: { occurred_at: 'desc' }, take: 30 });
    const tipos = new Set(eventos.map((e: any) => e.type));
    expect(tipos.has('asistente.capacidad_registrada')).toBe(true);
    expect(tipos.has('asistente.capacidad_estado')).toBe(true);
    expect(tipos.has('asistente.evaluacion_registrada')).toBe(true);
    const texto = JSON.stringify(eventos.map((e: any) => e.payload));
    expect(texto).not.toContain('@test.local');
    expect(texto).not.toMatch(/[0-9a-f]{32}/);
  });
});

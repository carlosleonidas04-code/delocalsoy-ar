import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M8-S5 (#527, épica #459): lectura fácil +
// evaluación anti-adversarial semestral (ADR-078/081), extremo a extremo:
// - adaptación a lectura fácil (C3 LIC-02 / WCAG 2.2 AA) con referencia al
//   contenido, jamás copia (C15); idempotencia 409
// - evaluación anti-adversarial POR MÓDULO: alto_riesgo_eu_ai_act=false
//   LITERAL en contrato (declarar true → 400, evitado por construcción ADR-080);
//   anexo OWASP LLM Top 10 (ECO-10); monitoreo 5953-D-2026 declarado;
//   una por periodo+módulo → 409
// - 401 anónimo; anti-PII sin eco; GET público sin hashes ni @test.local;
//   gate M9-S4; sellos sin PII
//
// Requiere Postgres real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m8-s5-527';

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

describe.skipIf(!dbUp)('Asistente — lectura fácil + anti-adversarial (M8-S5 — #527, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  const tokens: string[] = [];
  const auth = (i: number) => ({ ...jsonHeaders, authorization: 'Bearer ' + tokens[i] });

  beforeAll(async () => {
    for (let idx = 0; idx < 3; idx += 1) {
      const email = 'm8s5-lf-' + idx + '-' + ts + '@test.local';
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

  const TEXTO_FACIL = 'El fondo de horas ayuda a las familias del nodo. Si necesita ayuda, puede pedir un turno en la asamblea. Nadie queda afuera por no poder reciprocar hoy. Esto es lectura fácil: frases cortas y palabras simples.';
  let adaptacionId = '';

  it('401 anónimo en escritura', async () => {
    const res = await fetch(base + '/api/lectura-facil/adaptaciones', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', contenido_ref: 'fuente-' + ts, texto_facil: TEXTO_FACIL }),
    });
    expect(res.status).toBe(401);
  });

  it('adaptación con PII → 400 SIN ECO', async () => {
    const res = await fetch(base + '/api/lectura-facil/adaptaciones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', contenido_ref: 'fuente-' + ts, texto_facil: 'Consultas al correo juan.perez@mail.com sobre el fondo de horas del nodo, con frases cortas y palabras simples para lectura fácil.' }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(JSON.stringify(body)).not.toContain('juan.perez@mail.com');
  });

  it('adaptación publicada con referencia al contenido; idempotencia → 409', async () => {
    const res = await fetch(base + '/api/lectura-facil/adaptaciones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', contenido_ref: 'fuente-' + ts, texto_facil: TEXTO_FACIL }),
    });
    expect(res.status).toBe(201);
    adaptacionId = ((await res.json()) as any).data.adaptacion_id;

    const dup = await fetch(base + '/api/lectura-facil/adaptaciones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', contenido_ref: 'fuente-' + ts, texto_facil: TEXTO_FACIL }),
    });
    expect(dup.status).toBe(409);
  });

  it('evaluación con alto_riesgo_eu_ai_act=true → 400 (evitado POR CONSTRUCCIÓN, ADR-080)', async () => {
    const res = await fetch(base + '/api/lectura-facil/evaluaciones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ periodo: '2026-S2', modulo: 'rag_consultas', riesgos: [ { riesgo: 'prompt_injection', resultado: 'mitigado' } ], alto_riesgo_eu_ai_act: true, monitoreo_5953d: 'vigilado', nota: 'Intento de declarar alto riesgo, debe rechazarse por contrato.' }),
    });
    expect(res.status).toBe(400);
  });

  it('evaluación anti-adversarial por módulo: acreditada; una por periodo+módulo → 409', async () => {
    const res = await fetch(base + '/api/lectura-facil/evaluaciones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ periodo: '2026-S2', modulo: 'rag_consultas', riesgos: [ { riesgo: 'prompt_injection', resultado: 'mitigado' }, { riesgo: 'fuga_datos', resultado: 'mitigado' }, { riesgo: 'alucinacion', resultado: 'mitigado' } ], alto_riesgo_eu_ai_act: false, monitoreo_5953d: 'vigilado', nota: 'Evaluación semestral del módulo de consultas: citas obligatorias y compuerta anti-PII mitigaron los riesgos revisados.' }),
    });
    expect(res.status).toBe(201);

    const dup = await fetch(base + '/api/lectura-facil/evaluaciones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ periodo: '2026-S2', modulo: 'rag_consultas', riesgos: [ { riesgo: 'prompt_injection', resultado: 'mitigado' } ], alto_riesgo_eu_ai_act: false, monitoreo_5953d: 'sin_cambios', nota: 'Segunda evaluación del mismo periodo y módulo, debe rechazarse por idempotencia.' }),
    });
    expect(dup.status).toBe(409);
  });

  it('GET público honesto: regla y cautela visibles, sin hashes ni @test.local; gate M9-S4', async () => {
    const get = await fetch(base + '/api/lectura-facil');
    expect(get.status).toBe(200);
    const gb = (await get.json()) as any;
    const texto = JSON.stringify(gb);
    expect(gb.data.regla).toContain('OWASP LLM Top 10');
    expect(gb.data.cautela).toContain('POR CONSTRUCCIÓN');
    expect(gb.data.auditoria_privacidad).toBeDefined();
    expect(texto).not.toContain('@test.local');
    expect(texto).not.toMatch(/[0-9a-f]{32}/);
    const fila = (gb.data.adaptaciones as any[]).find((a) => a.adaptacion_id === adaptacionId);
    expect(fila.texto_facil).toContain('lectura fácil');
    expect(gb.data.evaluaciones_antiadversariales.length).toBeGreaterThanOrEqual(1);
  });

  it('sellos en events_raw sin PII: adaptación publicada y evaluación anti-adversarial', async () => {
    const eventos = await prisma.events_raw.findMany({ where: { type: { startsWith: 'lectura_facil.' } }, orderBy: { occurred_at: 'desc' }, take: 30 });
    const tipos = new Set(eventos.map((e: any) => e.type));
    expect(tipos.has('lectura_facil.adaptacion_publicada')).toBe(true);
    expect(tipos.has('lectura_facil.evaluacion_antiadversarial')).toBe(true);
    const texto = JSON.stringify(eventos.map((e: any) => e.payload));
    expect(texto).not.toContain('@test.local');
    expect(texto).not.toMatch(/[0-9a-f]{32}/);
  });
});

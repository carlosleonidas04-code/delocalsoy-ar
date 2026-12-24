
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M8-S3 (#525, épica #459): respuestas_asistente
// (ADR-079), extremo a extremo:
// - respuesta sin cita → 400 (validador de salida A NIVEL CONTRATO)
// - cita a fuente inexistente → 400 (ancla verificada server-side)
// - abstención EXPLÍCITA: sin citas y con derivación visible al referente → 400 si falla
// - una salida por consulta → 409; humano responsable VISIBLE
// - consultas sin PII almacenada (compuerta server-side, sin eco)
// - 401 anónimo; GET público sin hashes ni @test.local; gate M9-S4; sellos sin PII
//
// Requiere Postgres real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m8-s3-525';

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

describe.skipIf(!dbUp)('Asistente — respuestas con grounding (M8-S3 — #525, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  const tokens: string[] = [];
  const auth = (i: number) => ({ ...jsonHeaders, authorization: 'Bearer ' + tokens[i] });

  beforeAll(async () => {
    for (let idx = 0; idx < 3; idx += 1) {
      const email = 'm8s3-resp-' + idx + '-' + ts + '@test.local';
      const reg = await fetch(base + '/api/auth/register', {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({ email, password: PASSWORD }),
      });
      expect(reg.status).toBe(201);
      await prisma.usuarios.update({ where: { email }, data: { rol: 'moderador' } });
      const login = await fetch(base + '/api/auth/login', {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({ email, password: PASSWORD }),
      });
      expect(login.status).toBe(200);
      tokens[idx] = ((await login.json()) as any).data.token as string;
    }
  }, 90000);

  let fuenteId = '';
  let consultaId = '';
  let consultaAbstencionId = '';

  it('preparación: fuente autorizada versionada (ancla del grounding)', async () => {
    // Ruta RAG única (ADR-080, separación ADR-085 de #1000): el catálogo vive en /api/asistente/fuentes.
    const res = await fetch(base + '/api/asistente/fuentes', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', dominio: 'documentos_institucionales', titulo: 'Reglamento del fondo de horas del nodo ' + ts, descripcion: 'Documento institucional que autoriza las respuestas del asistente sobre el fondo de horas con citas visibles.', version: 1 }),
    });
    expect(res.status).toBe(201);
    fuenteId = ((await res.json()) as any).data.fuente_id;
  });

  it('401 anónimo en escritura', async () => {
    const res = await fetch(base + '/api/asistente/consultas', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', pregunta: '¿Cómo funciona el fondo de horas del nodo?' }),
    });
    expect(res.status).toBe(401);
  });

  it('consulta con PII → 400 SIN ECO (sin PII almacenada)', async () => {
    const res = await fetch(base + '/api/asistente/consultas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', pregunta: 'Mi correo es juan.perez@mail.com, ¿cómo accedo al fondo?' }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(JSON.stringify(body)).not.toContain('juan.perez@mail.com');
  });

  it('consulta sin PII: registrada; idempotencia → 409', async () => {
    const res = await fetch(base + '/api/asistente/consultas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', pregunta: '¿Cómo funciona el fondo de horas del nodo?' }),
    });
    expect(res.status).toBe(201);
    consultaId = ((await res.json()) as any).data.consulta_id;

    const abstencion = await fetch(base + '/api/asistente/consultas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', pregunta: '¿Qué dice la normativa sobre un tema que el nodo todavía no autorizó?' }),
    });
    expect(abstencion.status).toBe(201);
    consultaAbstencionId = ((await abstencion.json()) as any).data.consulta_id;

    const dup = await fetch(base + '/api/asistente/consultas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', pregunta: '¿Cómo funciona el fondo de horas del nodo?' }),
    });
    expect(dup.status).toBe(409);
  });

  it('respuesta sin cita → 400 (validador de salida a nivel contrato, ADR-079)', async () => {
    const res = await fetch(base + '/api/asistente/consultas/' + consultaId + '/respuestas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ tipo: 'respuesta', texto: 'El fondo de horas funciona según el reglamento interno vigente del nodo.', responsable_humano: 'Referente del nodo' }),
    });
    expect(res.status).toBe(400);
  });

  it('cita a fuente inexistente → 400 (ancla verificada server-side)', async () => {
    const res = await fetch(base + '/api/asistente/consultas/' + consultaId + '/respuestas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ tipo: 'respuesta', texto: 'El fondo de horas funciona según el reglamento interno vigente del nodo.', citas: [ { fuente_id: 'noexiste12345', version: 1, fragmento_ref: 'art. 1' } ], responsable_humano: 'Referente del nodo' }),
    });
    expect(res.status).toBe(400);
  });

  it('abstención sin derivación al referente → 400; abstención con citas → 400', async () => {
    const sinDerivacion = await fetch(base + '/api/asistente/consultas/' + consultaAbstencionId + '/respuestas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ tipo: 'abstencion', texto: 'No hay contenido autorizado que responda esta consulta todavía.', responsable_humano: 'Referente del nodo' }),
    });
    expect(sinDerivacion.status).toBe(400);

    const conCitas = await fetch(base + '/api/asistente/consultas/' + consultaAbstencionId + '/respuestas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ tipo: 'abstencion', texto: 'No hay contenido autorizado que responda esta consulta todavía.', citas: [ { fuente_id: fuenteId, version: 1, fragmento_ref: 'art. 1' } ], derivacion_referente: 'Derivado al referente del nodo para revisión', responsable_humano: 'Referente del nodo' }),
    });
    expect(conCitas.status).toBe(400);
  });

  it('respuesta acreditada con cita abrible y responsable visible; una salida por consulta → 409', async () => {
    const res = await fetch(base + '/api/asistente/consultas/' + consultaId + '/respuestas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ tipo: 'respuesta', texto: 'El fondo de horas funciona según el reglamento interno vigente del nodo.', citas: [ { fuente_id: fuenteId, version: 1, fragmento_ref: 'art. 1' } ], responsable_humano: 'Referente del nodo' }),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.responsable_visible).toBe('Referente del nodo');

    const dup = await fetch(base + '/api/asistente/consultas/' + consultaId + '/respuestas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ tipo: 'abstencion', texto: 'Intento de segunda salida para la misma consulta, debe rechazarse.', derivacion_referente: 'Derivado al referente', responsable_humano: 'Referente del nodo' }),
    });
    expect(dup.status).toBe(409);
  });

  it('abstención explícita acreditada: derivación visible al referente', async () => {
    const res = await fetch(base + '/api/asistente/consultas/' + consultaAbstencionId + '/respuestas', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ tipo: 'abstencion', texto: 'No hay contenido autorizado que responda esta consulta todavía.', derivacion_referente: 'Derivado al referente del nodo para revisión', responsable_humano: 'Referente del nodo' }),
    });
    expect(res.status).toBe(201);
  });

  it('GET público honesto: regla e identidad de herramienta visibles, sin hashes ni @test.local; gate M9-S4', async () => {
    const get = await fetch(base + '/api/asistente/consultas');
    expect(get.status).toBe(200);
    const gb = (await get.json()) as any;
    const texto = JSON.stringify(gb);
    expect(gb.data.regla).toContain('ABSTENCIÓN EXPLÍCITA');
    expect(gb.data.identidad).toContain('HERRAMIENTA, no una persona');
    expect(gb.data.auditoria_privacidad).toBeDefined();
    expect(texto).not.toContain('@test.local');
    expect(texto).not.toMatch(/[0-9a-f]{32}/);
    const fila = (gb.data.consultas as any[]).find((c) => c.consulta_id === consultaId);
    expect(fila.salida.citas.length).toBe(1);
    expect(fila.salida.responsable_humano).toBe('Referente del nodo');
  });

  it('sellos en events_raw sin PII: consulta, respuesta acreditada y abstención declarada', async () => {
    const eventos = await prisma.events_raw.findMany({ where: { type: { startsWith: 'respuestas.' } }, orderBy: { occurred_at: 'desc' }, take: 30 });
    const tipos = new Set(eventos.map((e: any) => e.type));
    expect(tipos.has('respuestas.consulta_registrada')).toBe(true);
    expect(tipos.has('respuestas.respuesta_acreditada')).toBe(true);
    expect(tipos.has('respuestas.abstencion_declarada')).toBe(true);
    const texto = JSON.stringify(eventos.map((e: any) => e.payload));
    expect(texto).not.toContain('@test.local');
    expect(texto).not.toMatch(/[0-9a-f]{32}/);
  });
});

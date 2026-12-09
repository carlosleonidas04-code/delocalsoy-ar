import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M6-S4 (#516, épica #459): participaciones con
// DOBLE aceptación y evaluación bilateral, extremo a extremo:
// - doble aceptación: la organización acepta la postulación (M6-S1) y la
//   persona confirma → participación activa; SOLO quien se postuló confirma
//   (403); solo postulaciones aceptadas (409); idempotencia (409)
// - evaluación bilateral: una por rol (persona y organización); ajeno → 403;
//   duplicada por rol → 409
// - catálogo público k≥5 (ADR-069): con < 5 participantes → null +
//   insuficiente_datos, JAMÁS 0; sin filas por persona (Ley 25.326)
// - regla honesta: no sustituye empleo (Ley 25.855) ni tapa al Estado;
//   apoyos declarados para personas cuidadas o con discapacidad (C19/C13)
//
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m6-s4-516';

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

describe.skipIf(!dbUp)('Voluntariado — participaciones con doble aceptación (M6-S4 — #516, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  // 0 = organización; 1 = persona participante; 2 = persona ajena
  const tokens: string[] = ['', '', ''];

  beforeAll(async () => {
    for (let idx = 0; idx < 3; idx += 1) {
      const email = 'm6s4-part-' + idx + '-' + ts + '@test.local';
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

  let convocatoriaId = '';
  let postulacionId = '';
  let participacionId = '';

  it('doble aceptación: aceptada por la org + confirmada por la persona → participación activa', async () => {
    const alta = await fetch(base + '/api/voluntariado/convocatorias', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', organizacion_nombre: 'Centro de día ' + ts, titulo: 'Acompañamiento ' + ts, cupo: 3 }),
    });
    expect(alta.status).toBe(201);
    convocatoriaId = ((await alta.json()) as any).data.id;

    const abc = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/abc', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ version: 'L25.855-ABC-v1' }),
    });
    expect(abc.status).toBe(201);
    const post = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ acepto_base_comun: true }),
    });
    expect(post.status).toBe(201);
    postulacionId = ((await post.json()) as any).data.id;

    // sin aceptación de la organización aún → no se puede confirmar
    const temprana = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones/' + postulacionId + '/confirmacion', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({}),
    });
    expect(temprana.status).toBe(409);

    const acepta = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones/' + postulacionId, {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'aceptada' }),
    });
    expect(acepta.status).toBe(200);

    // ajena no confirma (403)
    const ajena = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones/' + postulacionId + '/confirmacion', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: JSON.stringify({}),
    });
    expect(ajena.status).toBe(403);

    // la persona confirma → participación activa
    const confirma = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones/' + postulacionId + '/confirmacion', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({}),
    });
    expect(confirma.status).toBe(201);
    const body = (await confirma.json()) as any;
    participacionId = body.data.id;
    expect(body.data.estado).toBe('activa');

    // idempotencia
    const duplicada = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones/' + postulacionId + '/confirmacion', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({}),
    });
    expect(duplicada.status).toBe(409);
  });

  it('evaluación bilateral: una por rol; ajeno 403; duplicada 409; sello sin PII', async () => {
    const evalua = (tokenIdx: number, rol: string) =>
      fetch(base + '/api/voluntariado/participaciones/' + participacionId + '/evaluacion', {
        method: 'PATCH',
        headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[tokenIdx] },
        body: JSON.stringify({ rol, valoracion: 'buena', comentario: 'Compartido en lenguaje llano sin datos personales' }),
      });

    expect((await evalua(2, 'persona')).status).toBe(403); // ajena no es la persona
    expect((await evalua(1, 'organizacion')).status).toBe(403); // la persona no evalúa como organización
    expect((await evalua(1, 'persona')).status).toBe(200);
    expect((await evalua(0, 'organizacion')).status).toBe(200);
    expect((await evalua(1, 'persona')).status).toBe(409); // ya evaluó como persona

    const eventos = await prisma.events_raw.findMany({ where: { type: 'voluntariado.participacion_evaluada' } });
    const crudo = JSON.stringify(eventos);
    expect(crudo).toContain('buena');
    expect(crudo).not.toContain('@test.local');
    expect(crudo).not.toContain('persona_hash');
  });

  it('catálogo público k≥5: < 5 participantes → null + insuficiente_datos, sin filas por persona', async () => {
    const res = await fetch(base + '/api/voluntariado/participaciones');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    const caucete = body.data.por_nodo.find((n: any) => n.nodo_key === 'caucete');
    expect(caucete).toBeDefined();
    expect(caucete.participantes_distintos).toBeLessThan(5);
    expect(caucete.insuficiente_datos).toBe(true);
    expect(caucete.activas).toBeNull();
    expect(caucete.evaluadas_persona).toBeNull();
    expect(body.data.regla).toContain('doble aceptación');
    expect(body.data.cautela).toContain('25.855');
    expect(body.data.cautela).toContain('listas de espera');
    const crudo = JSON.stringify(body);
    expect(crudo).not.toContain('persona_hash');
    expect(crudo).not.toContain('organizacion_hash');
  });
});

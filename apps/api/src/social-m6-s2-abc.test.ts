import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M6-S2 (#514, épica #459): ABC Ley 25.855 digital
// como consentimiento granular por convocatoria (ADR-071), extremo a extremo:
// - GET /abc público: texto versionado en lenguaje llano (C19; patrón DL-12)
// - 401 anónimo al registrar aceptación
// - sin aceptación versionada REGISTRADA no hay participación: la postulación
//   de M6-S1 queda bloqueada con 409 (refuerzo server-side)
// - aceptación con versión distinta de la vigente → 400 (a nivel contrato)
// - idempotencia: una aceptación por persona y convocatoria (409)
// - sello voluntariado.abc_aceptado en events_raw sin @test.local
//
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m6-s2-514';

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

describe.skipIf(!dbUp)('Voluntariado — ABC Ley 25.855 digital (M6-S2 — #514, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  // 0 = organización; 1..2 = personas
  const tokens: string[] = ['', '', ''];

  beforeAll(async () => {
    for (let idx = 0; idx < 3; idx += 1) {
      const email = 'm6s2-abc-' + idx + '-' + ts + '@test.local';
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

  it('GET /abc público: texto versionado, regla y cautela declaradas', async () => {
    const res = await fetch(base + '/api/voluntariado/abc');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.version).toBe('L25.855-ABC-v1');
    expect(body.data.texto).toContain('Acuerdo Básico Común');
    expect(body.data.texto).toContain('revocable');
    expect(body.data.regla).toContain('ADR-071');
    expect(body.data.cautela).toContain('25.326');
  });

  it('401 anónimo al registrar aceptación', async () => {
    const res = await fetch(base + '/api/voluntariado/convocatorias/xxx/abc', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ version: 'L25.855-ABC-v1' }),
    });
    expect(res.status).toBe(401);
  });

  it('flujo granular: sin aceptación registrada NO hay participación; versión errónea 400; registrada habilita la postulación', async () => {
    const alta = await fetch(base + '/api/voluntariado/convocatorias', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({
        nodo_key: 'caucete',
        organizacion_nombre: 'Mutual del barrio ' + ts,
        titulo: 'Acompañamiento comunitario ' + ts,
        cupo: 3,
      }),
    });
    expect(alta.status).toBe(201);
    convocatoriaId = ((await alta.json()) as any).data.id;

    // postulación SIN aceptación registrada → bloqueada (ADR-071, refuerzo server-side)
    const sinRegistro = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ acepto_base_comun: true }),
    });
    expect(sinRegistro.status).toBe(409);
    const err = (await sinRegistro.json()) as any;
    expect(err.error).toContain('no hay participación');

    // versión distinta de la vigente → 400 a nivel contrato
    const versionMala = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/abc', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ version: 'L25.855-ABC-v0' }),
    });
    expect(versionMala.status).toBe(400);

    // aceptación registrada → habilita la postulación
    const abc = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/abc', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ version: 'L25.855-ABC-v1' }),
    });
    expect(abc.status).toBe(201);
    const abcBody = (await abc.json()) as any;
    expect(abcBody.data.version).toBe('L25.855-ABC-v1');

    const abcDuplicada = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/abc', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ version: 'L25.855-ABC-v1' }),
    });
    expect(abcDuplicada.status).toBe(409);

    const postulacion = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ acepto_base_comun: true }),
    });
    expect(postulacion.status).toBe(201);
  });

  it('la aceptación es granular: otra convocatoria exige su propia aceptación', async () => {
    const alta = await fetch(base + '/api/voluntariado/convocatorias', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({
        nodo_key: 'caucete',
        organizacion_nombre: 'Mutual del barrio ' + ts,
        titulo: 'Huerta comunitaria ' + ts,
        cupo: 2,
      }),
    });
    expect(alta.status).toBe(201);
    const otraId = ((await alta.json()) as any).data.id;

    const postulacion = await fetch(base + '/api/voluntariado/convocatorias/' + otraId + '/postulaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ acepto_base_comun: true }),
    });
    expect(postulacion.status).toBe(409); // la aceptación de la otra convocatoria no alcanza
  });

  it('sello voluntariado.abc_aceptado en events_raw, sin PII', async () => {
    const eventos = await prisma.events_raw.findMany({ where: { type: 'voluntariado.abc_aceptado' } });
    const crudo = JSON.stringify(eventos);
    expect(crudo.includes(convocatoriaId), 'abc: n=' + eventos.length + ' presente=' + crudo.includes(convocatoriaId) + ' primeros3=' + eventos.slice(0, 3).map((e: any) => e.payload?.convocatoria_id).join(',')).toBe(true);
    expect(crudo).toContain('L25.855-ABC-v1');
    expect(crudo).not.toContain('@test.local');
    expect(crudo).not.toContain('persona_hash');
  });
});

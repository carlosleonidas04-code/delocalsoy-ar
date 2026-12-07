import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M5-S2 (#496, épica #459): apoyo_laboral —
// empleo con apoyo (patrón Ayho/ONCE, ADR-059), extremo a extremo:
// - nace VACÍA (R15): cobertura honesta
// - alta sin sesión → 401 (la escritura jamás es anónima)
// - alta → 201 'ofrecida' con revision_estado 'sin_revision' VISIBLE (R15:
//   null ≠ 0) + sello apoyo_laboral.ofrecida SIN PII; re-post → 409
// - anti-PII: puesto con email → 400 SIN eco (Ley 25.326/ADR-027)
// - empleador de tipo persona → 400 (ADR-041); actor inexistente → 404
// - preparador (extensión R9/D4): se autodeclara con sesión, acompaña y
//   NUNCA decide (estado por preparador → 403)
// - matriz cerrada: salto → 409; ciclo completo con con_apoyos_permanentes
//   como FINAL DIGNO; terminal → 409
// - revisión cada 30 días (espejo M4): ofrecida → 409; con apoyo activo →
//   vigente (titular y preparador); ajeno → 403
// - NO hay lectura individual ni catálogo público de inserciones
// - gate k≥5 ADR-069 en la cobertura (agregado sobre PERSONAS)
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m5-s2-496';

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
  await new Promise((resolve, reject) => {
    server.close((err: any) => {
      if (err) reject(err);
      else resolve(null);
    });
    if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
  });
});

describe.skipIf(!dbUp)('Apoyo laboral — empleo con apoyo (M5-S2 — #496, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  const tokens: string[] = ['', '', '', '', '', ''];

  beforeAll(async () => {
    for (let idx = 0; idx < 6; idx += 1) {
      const email = 'm5s2-apoyo-' + idx + '-' + ts + '@test.local';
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

  it('nace honesto: la cobertura responde 200 con nodos declarados (R15/DL-5)', async () => {
    const cob = await fetch(base + '/api/apoyo-laboral/cobertura');
    expect(cob.status).toBe(200);
    const body = (await cob.json()) as any;
    expect(Array.isArray(body.data.por_nodo)).toBe(true);
    expect(typeof body.data.insuficiente_datos).toBe('number');
  });

  it('alta sin sesión → 401 (la escritura jamás es anónima)', async () => {
    const anon = await fetch(base + '/api/apoyo-laboral', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', puesto: 'Auxiliar de panadería ' + ts }),
    });
    expect(anon.status).toBe(401);
  });

  it('alta → 201 ofrecida con sin_revision VISIBLE + sello SIN PII; re-post → 409 (idempotencia)', async () => {
    const payload = { nodo_key: 'caucete', puesto: 'Auxiliar de panadería ' + ts };
    const res = await fetch(base + '/api/apoyo-laboral', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify(payload),
    });
    expect(res.status).toBe(201);
    const body = (await res.json()) as any;
    expect(body.data.estado).toBe('ofrecida'); // nace ofrecida (R15)
    expect(body.data.revision_estado).toBe('sin_revision'); // visible, jamás maquillado (R15: null ≠ 0)
    expect(body.data).not.toHaveProperty('titular_hash');

    const sello = await prisma.events_raw.findFirst({
      where: { type: 'apoyo_laboral.ofrecida', payload: { path: ['insercion_id'], equals: body.data.id } },
    });
    expect(sello).not.toBeNull();
    expect(JSON.stringify(sello)).not.toContain('panadería'); // sello sin PII

    const res2 = await fetch(base + '/api/apoyo-laboral', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify(payload),
    });
    expect(res2.status).toBe(409);
  });

  it('anti-PII: puesto con email → 400 SIN eco (Ley 25.326/ADR-027)', async () => {
    const res = await fetch(base + '/api/apoyo-laboral', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', puesto: 'contacto rrhh@gmail.com' }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(JSON.stringify(body)).not.toContain('rrhh@gmail.com');
  });

  it('empleador de tipo persona → 400 (ADR-041); actor inexistente → 404', async () => {
    const persona = await fetch(base + '/api/actores-sociales', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ tipo: 'persona', nodo_key: 'caucete' }),
    });
    expect(persona.status).toBe(201);
    const personaId = ((await persona.json()) as any).data.id as string;
    const resPersona = await fetch(base + '/api/apoyo-laboral', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', puesto: 'Puesto con persona ' + ts, actor_social_id: personaId }),
    });
    expect(resPersona.status).toBe(400);
    const res404 = await fetch(base + '/api/apoyo-laboral', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', puesto: 'Puesto fantasma ' + ts, actor_social_id: 'noexiste000000000000000' }),
    });
    expect(res404.status).toBe(404);
  });

  it('preparador (R9/D4): se autodeclara con sesión + sello; repite → 409; ajeno → 403', async () => {
    const alta = await fetch(base + '/api/apoyo-laboral', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', puesto: 'Mozo de cafetería ' + ts }),
    });
    expect(alta.status).toBe(201);
    const insercionId = ((await alta.json()) as any).data.id as string;

    const ok = await fetch(base + '/api/apoyo-laboral/' + insercionId + '/preparador', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: '{}',
    });
    expect(ok.status).toBe(200);
    const sello = await prisma.events_raw.findFirst({
      where: { type: 'apoyo_laboral.preparador', payload: { path: ['insercion_id'], equals: insercionId } },
    });
    expect(sello).not.toBeNull();

    const repetido = await fetch(base + '/api/apoyo-laboral/' + insercionId + '/preparador', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: '{}',
    });
    expect(repetido.status).toBe(409);

    const ajeno = await fetch(base + '/api/apoyo-laboral/' + insercionId + '/preparador', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: '{}',
    });
    expect(ajeno.status).toBe(403); // solo titular o preparador actual
  });

  it('revisión (espejo M4): en ofrecida → 409; con apoyo activo → vigente (titular y preparador); ajeno → 403', async () => {
    const alta = await fetch(base + '/api/apoyo-laboral', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', subnodo_key: 'sj_caucete_zona_m5s2', puesto: 'Jardinero de vivero ' + ts }),
    });
    expect(alta.status).toBe(201);
    const insercionId = ((await alta.json()) as any).data.id as string;

    const sinApoyo = await fetch(base + '/api/apoyo-laboral/' + insercionId + '/revision', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: '{}',
    });
    expect(sinApoyo.status).toBe(409); // la revisión corre solo con apoyo activo

    // preparador acompaña la inserción
    await fetch(base + '/api/apoyo-laboral/' + insercionId + '/preparador', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: '{}',
    });
    // titular la mueve a en_prueba
    await fetch(base + '/api/apoyo-laboral/' + insercionId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'en_prueba' }),
    });

    const titular = await fetch(base + '/api/apoyo-laboral/' + insercionId + '/revision', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: '{}',
    });
    expect(titular.status).toBe(200);
    expect(((await titular.json()) as any).data.revision_estado).toBe('vigente');

    const preparador = await fetch(base + '/api/apoyo-laboral/' + insercionId + '/revision', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: '{}',
    });
    expect(preparador.status).toBe(200); // el preparador valida la revisión

    const ajeno = await fetch(base + '/api/apoyo-laboral/' + insercionId + '/revision', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: '{}',
    });
    expect(ajeno.status).toBe(403);

    const sello = await prisma.events_raw.findFirst({
      where: { type: 'apoyo_laboral.revision', payload: { path: ['insercion_id'], equals: insercionId } },
    });
    expect(sello).not.toBeNull();
  });

  it('matriz cerrada: ajeno → 403; preparador NUNCA decide → 403; salto → 409; ciclo completo con final digno; terminal → 409', async () => {
    const alta = await fetch(base + '/api/apoyo-laboral', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', subnodo_key: 'sj_caucete_zona_m5s2', puesto: 'Cocinero de comedor ' + ts }),
    });
    expect(alta.status).toBe(201);
    const insercionId = ((await alta.json()) as any).data.id as string;

    // el preparador acompaña pero NUNCA decide el estado (D4)
    await fetch(base + '/api/apoyo-laboral/' + insercionId + '/preparador', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: '{}',
    });
    const decidePreparador = await fetch(base + '/api/apoyo-laboral/' + insercionId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ estado: 'en_prueba' }),
    });
    expect(decidePreparador.status).toBe(403);

    const ajeno = await fetch(base + '/api/apoyo-laboral/' + insercionId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: JSON.stringify({ estado: 'en_prueba' }),
    });
    expect(ajeno.status).toBe(403);

    const salto = await fetch(base + '/api/apoyo-laboral/' + insercionId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'acompañada' }),
    });
    expect(salto.status).toBe(409); // ofrecida → acompañada no existe en la matriz

    const paso1 = await fetch(base + '/api/apoyo-laboral/' + insercionId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'en_prueba' }),
    });
    expect(paso1.status).toBe(200);

    const paso2 = await fetch(base + '/api/apoyo-laboral/' + insercionId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'acompañada' }),
    });
    expect(paso2.status).toBe(200);

    const digno = await fetch(base + '/api/apoyo-laboral/' + insercionId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'con_apoyos_permanentes' }),
    });
    expect(digno.status).toBe(200); // final digno: el apoyo se sostiene (R15)
    expect(((await digno.json()) as any).data.estado).toBe('con_apoyos_permanentes');

    const terminal = await fetch(base + '/api/apoyo-laboral/' + insercionId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'consolidada' }),
    });
    expect(terminal.status).toBe(409); // con_apoyos_permanentes es terminal

    const sello = await prisma.events_raw.findFirst({
      where: { type: 'apoyo_laboral.estado', payload: { path: ['insercion_id'], equals: insercionId } },
    });
    expect(sello).not.toBeNull();
  });

  it('NO hay lectura individual ni catálogo público de inserciones (Ley 25.326/ECO-1)', async () => {
    const catalogo = await fetch(base + '/api/apoyo-laboral');
    expect(catalogo.status).toBe(404);
    const individual = await fetch(base + '/api/apoyo-laboral/id-inexistente');
    expect(individual.status).toBe(404);
  });

  it('gate k≥5 ADR-069 (agregado sobre personas): nodo con ≥5 → por_estado visible; nodos con <5 → insuficiente', async () => {
    for (let idx = 2; idx < 6; idx += 1) {
      const alta = await fetch(base + '/api/apoyo-laboral', {
        method: 'POST',
        headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[idx] },
        body: JSON.stringify({ nodo_key: 'caucete', puesto: 'Puesto de prueba k5 ' + idx + '-' + ts }),
      });
      expect(alta.status, 'alta gate ' + idx).toBe(201);
      const insercionId = ((await alta.json()) as any).data.id as string;
      const paso = await fetch(base + '/api/apoyo-laboral/' + insercionId + '/estado', {
        method: 'PATCH',
        headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[idx] },
        body: JSON.stringify({ estado: 'en_prueba' }),
      });
      expect(paso.status, 'estado gate ' + idx).toBe(200);
    }

    const cob = await fetch(base + '/api/apoyo-laboral/cobertura');
    const body = (await cob.json()) as any;
    const caucete = body.data.por_nodo.find((n: any) => n.nodo_key === 'caucete');
    expect(caucete.inserciones).toBeGreaterThanOrEqual(5);
    expect(caucete.por_estado).not.toBeNull(); // pasó el gate k≥5
    expect(caucete.por_estado.en_prueba).toBeGreaterThanOrEqual(4);
    expect(caucete.por_estado.con_apoyos_permanentes).toBeGreaterThanOrEqual(1);
    expect(typeof caucete.revision_vencidas).toBe('number');
    expect(body.data.por_nodo.find((n: any) => n.nodo_key === 'capital').por_estado).toBeNull(); // insuficiente honesto (R15)
    expect(body.data.insuficiente_datos).toBeGreaterThanOrEqual(2); // capital + iglesia
  });
});

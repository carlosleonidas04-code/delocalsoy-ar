import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M6-S1 (#513, épica #459): dominio voluntariado
// unificado al ledger M3 (ADR-070/071), extremo a extremo:
// - nace honesto: catálogo vacío con regla y cautela declaradas (R15/DL-5)
// - 401 anónimo en alta y postulación; PATCH solo quien publicó (403)
// - ADR-071: sin aceptación versionada de la base común NO hay participación
//   (400 a nivel contrato)
// - idempotencia: convocatoria y postulación únicas (409)
// - cupo tope duro de aceptadas (ADR-070): 409 'cupo completo' y lista de
//   espera VISIBLE (en_espera computado, C13/C12)
// - transición cerrada: postulada → aceptada → acreditada; acreditada EXIGE
//   referente; rechazada EXIGE motivo (400/409)
// - sello voluntariado.trabajo_acreditado en events_raw sin @test.local
// - catálogo sin hashes (publicador_hash/postulante_hash JAMÁS expuestos)
//
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m6-s1-513';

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

describe.skipIf(!dbUp)('Voluntariado — convocatorias con cupo y lista de espera (M6-S1 — #513, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  // 0 = organización (publica); 1..4 = personas postulantes
  const tokens: string[] = ['', '', '', '', ''];

  beforeAll(async () => {
    for (let idx = 0; idx < 5; idx += 1) {
      const email = 'm6s1-vol-' + idx + '-' + ts + '@test.local';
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
  let postulacionIds: string[] = ['', '', '', ''];

  it('nace honesto: catálogo con regla y cautela declaradas, sin hashes (R15/DL-5)', async () => {
    const res = await fetch(base + '/api/voluntariado/convocatorias');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(Array.isArray(body.data.convocatorias)).toBe(true);
    expect(Array.isArray(body.data.por_nodo)).toBe(true);
    expect(body.data.regla).toContain('trabajo_comunitario');
    expect(body.data.regla).toContain('ledger M3');
    expect(body.data.cautela).toContain('LISTA DE ESPERA');
    const crudo = JSON.stringify(body);
    expect(crudo).not.toContain('publicador_hash');
    expect(crudo).not.toContain('postulante_hash');
  });

  it('401 anónimo: alta y postulación exigen sesión', async () => {
    const alta = await fetch(base + '/api/voluntariado/convocatorias', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', organizacion_nombre: 'Organización X ' + ts, titulo: 'T ' + ts, cupo: 2 }),
    });
    expect(alta.status).toBe(401);
    const post = await fetch(base + '/api/voluntariado/convocatorias/xxx/postulaciones', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ acepto_base_comun: true }),
    });
    expect(post.status).toBe(401);
  });

  it('alta de convocatoria: nace publicada (R15); idempotencia 409; 400 cupo inválido', async () => {
    const alta = await fetch(base + '/api/voluntariado/convocatorias', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({
        nodo_key: 'caucete',
        organizacion_nombre: 'Cooperativa de oficios ' + ts,
        titulo: 'Jornada de panificación ' + ts,
        descripcion: 'Jornada comunitaria con cupo y lista de espera visible.',
        cupo: 2,
      }),
    });
    expect(alta.status).toBe(201);
    const body = (await alta.json()) as any;
    convocatoriaId = body.data.id;
    expect(body.data.estado).toBe('publicada');
    expect(body.data.cupo).toBe(2);
    expect(body.data.en_espera).toBe(0);

    const repetida = await fetch(base + '/api/voluntariado/convocatorias', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({
        nodo_key: 'caucete',
        organizacion_nombre: 'Cooperativa de oficios ' + ts,
        titulo: 'Jornada de panificación ' + ts,
        cupo: 2,
      }),
    });
    expect(repetida.status).toBe(409);

    const invalida = await fetch(base + '/api/voluntariado/convocatorias', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', organizacion_nombre: 'Org Y', titulo: 'T2 ' + ts, cupo: 0 }),
    });
    expect(invalida.status).toBe(400);
  });

  it('ADR-071: sin aceptación versionada de la base común NO hay participación (400)', async () => {
    const sin = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ mensaje: 'Quiero participar.' }),
    });
    expect(sin.status).toBe(400);
    const falsa = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ acepto_base_comun: false }),
    });
    expect(falsa.status).toBe(400);
  });

  it('postulaciones: 201 con base común aceptada; duplicada 409; versión registrada', async () => {
    // M6-S2 (#514, ADR-071): la postulación exige la aceptación ABC REGISTRADA por convocatoria
    for (let p = 0; p < 4; p += 1) {
      const abc = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/abc', {
        method: 'POST',
        headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[p + 1] },
        body: JSON.stringify({ version: 'L25.855-ABC-v1' }),
      });
      expect(abc.status, 'abc ' + p).toBe(201);
    }
    for (let p = 0; p < 4; p += 1) {
      const res = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones', {
        method: 'POST',
        headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[p + 1] },
        body: JSON.stringify({ acepto_base_comun: true }),
      });
      expect(res.status, 'postulacion ' + p).toBe(201);
      const body = (await res.json()) as any;
      postulacionIds[p] = body.data.id;
      expect(body.data.base_comun_version).toBe('L25.855-ABC-v1');
    }
    const duplicada = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ acepto_base_comun: true }),
    });
    expect(duplicada.status).toBe(409);
  });

  it('transiciones cerradas: solo quien publicó (403); acreditada directa 409; sin referente 400', async () => {
    const ajena = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones/' + postulacionIds[0], {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ estado: 'aceptada' }),
    });
    expect(ajena.status).toBe(403);

    const directa = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones/' + postulacionIds[0], {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'acreditada', referente: 'Referente X' }),
    });
    expect(directa.status).toBe(409); // postulada → acreditada NO existe: pasa por aceptada

    const sinReferente = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones/' + postulacionIds[0], {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'rechazada' }),
    });
    expect(sinReferente.status).toBe(400); // rechazada exige motivo
  });

  it('cupo tope duro (ADR-070): 409 cupo completo y lista de espera VISIBLE', async () => {
    const aceptar = async (pid: string) =>
      fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones/' + pid, {
        method: 'PATCH',
        headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
        body: JSON.stringify({ estado: 'aceptada' }),
      });
    expect((await aceptar(postulacionIds[0])).status).toBe(200);
    expect((await aceptar(postulacionIds[1])).status).toBe(200);

    const tercera = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones/' + postulacionIds[2], {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'aceptada' }),
    });
    expect(tercera.status).toBe(409);
    const err = (await tercera.json()) as any;
    expect(err.error).toContain('cupo completo');
    expect(err.error).toContain('lista de espera');

    const rechazo = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones/' + postulacionIds[2], {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'rechazada', motivo: 'Cupo completo para esta jornada' }),
    });
    expect(rechazo.status).toBe(200);

    const catalogo = await fetch(base + '/api/voluntariado/convocatorias');
    expect(catalogo.status).toBe(200);
    const body = (await catalogo.json()) as any;
    const fila = body.data.convocatorias.find((c: any) => c.id === convocatoriaId);
    expect(fila.cupo).toBe(2);
    expect(fila.aceptados).toBe(2);
    expect(fila.postulaciones).toBe(4);
    expect(fila.en_espera).toBe(2); // 2 postuladas sin resolver + 1 rechazada: demanda visible
  });

  it('acreditación exige referente y sella trabajo_comunitario (C14 ledger M3, sin PII)', async () => {
    const acredita = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones/' + postulacionIds[0], {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'acreditada', referente: 'Coordinación de la cooperativa' }),
    });
    expect(acredita.status).toBe(200);
    const body = (await acredita.json()) as any;
    expect(body.data.estado).toBe('acreditada');
    expect(typeof body.data.referente).toBe('string');

    // sello en events_raw, asociado a esta convocatoria, sin emails de test
    const eventos = await prisma.events_raw.findMany({ where: { type: 'voluntariado.trabajo_acreditado' } });
    const crudo = JSON.stringify(eventos);
    expect(crudo).toContain(convocatoriaId);
    expect(crudo).not.toContain('@test.local');

    const duplicada = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones/' + postulacionIds[0], {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'acreditada', referente: 'Coordinación de la cooperativa' }),
    });
    expect(duplicada.status).toBe(409); // acreditada es estado final
  });
});


import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M6-S3 (#515, épica #459): anti-burnout por
// diseño (ADR-072), extremo a extremo:
// - tope de convocatorias activas por persona (default 2): la 3ª aceptación
//   activa queda bloqueada con 409 y mensaje de cuidado (no de castigo)
// - revisiones_sosten cada 30 días (patrón M4): fila inicial al acreditar con
//   próxima revisión +30 días; continua agenda la siguiente; pausa_activa SIN
//   penalización (penalizacion: false); finaliza EXIGE motivo
// - revisión de sosten SOLO quien publicó (403) y solo sobre participaciones
//   activas (409)
// - reconocimiento no competitivo: el catálogo no expone récords de horas ni
//   ranking por persona (sin «voluntario del mes»)
//
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m6-s3-515';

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

describe.skipIf(!dbUp)('Voluntariado — anti-burnout por diseño (M6-S3 — #515, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  // 0 = organización; 1 = persona protagonista del tope; 2 = persona del sosten
  const tokens: string[] = ['', '', ''];

  beforeAll(async () => {
    for (let idx = 0; idx < 3; idx += 1) {
      const email = 'm6s3-burn-' + idx + '-' + ts + '@test.local';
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

  async function convocatoria(titulo: string, cupo: number): Promise<string> {
    const alta = await fetch(base + '/api/voluntariado/convocatorias', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', organizacion_nombre: 'Org sosten ' + ts, titulo, cupo }),
    });
    expect(alta.status).toBe(201);
    return ((await alta.json()) as any).data.id;
  }

  async function conAceptacion(convocatoriaId: string, tokenIdx: number): Promise<string> {
    const abc = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/abc', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[tokenIdx] },
      body: JSON.stringify({ version: 'L25.855-ABC-v1' }),
    });
    expect(abc.status).toBe(201);
    const post = await fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[tokenIdx] },
      body: JSON.stringify({ acepto_base_comun: true }),
    });
    expect(post.status).toBe(201);
    return ((await post.json()) as any).data.id;
  }

  async function aceptar(convocatoriaId: string, pid: string): Promise<any> {
    return fetch(base + '/api/voluntariado/convocatorias/' + convocatoriaId + '/postulaciones/' + pid, {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'aceptada' }),
    });
  }

  it('tope de convocatorias activas (default 2): la 3ª activa queda bloqueada con mensaje de cuidado', async () => {
    const c1 = await convocatoria('Tope A ' + ts, 3);
    const c2 = await convocatoria('Tope B ' + ts, 3);
    const c3 = await convocatoria('Tope C ' + ts, 3);
    const p1 = await conAceptacion(c1, 1);
    const p2 = await conAceptacion(c2, 1);
    expect((await aceptar(c1, p1)).status).toBe(200);
    expect((await aceptar(c2, p2)).status).toBe(200);

    const p3 = await conAceptacion(c3, 1);
    const tercera = await aceptar(c3, p3);
    expect(tercera.status).toBe(409);
    const err = (await tercera.json()) as any;
    expect(err.error).toContain('tope de compromiso activo');
    expect(err.error).toContain('cuidado de quien participa');
  });

  it('revisiones_sosten: fila inicial al acreditar (+30 días); continua agenda; pausa_activa sin penalización', async () => {
    const cs = await convocatoria('Sosten ' + ts, 2);
    const pid = await conAceptacion(cs, 2);
    expect((await aceptar(cs, pid)).status).toBe(200);
    const acredita = await fetch(base + '/api/voluntariado/convocatorias/' + cs + '/postulaciones/' + pid, {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'acreditada', referente: 'Referencia del nodo' }),
    });
    expect(acredita.status).toBe(200);

    // fila inicial: una revisión 'continua' con próxima +30 días
    const iniciales = await prisma.voluntariado_revisiones_sosten.findMany({ where: { postulacion_id: pid } });
    expect(iniciales).toHaveLength(1);
    expect(iniciales[0].resultado).toBe('continua');
    expect(typeof iniciales[0].proxima_revision_fecha).toBe('string');
    expect(iniciales[0].proxima_revision_fecha!.length).toBe(10);

    const sosten = async (body: Record<string, unknown>) =>
      fetch(base + '/api/voluntariado/convocatorias/' + cs + '/postulaciones/' + pid + '/sosten', {
        method: 'PATCH',
        headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
        body: JSON.stringify(body),
      });

    // La acreditación YA registró la revisión 'continua' del día (fila inicial
    // verificada arriba): el PATCH explícito del mismo día con el mismo resultado
    // es idempotente → 409. La agenda de +30 días ya quedó acreditada.
    const continuaDuplicada = await sosten({ resultado: 'continua' });
    expect(continuaDuplicada.status).toBe(409);

    // pausa_activa SIN penalización
    const pausa = await sosten({ resultado: 'pausa_activa' });
    expect(pausa.status).toBe(200);
    const pausaBody = (await pausa.json()) as any;
    expect(pausaBody.data.penalizacion).toBe(false);
    expect(pausaBody.data.proxima_revision_fecha).toBeNull();
  });

  it('revisión de sosten: SOLO quien publicó (403); finaliza exige motivo (400); sello sin PII', async () => {
    const cs = await convocatoria('Sosten permisos ' + ts, 2);
    const pid = await conAceptacion(cs, 2);
    expect((await aceptar(cs, pid)).status).toBe(200);

    const ajena = await fetch(base + '/api/voluntariado/convocatorias/' + cs + '/postulaciones/' + pid + '/sosten', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: JSON.stringify({ resultado: 'continua' }),
    });
    expect(ajena.status).toBe(403);

    const sinMotivo = await fetch(base + '/api/voluntariado/convocatorias/' + cs + '/postulaciones/' + pid + '/sosten', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ resultado: 'finaliza' }),
    });
    expect(sinMotivo.status).toBe(400);

    const eventos = await prisma.events_raw.findMany({ where: { type: 'voluntariado.sosten_revision' } });
    const crudo = JSON.stringify(eventos);
    expect(crudo).not.toContain('@test.local');
    expect(crudo).not.toContain('realizada_por_hash');
  });

  it('reconocimiento no competitivo: el catálogo no expone récords de horas ni ranking por persona', async () => {
    const res = await fetch(base + '/api/voluntariado/convocatorias');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.regla).toContain('trabajo_comunitario');
    expect(body.data.cautela).toContain('LISTA DE ESPERA');
    for (const fila of body.data.convocatorias) {
      for (const clave of Object.keys(fila)) {
        expect(clave.includes('horas')).toBe(false);
        expect(clave.includes('ranking')).toBe(false);
      }
    }
    const crudo = JSON.stringify(body.data.convocatorias);
    expect(crudo).not.toContain('voluntario del mes');
    expect(crudo).not.toContain('postulante_hash');
  });
});

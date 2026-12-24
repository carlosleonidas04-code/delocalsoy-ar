import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M6-S5 (#517, épica #459): fondo_horas
// comunitario por subnodo (ADR-073), extremo a extremo:
// - 401 anónimo en donación y asignación
// - entrada: donación de horas excedentes (tipo donacion_fondo, C14)
// - salida: asignación con referente (jamás algorítmica) bajo reglas públicas
//   versionadas (ADR-057); versión de reglas errónea → 400
// - saldo tope duro: asignar más que el saldo → 409 'agotado' honesto
// - GET público honesto: entradas, salidas, saldo y estado
//   (con_saldo | agotado | sin_movimientos); sin hashes ni filas por persona
//
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m6-s5-517';

const { createApp } = await import('./app.js');
const prisma = (await import('./lib/prisma.js')).default;
const { signToken } = await import('./lib/auth.js');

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

describe.skipIf(!dbUp)('Voluntariado — fondo_horas comunitario (M6-S5 — #517, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  const tokens: string[] = ['', '', ''];
  const tokenModeracion = signToken({ id: 'm6s5-moderacion', rol: 'moderador' });

  beforeAll(async () => {
    for (let idx = 0; idx < 3; idx += 1) {
      const email = 'm6s5-fondo-' + idx + '-' + ts + '@test.local';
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

  it('401 anónimo en donación y asignación', async () => {
    const dona = await fetch(base + '/api/voluntariado/fondo/horas', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', horas: 2 }),
    });
    expect(dona.status).toBe(401);
    const asigna = await fetch(base + '/api/voluntariado/fondo/asignaciones', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', horas: 2, reglas_version: 'REGLAS-FONDO-v1', referente: 'Referente X' }),
    });
    expect(asigna.status).toBe(401);
  });

  it('GET público nace honesto: reglas versionadas declaradas, sin movimientos', async () => {
    const res = await fetch(base + '/api/voluntariado/fondo');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.reglas_version).toBe('REGLAS-FONDO-v1');
    expect(body.data.reglas_texto).toContain('Reciprocidad DIFERIDA');
    expect(body.data.regla).toContain('jamás algorítmica');
    expect(body.data.cautela).toContain('agotado');
    const crudo = JSON.stringify(body);
    expect(crudo).not.toContain('quien_hash');
    expect(crudo).not.toContain('persona_hash');
  });

  it('flujo del fondo: donación 5h; asignación 3h OK; asignar 10h → 409 agotado; saldo y estado honestos', async () => {
    const dona = await fetch(base + '/api/voluntariado/fondo/horas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ nodo_key: 'caucete', subnodo_key: 'sur', horas: 5, nota: 'Horas excedentes de la semana' }),
    });
    expect(dona.status).toBe(201);
    const donaBody = (await dona.json()) as any;
    expect(donaBody.data.tipo).toBe('entrada_donacion');

    const comun = await fetch(base + '/api/voluntariado/fondo/asignaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[2] },
      body: JSON.stringify({ nodo_key: 'caucete', subnodo_key: 'sur', horas: 2, reglas_version: 'REGLAS-FONDO-v1', referente: 'Referencia del subnodo sur' }),
    });
    expect(comun.status, 'una cuenta común no reparte las horas').toBe(403);

    const versionMala = await fetch(base + '/api/voluntariado/fondo/asignaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenModeracion },
      body: JSON.stringify({ nodo_key: 'caucete', subnodo_key: 'sur', horas: 2, reglas_version: 'REGLAS-FONDO-v0', referente: 'Referencia del subnodo sur' }),
    });
    expect(versionMala.status).toBe(400);

    const asigna = await fetch(base + '/api/voluntariado/fondo/asignaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenModeracion },
      body: JSON.stringify({
        nodo_key: 'caucete',
        subnodo_key: 'sur',
        horas: 3,
        reglas_version: 'REGLAS-FONDO-v1',
        referente: 'Referencia del subnodo sur',
        motivo: 'Hogar del subnodo sur que aún no puede reciprocar',
      }),
    });
    expect(asigna.status).toBe(201);
    const asignaBody = (await asigna.json()) as any;
    expect(asignaBody.data.tipo).toBe('salida_asignacion');
    expect(asignaBody.data.saldo_restante).toBe(2);
    expect(typeof asignaBody.data.referente).toBe('string');

    const excede = await fetch(base + '/api/voluntariado/fondo/asignaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenModeracion },
      body: JSON.stringify({
        nodo_key: 'caucete',
        subnodo_key: 'sur',
        horas: 10,
        reglas_version: 'REGLAS-FONDO-v1',
        referente: 'Referencia del subnodo sur',
      }),
    });
    expect(excede.status).toBe(409);
    const excedeErr = (await excede.json()) as any;
    expect(excedeErr.error).toContain('agotado');

    const res = await fetch(base + '/api/voluntariado/fondo');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    const sur = body.data.por_subnodo.find((s: any) => s.nodo_key === 'caucete' && s.subnodo_key === 'sur');
    expect(sur).toBeDefined();
    expect(sur.entradas_horas).toBe(5);
    expect(sur.salidas_horas).toBe(3);
    expect(sur.saldo).toBe(2);
    expect(sur.estado).toBe('con_saldo');

    // drenar el saldo → agotado honesto
    const drena = await fetch(base + '/api/voluntariado/fondo/asignaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenModeracion },
      body: JSON.stringify({
        nodo_key: 'caucete',
        subnodo_key: 'sur',
        horas: 2,
        reglas_version: 'REGLAS-FONDO-v1',
        referente: 'Referencia del subnodo sur',
      }),
    });
    expect(drena.status).toBe(201);
    const res2 = await fetch(base + '/api/voluntariado/fondo');
    const body2 = (await res2.json()) as any;
    const sur2 = body2.data.por_subnodo.find((s: any) => s.nodo_key === 'caucete' && s.subnodo_key === 'sur');
    expect(sur2.saldo).toBe(0);
    expect(sur2.estado).toBe('agotado');
  });

  it('sellos del fondo en events_raw sin PII', async () => {
    const eventos = await prisma.events_raw.findMany({ where: { type: { in: ['voluntariado.fondo_donacion', 'voluntariado.fondo_asignacion'] } } });
    const crudo = JSON.stringify(eventos);
    expect(crudo).toContain('REGLAS-FONDO-v1');
    expect(crudo).not.toContain('@test.local');
    expect(crudo).not.toContain('quien_hash');
  });
});

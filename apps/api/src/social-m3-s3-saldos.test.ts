import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M3-S3 (#497, épica #459): tiempo_saldos —
// saldo SIEMPRE derivado del ledger (nunca escritura directa), tope
// tope_saldo_max = 200 h aplicado en la emisión con rechazo visible (R15),
// una hora = una hora (ADR-054) y resumen público con compuerta k≥5
// (ADR-069: debajo, insuficiente_datos con null — null ≠ 0):
// - /saldos/mi-saldo sin sesión → 401; /saldos/resumen público → 200
// - saldo derivado punta a punta: acreditación suma, canje aceptado resta
//   al emisor y suma a la contraparte
// - tope: 8×24 h = 192 h ok; la novena emisión que excedería 200 h → 201
//   'rechazada' con motivo visible (fila append-only, jamás oculta)
// - resumen k≥5: nodo con ≥5 personas con saldo expone agregados; nodo con
//   <5 expone nulls honestos; jamás filas de personas
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m3-s3-497';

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

describe.skipIf(!dbUp)('Reciprocidad — tiempo_saldos derivado con tope (M3-S3 — #497, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  let tokenA = '';
  let tokenB = '';
  let tokenD = '';
  const tokensP: string[] = [];
  let vinculo1 = '';

  async function crearCuenta(prefijo: string): Promise<string> {
    const email = prefijo + '-' + ts + '-' + Math.random().toString(36).slice(2, 8) + '@test.local';
    const reg = await fetch(base + '/api/auth/register', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ email, password: PASSWORD }) });
    expect(reg.status, 'register ' + prefijo).toBe(201);
    const login = await fetch(base + '/api/auth/login', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ email, password: PASSWORD }) });
    expect(login.status, 'login ' + prefijo).toBe(200);
    return ((await login.json()) as any).data.token as string;
  }

  async function crearOfertaDemanda(prefijo: string): Promise<{ ofertaId: string; demandaId: string }> {
    const oferta = await prisma.cuidado_ofertas.create({
      data: {
        actor_social_id: 'm3s3ofertaref' + ts.toString(36) + prefijo + Math.random().toString(36).slice(2, 6),
        nodo_key: 'caucete',
        categoria: 'compania_y_participacion',
        modalidad: 'presencial',
        created_by_hash: 'm3s3' + prefijo + ts.toString(36),
        hash: 'm3s3oferta-' + prefijo + '-' + ts + '-' + Math.random().toString(36).slice(2, 8),
      },
    });
    const demanda = await prisma.cuidado_demandas.create({
      data: {
        nodo_key: 'caucete',
        categoria: 'compania_y_participacion',
        consentimiento_confirmado: true,
        created_by_hash: 'm3s3demanda' + ts.toString(36) + prefijo,
        hash: 'm3s3demanda-' + prefijo + '-' + ts + '-' + Math.random().toString(36).slice(2, 8),
      },
    });
    return { ofertaId: oferta.id, demandaId: demanda.id };
  }

  async function crearVinculoActivo(prefijo: string): Promise<string> {
    const par = await crearOfertaDemanda(prefijo);
    const res = await fetch(base + '/api/cuidados/vinculos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ oferta_id: par.ofertaId, demanda_id: par.demandaId }),
    });
    expect(res.status, 'propuesta vínculo ' + prefijo).toBe(201);
    const vinculoId = ((await res.json()) as any).data.id as string;
    const ok = await fetch(base + '/api/cuidados/vinculos/' + vinculoId + '/aceptacion', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenB },
      body: '{}',
    });
    expect(ok.status, 'aceptación ' + prefijo).toBe(200);
    return vinculoId;
  }

  async function acreditar(token: string, vinculoId: string, horas: number): Promise<any> {
    const res = await fetch(base + '/api/reciprocidad/acreditaciones', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + token },
      body: JSON.stringify({ nodo_key: 'caucete', actividad: 'cuidado_vinculo', actividad_ref: vinculoId, horas, evidencia: 'evidencia de acreditación m3s3' }),
    });
    expect(res.status).toBe(201);
    return ((await res.json()) as any).data;
  }

  async function miSaldo(token: string): Promise<any> {
    const res = await fetch(base + '/api/reciprocidad/saldos/mi-saldo', { headers: { authorization: 'Bearer ' + token } });
    expect(res.status).toBe(200);
    return ((await res.json()) as any).data;
  }

  beforeAll(async () => {
    tokenA = await crearCuenta('m3s3-a');
    tokenB = await crearCuenta('m3s3-b');
    tokenD = await crearCuenta('m3s3-d');
    for (let i = 1; i <= 5; i++) {
      tokensP.push(await crearCuenta('m3s3-p' + i));
    }
    vinculo1 = await crearVinculoActivo('v1');
  }, 60000);

  it('/saldos/mi-saldo sin sesión → 401; /saldos/resumen público → 200', async () => {
    const anon = await fetch(base + '/api/reciprocidad/saldos/mi-saldo');
    expect(anon.status).toBe(401);
    const pub = await fetch(base + '/api/reciprocidad/saldos/resumen');
    expect(pub.status).toBe(200);
  });

  it('saldo derivado punta a punta: acreditación suma, canje aceptado resta al emisor y suma a la contraparte (una hora = una hora)', async () => {
    const antes = await miSaldo(tokenA);
    expect(antes.horas_acreditadas).toBeGreaterThanOrEqual(0);
    const acreditacion = await acreditar(tokenA, vinculo1, 5);
    expect(acreditacion.estado).toBe('registrada');
    const despuesAcred = await miSaldo(tokenA);
    expect(despuesAcred.saldo).toBe(antes.saldo + 5);
    expect(despuesAcred.tope_saldo_max).toBe(200);
    expect(despuesAcred.excede_tope).toBe(false);
    const antesB = await miSaldo(tokenB);
    const prop = await fetch(base + '/api/reciprocidad/gastos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ nodo_key: 'caucete', tipo: 'canje', horas: 2, contraparte_id: 'no-interesa-el-id-crudo', motivo: 'canje saldo derivado m3s3 ' + ts }),
    });
    // contraparte_id debe ser un id real de usuario: usamos el id dentro del token B
    if (prop.status !== 201) {
      const payloadB = JSON.parse(Buffer.from(tokenB.split('.')[1], 'base64').toString('utf8'));
      const idB = String(payloadB.id ?? payloadB.sub ?? '');
      const prop2 = await fetch(base + '/api/reciprocidad/gastos', {
        method: 'POST',
        headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
        body: JSON.stringify({ nodo_key: 'caucete', tipo: 'canje', horas: 2, contraparte_id: idB, motivo: 'canje saldo derivado m3s3 ' + ts }),
      });
      expect(prop2.status).toBe(201);
      const gasto = ((await prop2.json()) as any).data;
      const ok = await fetch(base + '/api/reciprocidad/gastos/' + gasto.id + '/aceptar', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenB }, body: '{}' });
      expect(ok.status).toBe(200);
    } else {
      const gasto = ((await prop.json()) as any).data;
      const ok = await fetch(base + '/api/reciprocidad/gastos/' + gasto.id + '/aceptar', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenB }, body: '{}' });
      expect(ok.status).toBe(200);
    }
    const despuesA = await miSaldo(tokenA);
    expect(despuesA.saldo).toBe(despuesAcred.saldo - 2);
    const despuesB = await miSaldo(tokenB);
    expect(despuesB.saldo).toBe(antesB.saldo + 2);
    expect(despuesB.horas_recibidas).toBe(antesB.horas_recibidas + 2);
  });

  it('tope_saldo_max (200 h): 8×24 h = 192 h se acreditan; la emisión que excedería el tope → 201 rechazada con motivo VISIBLE (fila append-only, R15)', async () => {
    for (let i = 2; i <= 9; i++) {
      const v = await crearVinculoActivo('v' + i);
      const fila = await acreditar(tokenD, v, 24);
      expect(fila.estado).toBe('registrada');
    }
    const saldoD = await miSaldo(tokenD);
    expect(saldoD.saldo).toBe(192);
    expect(saldoD.excede_tope).toBe(false);
    const excedente = await acreditar(tokenD, vinculo1, 9);
    expect(excedente.estado).toBe('rechazada');
    expect(String(excedente.motivo_rechazo)).toContain('tope_saldo_max');
    const saldoFinal = await miSaldo(tokenD);
    expect(saldoFinal.saldo).toBe(192);
  });

  it('resumen público k≥5 (ADR-069): nodo con ≥5 personas con saldo expone agregados; nodo con <5 expone nulls honestos (null ≠ 0); jamás filas de personas', async () => {
    for (const tk of tokensP) {
      const fila = await acreditar(tk, vinculo1, 1);
      expect(fila.estado).toBe('registrada');
    }
    const res = await fetch(base + '/api/reciprocidad/saldos/resumen');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.tope_saldo_max).toBe(200);
    expect(Array.isArray(body.data.por_nodo)).toBe(true);
    const caucete = body.data.por_nodo.find((n: any) => n.nodo_key === 'caucete');
    expect(caucete).toBeDefined();
    expect(caucete.total_personas_saldo).toBeGreaterThanOrEqual(5);
    expect(caucete.insuficiente_datos).toBe(false);
    expect(caucete.saldo_total).not.toBeNull();
    for (const nodo of body.data.por_nodo) {
      if (nodo.total_personas_saldo < 5) {
        expect(nodo.insuficiente_datos).toBe(true);
        expect(nodo.saldo_total).toBeNull();
        expect(nodo.horas_acreditadas_total).toBeNull();
      }
    }
    // sin filas de personas: ninguna clave del payload es un pseudónimo/estructura por persona
    const crudo = JSON.stringify(body);
    expect(crudo.includes('titular_hash')).toBe(false);
    expect(crudo.includes('emisor_hash')).toBe(false);
  });
});

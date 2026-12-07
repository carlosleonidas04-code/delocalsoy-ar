import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M3-S2 (#498, épica #459): tiempo_gastos —
// canje/intercambio con doble aceptación + transferencia familiar con tope
// mensual por hogar (ADR-056), extremo a extremo:
// - sin sesión → 401 (la escritura jamás es anónima)
// - contrato: motivo < 8 → 400; tipo fuera del enum → 400; horas ≤ 0 → 400
// - gasto conmigo mismo → 400 (dos partes distintas)
// - transferencia sin hogares o con hogares inexistentes → 400
// - anti-PII: motivo con email → 400 SIN eco (Ley 25.326/ADR-027)
// - canje: A propone → sello gasto_propuesto; SOLO B acepta → gasto_aceptado;
//   aceptación por el emisor → 403; doble decisión → 409 (estado honesto)
// - rechazo por la contraparte con motivo visible + sello gasto_rechazado (R15)
// - tope mensual de transferencia familiar: exceder 20 h → 400 ADR-056
// - GET /gastos/mias (solo emisor/contraparte) y GET
//   /ledger/verificacion/gastos (cadena íntegra, sin filas de personas)
// Fixture de ESCRITURA en CAUCETE — capital READ-ONLY (patrón LIC-R2..R8).
// Requiere Postgres/PostGIS real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m3-s2-498';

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

function idDeToken(token: string): string {
  const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString('utf8'));
  return String(payload.id ?? payload.sub ?? '');
}

describe.skipIf(!dbUp)('Reciprocidad — tiempo_gastos: canje, intercambio y transferencia familiar (M3-S2 — #498, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  let tokenA = '';
  let tokenB = '';
  let tokenC = '';
  let idA = '';
  let idB = '';

  async function crearCuenta(prefijo: string): Promise<{ token: string; id: string }> {
    const email = prefijo + '-' + ts + '-' + Math.random().toString(36).slice(2, 8) + '@test.local';
    const reg = await fetch(base + '/api/auth/register', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ email, password: PASSWORD }) });
    expect(reg.status, 'register ' + prefijo).toBe(201);
    const login = await fetch(base + '/api/auth/login', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ email, password: PASSWORD }) });
    expect(login.status, 'login ' + prefijo).toBe(200);
    const token = ((await login.json()) as any).data.token as string;
    return { token, id: idDeToken(token) };
  }

  async function crearHogar(prefijo: string): Promise<string> {
    const fila = await prisma.hogares.create({
      data: {
        nodo_key: 'caucete',
        created_by_hash: prefijo + ts.toString(36),
        hash: 'm3s2hogar-' + prefijo + '-' + ts + '-' + Math.random().toString(36).slice(2, 8),
      },
    });
    return fila.id;
  }

  beforeAll(async () => {
    const a = await crearCuenta('m3s2-emisor');
    const b = await crearCuenta('m3s2-contraparte');
    const c = await crearCuenta('m3s2-tercero');
    tokenA = a.token;
    idA = a.id;
    tokenB = b.token;
    idB = b.id;
    tokenC = c.token;
  }, 30000);

  it('sin sesión → 401 (la escritura jamás es anónima); verificación de gastos es pública', async () => {
    const anon = await fetch(base + '/api/reciprocidad/gastos', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', tipo: 'canje', horas: 2, contraparte_id: 'alguien', motivo: 'motivo de prueba valido' }),
    });
    expect(anon.status).toBe(401);
    const mias = await fetch(base + '/api/reciprocidad/gastos/mias');
    expect(mias.status).toBe(401);
    const verif = await fetch(base + '/api/reciprocidad/ledger/verificacion/gastos');
    expect(verif.status).toBe(200);
  });

  it('contrato (ADR-056): motivo < 8 → 400; tipo fuera del enum → 400; horas ≤ 0 → 400; contraparte = emisor → 400', async () => {
    const base1 = { nodo_key: 'caucete', tipo: 'canje', horas: 2, contraparte_id: idB };
    const rMotivo = await fetch(base + '/api/reciprocidad/gastos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ ...base1, motivo: 'corto' }),
    });
    expect(rMotivo.status).toBe(400);
    const rTipo = await fetch(base + '/api/reciprocidad/gastos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ ...base1, tipo: 'regalo', motivo: 'motivo de prueba valido' }),
    });
    expect(rTipo.status).toBe(400);
    const rHoras = await fetch(base + '/api/reciprocidad/gastos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ ...base1, horas: 0, motivo: 'motivo de prueba valido' }),
    });
    expect(rHoras.status).toBe(400);
    const rMismo = await fetch(base + '/api/reciprocidad/gastos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ ...base1, contraparte_id: idA, motivo: 'motivo de prueba valido' }),
    });
    expect(rMismo.status).toBe(400);
  });

  it('transferencia_familiar sin hogares → 400; con hogares inexistentes → 400; canje con hogares → 400 (ADR-056)', async () => {
    const rSin = await fetch(base + '/api/reciprocidad/gastos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ nodo_key: 'caucete', tipo: 'transferencia_familiar', horas: 2, contraparte_id: idB, motivo: 'transferencia sin hogares' }),
    });
    expect(rSin.status).toBe(400);
    const rFantasma = await fetch(base + '/api/reciprocidad/gastos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ nodo_key: 'caucete', tipo: 'transferencia_familiar', horas: 2, contraparte_id: idB, hogar_origen_id: 'noexiste000000000000', hogar_destino_id: 'noexiste111111111111', motivo: 'transferencia fantasma' }),
    });
    expect(rFantasma.status).toBe(400);
    const rCanjeConHogar = await fetch(base + '/api/reciprocidad/gastos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ nodo_key: 'caucete', tipo: 'canje', horas: 2, contraparte_id: idB, hogar_origen_id: 'noexiste000000000000', hogar_destino_id: 'noexiste111111111111', motivo: 'canje no lleva hogares' }),
    });
    expect(rCanjeConHogar.status).toBe(400);
  });

  it('anti-PII: motivo con email → 400 SIN eco (Ley 25.326/ADR-027)', async () => {
    const res = await fetch(base + '/api/reciprocidad/gastos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ nodo_key: 'caucete', tipo: 'canje', horas: 1, contraparte_id: idB, motivo: 'coordinar en emisor-ejemplo@correo.com' }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(JSON.stringify(body)).not.toContain('emisor-ejemplo@correo.com');
  });

  it('canje punta a punta: A propone (sello gasto_propuesto sin motivo) → SOLO B acepta (sello gasto_aceptado); emisor no puede aceptar (403) ni doble decisión (409)', async () => {
    const motivo = 'canje panaderia por hora de contabilidad m3s2 ' + ts;
    const prop = await fetch(base + '/api/reciprocidad/gastos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ nodo_key: 'caucete', tipo: 'canje', horas: 3, contraparte_id: idB, motivo }),
    });
    expect(prop.status).toBe(201);
    const gasto = ((await prop.json()) as any).data;
    expect(gasto.estado).toBe('propuesta');
    expect(gasto.soy_emisor).toBe(true);
    const sello = await prisma.events_raw.findFirst({
      where: { type: 'reciprocidad.gasto_propuesto', payload: { path: ['gasto_id'], equals: gasto.id } },
    });
    expect(sello).not.toBeNull();
    expect(JSON.stringify(sello)).not.toContain(motivo);
    const aceptoEmisor = await fetch(base + '/api/reciprocidad/gastos/' + gasto.id + '/aceptar', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: '{}',
    });
    expect(aceptoEmisor.status).toBe(403);
    const acepto = await fetch(base + '/api/reciprocidad/gastos/' + gasto.id + '/aceptar', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenB },
      body: '{}',
    });
    expect(acepto.status).toBe(200);
    const decidido = ((await acepto.json()) as any).data;
    expect(decidido.estado).toBe('aceptada');
    expect(decidido.soy_emisor).toBe(false);
    const selloOk = await prisma.events_raw.findFirst({
      where: { type: 'reciprocidad.gasto_aceptado', payload: { path: ['gasto_id'], equals: gasto.id } },
    });
    expect(selloOk).not.toBeNull();
    const doble = await fetch(base + '/api/reciprocidad/gastos/' + gasto.id + '/aceptar', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenB },
      body: '{}',
    });
    expect(doble.status).toBe(409);
  });

  it('rechazo por la contraparte con motivo VISIBLE + sello gasto_rechazado (R15: el rechazo no se oculta)', async () => {
    const prop = await fetch(base + '/api/reciprocidad/gastos', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
      body: JSON.stringify({ nodo_key: 'caucete', tipo: 'intercambio', horas: 1, contraparte_id: idB, motivo: 'intercambio rechazado de prueba ' + ts }),
    });
    expect(prop.status).toBe(201);
    const gasto = ((await prop.json()) as any).data;
    const sinMotivo = await fetch(base + '/api/reciprocidad/gastos/' + gasto.id + '/rechazar', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenB },
      body: '{}',
    });
    expect(sinMotivo.status).toBe(400);
    const rechazo = await fetch(base + '/api/reciprocidad/gastos/' + gasto.id + '/rechazar', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenB },
      body: JSON.stringify({ motivo: 'no puedo esta semana' }),
    });
    expect(rechazo.status).toBe(200);
    const decidido = ((await rechazo.json()) as any).data;
    expect(decidido.estado).toBe('rechazada');
    expect(String(decidido.motivo_rechazo)).toContain('no puedo esta semana');
    const sello = await prisma.events_raw.findFirst({
      where: { type: 'reciprocidad.gasto_rechazado', payload: { path: ['gasto_id'], equals: gasto.id } },
    });
    expect(sello).not.toBeNull();
  });

  it('tope mensual de transferencia familiar: 12 h + 8 h ocupan el cupo; la quinta hora excedente → 400 ADR-056 (default propuesto, a ratificar con piloto)', async () => {
    const hogarOrigen = await crearHogar('orig');
    const hogarDestino = await crearHogar('dest');
    async function proponer(horas: number, motivo: string): Promise<Response> {
      return fetch(base + '/api/reciprocidad/gastos', {
        method: 'POST',
        headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenA },
        body: JSON.stringify({ nodo_key: 'caucete', tipo: 'transferencia_familiar', horas, contraparte_id: idB, hogar_origen_id: hogarOrigen, hogar_destino_id: hogarDestino, motivo }),
      });
    }
    const r12 = await proponer(12, 'transferencia doce horas ' + ts);
    expect(r12.status).toBe(201);
    const gasto12 = ((await r12.json()) as any).data;
    const ok12 = await fetch(base + '/api/reciprocidad/gastos/' + gasto12.id + '/aceptar', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenB }, body: '{}' });
    expect(ok12.status).toBe(200);
    const r8 = await proponer(8, 'transferencia ocho horas ' + ts);
    expect(r8.status).toBe(201);
    const gasto8 = ((await r8.json()) as any).data;
    const ok8 = await fetch(base + '/api/reciprocidad/gastos/' + gasto8.id + '/aceptar', { method: 'POST', headers: { ...jsonHeaders, authorization: 'Bearer ' + tokenB }, body: '{}' });
    expect(ok8.status).toBe(200);
    const r5 = await proponer(5, 'transferencia cinco horas ' + ts);
    expect(r5.status).toBe(400);
    const body = (await r5.json()) as any;
    expect(String(body.error)).toContain('ADR-056');
  });

  it('GET /gastos/mias — solo emisor y contraparte ven las filas; jamás un tercero (k-anonimato ADR-069)', async () => {
    const miasA = await fetch(base + '/api/reciprocidad/gastos/mias', { headers: { authorization: 'Bearer ' + tokenA } });
    expect(miasA.status).toBe(200);
    const bodyA = (await miasA.json()) as any;
    expect(bodyA.count).toBeGreaterThanOrEqual(3);
    const miasB = await fetch(base + '/api/reciprocidad/gastos/mias', { headers: { authorization: 'Bearer ' + tokenB } });
    const bodyB = (await miasB.json()) as any;
    expect(bodyB.count).toBeGreaterThanOrEqual(3);
    for (const fila of bodyB.data) {
      expect(fila.soy_emisor).toBe(false);
      expect(fila.contraparte_hash).toBeUndefined();
      expect(fila.emisor_hash).toBeUndefined();
    }
    const miasC = await fetch(base + '/api/reciprocidad/gastos/mias', { headers: { authorization: 'Bearer ' + tokenC } });
    const bodyC = (await miasC.json()) as any;
    expect(bodyC.count).toBe(0);
  });

  it('GET /ledger/verificacion/gastos — público: conteos honestos y cadena íntegra (hash chain ECO-9), sin filas de personas', async () => {
    const res = await fetch(base + '/api/reciprocidad/ledger/verificacion/gastos');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.total_filas).toBeGreaterThanOrEqual(4);
    expect(body.data.aceptadas).toBeGreaterThanOrEqual(2);
    expect(body.data.rechazadas).toBeGreaterThanOrEqual(1);
    expect(body.data.cadena_integra).toBe(true);
    expect(typeof body.data.ultimo_hash).toBe('string');
    const filas = (await prisma.tiempo_gastos.findMany({ orderBy: [{ created_at: 'asc' }, { id: 'asc' }] })) as Array<{ hash_previo: string | null; hash_propio: string }>;
    for (let i = 1; i < filas.length; i++) {
      expect(filas[i].hash_previo).toBe(filas[i - 1].hash_propio);
    }
  });
});

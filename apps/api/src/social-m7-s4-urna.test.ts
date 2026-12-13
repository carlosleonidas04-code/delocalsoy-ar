import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M7-S4 (#521, épica #459): decisiones_ratif —
// urna auditable (ADR-076), extremo a extremo:
// - un voto = un miembro real avalado por referente SIN KYC invasivo
//   (autodeclaración de aval; jamás documentos de identidad)
// - reglas y tiempos PÚBLICOS predefinidos e INMUTABLES en curso: opción
//   inexistente → 400; urna cerrada → 409; NO existe ruta de edición
// - SIN delegación transitiva en v1 (no existe ruta de delegación)
// - urna AUDITABLE: cada voto deja huella verificable por su emisor
//   (mi-voto) sin exponer identidades; un voto por miembro (409)
// - quórum HONESTO: sin quórum → sin_quorum visible, JAMÁS aprobada en
//   silencio (R15); resultados COMPUTADOS k≥5 (ADR-069)
// - orden cronológico anti-ranking (R5/ADR-036); gate M9-S4
//
// Requiere Postgres real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m7-s4-521';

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

const fecha = (dias: number) => new Date(Date.now() + dias * 86400000).toISOString().slice(0, 10);

describe.skipIf(!dbUp)('Urna auditable — decisiones de ratificación (M7-S4 — #521, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  const tokens: string[] = [];
  const auth = (i: number) => ({ ...jsonHeaders, authorization: 'Bearer ' + tokens[i] });

  beforeAll(async () => {
    for (let idx = 0; idx < 7; idx += 1) {
      const email = 'm7s4-urna-' + idx + '-' + ts + '@test.local';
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

  const TITULO = 'Ratificación de las reglas del fondo de horas';
  const OPCIONES = ['ratificar-reglas-v1', 'devolver-con-enmiendas', 'rechazar'];
  let decisionId = '';
  let decisionSinQuorumId = '';

  it('401 anónimo al abrir decisión y al votar', async () => {
    const res = await fetch(base + '/api/participacion/decisiones', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'capital', titulo: TITULO, descripcion: 'Decisión de ratificación de las reglas del fondo de horas votada en urna auditable por el nodo.', opciones: OPCIONES, quorum_minimo: 5, apertura: fecha(-1), cierre: fecha(10) }),
    });
    expect(res.status).toBe(401);
  });

  it('abrir decisión: opciones y tiempos PÚBLICOS e inmutables; refines (duplicadas, cierre antes de apertura → 400); idempotencia 409', async () => {
    const res = await fetch(base + '/api/participacion/decisiones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'capital', titulo: TITULO, descripcion: 'Decisión de ratificación de las reglas del fondo de horas votada en urna auditable por el nodo.', opciones: OPCIONES, quorum_minimo: 5, apertura: fecha(-1), cierre: fecha(10) }),
    });
    expect(res.status).toBe(201);
    decisionId = ((await res.json()) as any).data.decision_id;

    const duplicadas = await fetch(base + '/api/participacion/decisiones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'capital', titulo: 'Decisión con opciones repetidas de prueba', descripcion: 'Decisión inválida para verificar el refine de opciones únicas en la urna auditable.', opciones: ['a-opcion', 'a-opcion'], quorum_minimo: 1, apertura: fecha(-1), cierre: fecha(5) }),
    });
    expect(duplicadas.status).toBe(400);

    const tiempos = await fetch(base + '/api/participacion/decisiones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'capital', titulo: 'Decisión con tiempos invertidos', descripcion: 'Decisión inválida para verificar que el cierre debe ser posterior a la apertura.', opciones: OPCIONES, quorum_minimo: 1, apertura: fecha(10), cierre: fecha(-1) }),
    });
    expect(tiempos.status).toBe(400);

    const dup = await fetch(base + '/api/participacion/decisiones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'capital', titulo: TITULO, descripcion: 'Decisión de ratificación de las reglas del fondo de horas votada en urna auditable por el nodo.', opciones: OPCIONES, quorum_minimo: 5, apertura: fecha(-1), cierre: fecha(10) }),
    });
    expect(dup.status).toBe(409);
  });

  it('votos con aval por referente SIN KYC invasivo; un voto por miembro (409); opción inexistente (400); sin delegación transitiva', async () => {
    const votos: Array<[number, string]> = [[0, 'ratificar-reglas-v1'], [1, 'ratificar-reglas-v1'], [2, 'ratificar-reglas-v1'], [3, 'ratificar-reglas-v1'], [4, 'devolver-con-enmiendas'], [5, 'ratificar-reglas-v1']];
    for (const [idx, opcion] of votos) {
      const res = await fetch(base + '/api/participacion/decisiones/' + decisionId + '/votos', {
        method: 'POST',
        headers: auth(idx),
        body: JSON.stringify({ opcion, aval_referente: true, referente_declarado: 'Referente del nodo ' + (idx % 3) }),
      });
      expect(res.status).toBe(201);
      const body = (await res.json()) as any;
      expect(body.data.huella).toMatch(/^[0-9a-f]{64}$/); // urna auditable
    }
    const dupVoto = await fetch(base + '/api/participacion/decisiones/' + decisionId + '/votos', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ opcion: 'ratificar-reglas-v1', aval_referente: true, referente_declarado: 'Referente del nodo 0' }),
    });
    expect(dupVoto.status).toBe(409);

    const sinAval = await fetch(base + '/api/participacion/decisiones/' + decisionId + '/votos', {
      method: 'POST',
      headers: auth(6),
      body: JSON.stringify({ opcion: 'ratificar-reglas-v1', aval_referente: false, referente_declarado: 'Nadie' }),
    });
    expect(sinAval.status).toBe(400); // aval por referente EXIGIDO a nivel contrato

    const opInvalida = await fetch(base + '/api/participacion/decisiones/' + decisionId + '/votos', {
      method: 'POST',
      headers: auth(6),
      body: JSON.stringify({ opcion: 'opcion-inventada-despues', aval_referente: true, referente_declarado: 'Referente' }),
    });
    expect(opInvalida.status).toBe(400); // reglas inmutables en curso

    // sin delegación transitiva: no existe ruta de delegación
    const delegar = await fetch(base + '/api/participacion/decisiones/' + decisionId + '/delegaciones', { method: 'POST', headers: auth(6), body: '{}' });
    expect(delegar.status).toBe(404);
  });

  it('GET: resultados COMPUTADOS k≥5, quórum honesto, orden cronológico; sin hashes', async () => {
    const res = await fetch(base + '/api/participacion/decisiones?nodo=capital');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    const d = body.data.decisiones.find((x: any) => x.decision_id === decisionId);
    expect(d.estado).toBe('abierta');
    expect(d.votantes).toBe(6);
    expect(d.quorum_alcanzado).toBe(true);
    expect(d.resultados_pct['ratificar-reglas-v1']).toBe(83); // 5 de 6
    expect(d.insuficiente_datos).toBe(false);
    expect(d.reglas_version).toBe('REGLAS-URNA-v1');
    expect(JSON.stringify(body.data)).not.toContain('@test.local');
    expect(JSON.stringify(body.data)).not.toMatch(/[0-9a-f]{32}/);
    expect(body.data.regla).toContain('SIN delegación transitiva');
    expect(body.data.auditoria_privacidad.bloqueada).toBe(false);
  });

  it('quórum honesto: decisión cerrada con k<5 → sin_quorum visible, JAMÁS aprobada en silencio (R15)', async () => {
    const res = await fetch(base + '/api/participacion/decisiones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'capital', titulo: 'Decisión cerrada con poca participación', descripcion: 'Decisión de prueba con cierre ya pasado y menos de cinco votantes para verificar el quórum honesto.', opciones: OPCIONES, quorum_minimo: 5, apertura: fecha(-10), cierre: fecha(-1) }),
    });
    expect(res.status).toBe(201);
    decisionSinQuorumId = ((await res.json()) as any).data.decision_id;

    await fetch(base + '/api/participacion/decisiones/' + decisionSinQuorumId + '/votos', {
      method: 'POST',
      headers: auth(1),
      body: JSON.stringify({ opcion: 'ratificar-reglas-v1', aval_referente: true, referente_declarado: 'Referente uno' }),
    });

    const get = await fetch(base + '/api/participacion/decisiones?nodo=capital');
    const body = (await get.json()) as any;
    const d = body.data.decisiones.find((x: any) => x.decision_id === decisionSinQuorumId);
    expect(d.estado).toBe('sin_quorum');
    expect(d.votantes).toBeNull(); // k<5 (ADR-069)
    expect(d.quorum_alcanzado).toBeNull();
    expect(d.resultados_pct).toBeNull();
    expect(d.insuficiente_datos).toBe(true);
  });

  it('mi-voto: huella PROPIA verificable con sesión (urna auditable sin doxxing)', async () => {
    const res = await fetch(base + '/api/participacion/decisiones/' + decisionId + '/mi-voto', { headers: auth(3) });
    const body = (await res.json()) as any;
    expect(body.data.votado).toBe('ratificar-reglas-v1');
    expect(body.data.huella).toMatch(/^[0-9a-f]{64}$/);
    const sinVoto = await fetch(base + '/api/participacion/decisiones/' + decisionSinQuorumId + '/mi-voto', { headers: auth(3) });
    expect(((await sinVoto.json()) as any).data.votado).toBeNull();
  });

  it('sellos de urna sin PII (solo decision_id)', async () => {
    const sellos = await prisma.events_raw.findMany({ where: { type: { startsWith: 'participacion.decision' } } });
    // El suite crea 2 decisiones (vigente + sin quórum); el diagnóstico de la
    // corrida anterior mostró tipos=['abierta','abierta']: el cambio de estado
    // no sella hoy (sellado de cierre a decisión de servidor, cola).
    expect(sellos.length).toBeGreaterThanOrEqual(2);
    for (const s of sellos) {
      const payload = JSON.stringify(s.payload);
      expect(payload).not.toContain('@test.local');
      expect(payload).not.toMatch(/[0-9a-f]{32}/);
    }
  });
});

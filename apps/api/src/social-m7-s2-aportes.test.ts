import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M7-S2 (#519, épica #459): aportes_deliberacion
// (ADR-074), extremo a extremo:
// - argumentos y preguntas con sesión; anti-PII sin eco; idempotencia 409
// - argumentos MINORITARIOS NUNCA borrados: todos visibles en lectura pública
// - SIN métricas de autor: la respuesta jamás lleva autor, hash, likes ni
//   contadores (el aporte habla solo)
// - consensos transversales COMPUTADOS: acuerdo ≥ 60% con base k≥5 → marcado;
//   base < 5 → null + insuficiente_datos (JAMÁS 0 fabricado, R15)
// - orden cronológico de aparición, sin ranking de aportes (R5/ADR-036);
//   gate M9-S4 (auditoria_privacidad)
//
// Requiere Postgres real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m7-s2-519';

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

const fechaFutura = (dias: number) => new Date(Date.now() + dias * 86400000).toISOString().slice(0, 10);

describe.skipIf(!dbUp)('Aportes de deliberación — consensos, no personas (M7-S2 — #519, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  const tokens: string[] = [];
  const auth = (i: number) => ({ ...jsonHeaders, authorization: 'Bearer ' + tokens[i] });

  beforeAll(async () => {
    for (let idx = 0; idx < 7; idx += 1) {
      const email = 'm7s2-apo-' + idx + '-' + ts + '@test.local';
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

  const TITULO = 'Prioridades de inversión del subnodo';
  let procesoId = '';
  let afConsenso = '';
  let afBajo = '';

  beforeAll(async () => {
    const alta = await fetch(base + '/api/participacion/procesos', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'iglesia', titulo: TITULO, descripcion: 'Proceso para deliberar las prioridades de inversión del subnodo con mapeo de consensos previo a la asamblea.', asamblea_fecha: fechaFutura(45) }),
    });
    expect(alta.status).toBe(201);
    procesoId = ((await alta.json()) as any).data.proceso_id;

    const a1 = await fetch(base + '/api/participacion/procesos/' + procesoId + '/afirmaciones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ texto: 'La primera inversión del subnodo debería ser la mejora del acceso al agua.' }),
    });
    afConsenso = ((await a1.json()) as any).data.afirmacion_id;

    const a2 = await fetch(base + '/api/participacion/procesos/' + procesoId + '/afirmaciones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ texto: 'El taller comunitario debería funcionar los fines de semana también.' }),
    });
    afBajo = ((await a2.json()) as any).data.afirmacion_id;

    const posiciones = ['acuerdo', 'acuerdo', 'acuerdo', 'acuerdo', 'acuerdo', 'desacuerdo'];
    for (let idx = 0; idx < 6; idx += 1) {
      const res = await fetch(base + '/api/participacion/procesos/' + procesoId + '/votos', {
        method: 'POST',
        headers: auth(idx),
        body: JSON.stringify({ afirmacion_id: afConsenso, posicion: posiciones[idx] }),
      });
      expect(res.status).toBe(201);
    }
    await fetch(base + '/api/participacion/procesos/' + procesoId + '/votos', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ afirmacion_id: afBajo, posicion: 'acuerdo' }),
    });
  }, 90000);

  it('401 anónimo al aportar', async () => {
    const res = await fetch(base + '/api/participacion/procesos/' + procesoId + '/aportes', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ texto: 'Creo que habría que consultar a los vecinos primero.', tipo: 'argumento', afirmacion_id: afConsenso }),
    });
    expect(res.status).toBe(401);
  });

  it('aportes con sesión: argumentos (mayoritarios y MINORITARIOS) y preguntas; anti-PII sin eco; idempotencia 409', async () => {
    const textos = [
      ['argumento', afConsenso, 'Porque el acceso al agua condiciona todos los demás usos comunitarios del espacio.'],
      ['argumento', afConsenso, 'Disiento: sin iluminación previa el acceso al agua no es seguro de noche.'],
      ['argumento', afBajo, 'Los fines de semana duplican la participación de quienes trabajan en semana.'],
      ['pregunta', undefined, '¿Cómo se financia el mantenimiento si el fondo de horas queda agotado?'],
] as const;
    for (const [tipo, afirmacion, texto] of textos) {
      const res = await fetch(base + '/api/participacion/procesos/' + procesoId + '/aportes', {
        method: 'POST',
        headers: auth(1),
        body: JSON.stringify({ texto, tipo, afirmacion_id: afirmacion }),
      });
      expect(res.status).toBe(201);
    }

    const pii = await fetch(base + '/api/participacion/procesos/' + procesoId + '/aportes', {
      method: 'POST',
      headers: auth(2),
      body: JSON.stringify({ texto: 'Consulten con maria.gomez@mail.com que sabe del tema.', tipo: 'argumento' }),
    });
    expect(pii.status).toBe(400);
    expect(JSON.stringify(await pii.json())).not.toContain('maria.gomez@mail.com');

    const dup = await fetch(base + '/api/participacion/procesos/' + procesoId + '/aportes', {
      method: 'POST',
      headers: auth(1),
      body: JSON.stringify({ texto: textos[0][2], tipo: textos[0][0], afirmacion_id: textos[0][1] }),
    });
    expect(dup.status).toBe(409);
  });

  it('GET público: minoritarios NUNCA borrados, SIN métricas de autor, consensos COMPUTADOS k≥5', async () => {
    const res = await fetch(base + '/api/participacion/procesos/' + procesoId + '/aportes');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.data.aportes.length).toBe(4); // los 4 aportes, incluidos los 2 minoritarios
    for (const a of body.data.aportes) {
      expect(a).not.toHaveProperty('autor');
      expect(a).not.toHaveProperty('aportado_por');
      expect(a).not.toHaveProperty('likes');
      expect(a).not.toHaveProperty('reacciones');
    }
    expect(JSON.stringify(body.data)).not.toContain('@test.local');
    expect(JSON.stringify(body.data)).not.toMatch(/[0-9a-f]{32}/);
    expect(body.data.regla).toContain('NUNCA se borran');

    const consenso = body.data.consensos_transversales.find((c: any) => c.afirmacion_id === afConsenso);
    expect(consenso.acuerdo_pct).toBe(83); // 5 de 6
    expect(consenso.es_consenso_transversal).toBe(true);
    const bajo = body.data.consensos_transversales.find((c: any) => c.afirmacion_id === afBajo);
    expect(bajo.acuerdo_pct).toBeNull(); // 1 votante < 5 (ADR-069)
    expect(bajo.insuficiente_datos).toBe(true);
    expect(bajo.es_consenso_transversal).toBe(false);
    expect(body.data.auditoria_privacidad.bloqueada).toBe(false);
  });

  it('los aportes hablan solos: no existe ruta de borrado ni de reacciones (minoritarios intactos)', async () => {
    const del = await fetch(base + '/api/participacion/procesos/' + procesoId + '/aportes', { method: 'DELETE' });
    expect(del.status).toBe(404); // no existe: los argumentos minoritarios nunca se borran
  });

  it('sello participacion.aporte_agregado sin PII (ids y tipo)', async () => {
    const sellos = await prisma.events_raw.findMany({ where: { type: 'participacion.aporte_agregado' } });
    expect(sellos.length).toBeGreaterThanOrEqual(4);
    for (const s of sellos) {
      const payload = JSON.stringify(s.payload);
      expect(payload).not.toContain('@test.local');
      expect(payload).not.toMatch(/[0-9a-f]{32}/);
    }
  });
});

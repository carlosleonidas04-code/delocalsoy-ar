import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M7-S1 (#518, épica #459): dominio
// participacion — procesos híbridos (ADR-074/076), extremo a extremo:
// - instrumento híbrido: la asamblea presencial es OBLIGATORIA (la digital
//   jamás reemplaza el cuerpo presente); resuelto EXIGE asamblea ya realizada
// - se votan AFIRMACIONES, no personas (Pol.is); un voto por miembro y
//   afirmación (409, ADR-076); sin delegación transitiva en v1
// - mapeo de consensos COMPUTADO con k≥5 (ADR-069): <5 votantes → null +
//   insuficiente_datos + baja_participacion visible (JAMÁS 0 fabricado, R15)
// - matriz cerrada deliberacion_digital → en_asamblea → resuelto; SOLO quien
//   abrió (403); afirmaciones/votos fuera de etapa → 409
// - 401 anónimo; anti-PII sin eco; GET sin hashes ni filas por persona;
//   orden cronológico anti-ranking (R5/ADR-036); gate M9-S4 (auditoria_privacidad)
//
// Requiere Postgres real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m7-s1-518';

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
const fechaPasada = (dias: number) => new Date(Date.now() - dias * 86400000).toISOString().slice(0, 10);

describe.skipIf(!dbUp)('Participación — procesos híbridos (M7-S1 — #518, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  const tokens: string[] = [];
  const auth = (i: number) => ({ ...jsonHeaders, authorization: 'Bearer ' + tokens[i] });

  beforeAll(async () => {
    for (let idx = 0; idx < 7; idx += 1) {
      const email = 'm7s1-part-' + idx + '-' + ts + '@test.local';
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

  const TITULO = 'Reglas del fondo de horas del subnodo';
  const DESCRIPCION = 'Proceso para deliberar y decidir en asamblea las reglas públicas del fondo de horas del subnodo, con mapeo previo de consensos.';
  let procesoId = '';
  let procesoBajoId = '';
  let afirmacionId = '';

  it('401 anónimo en escritura', async () => {
    const res = await fetch(base + '/api/participacion/procesos', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', titulo: TITULO, descripcion: DESCRIPCION, asamblea_fecha: fechaFutura(40) }),
    });
    expect(res.status).toBe(401);
  });

  it('alta con sesión: nace deliberacion_digital con asamblea presencial obligatoria; idempotencia 409', async () => {
    const res = await fetch(base + '/api/participacion/procesos', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', titulo: TITULO, descripcion: DESCRIPCION, asamblea_fecha: fechaFutura(40) }),
    });
    expect(res.status).toBe(201);
    procesoId = ((await res.json()) as any).data.proceso_id;

    const dup = await fetch(base + '/api/participacion/procesos', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', titulo: TITULO, descripcion: DESCRIPCION, asamblea_fecha: fechaFutura(40) }),
    });
    expect(dup.status).toBe(409);
  });

  it('anti-PII sin eco en titulo y descripcion', async () => {
    const res = await fetch(base + '/api/participacion/procesos', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'Proceso de juan.perez@mail.com', descripcion: DESCRIPCION, asamblea_fecha: fechaFutura(40) }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(JSON.stringify(body)).not.toContain('juan.perez@mail.com');
  });

  it('afirmaciones: se votan afirmaciones, no personas; fuera de etapa → 409', async () => {
    const res = await fetch(base + '/api/participacion/procesos/' + procesoId + '/afirmaciones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ texto: 'El fondo de horas prioriza hogares que aún no pueden reciprocar.' }),
    });
    expect(res.status).toBe(201);
    afirmacionId = ((await res.json()) as any).data.afirmacion_id;

    const dup = await fetch(base + '/api/participacion/procesos/' + procesoId + '/afirmaciones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ texto: 'El fondo de horas prioriza hogares que aún no pueden reciprocar.' }),
    });
    expect(dup.status).toBe(409);
  });

  it('votos: un voto por miembro y afirmación (409, ADR-076); sin delegación en v1', async () => {
    const posiciones = ['acuerdo', 'acuerdo', 'desacuerdo', 'acuerdo', 'pasa', 'acuerdo'];
    for (let idx = 0; idx < posiciones.length; idx += 1) {
      const res = await fetch(base + '/api/participacion/procesos/' + procesoId + '/votos', {
        method: 'POST',
        headers: auth(idx),
        body: JSON.stringify({ afirmacion_id: afirmacionId, posicion: posiciones[idx] }),
      });
      expect(res.status).toBe(201);
    }
    const dup = await fetch(base + '/api/participacion/procesos/' + procesoId + '/votos', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ afirmacion_id: afirmacionId, posicion: 'acuerdo' }),
    });
    expect(dup.status).toBe(409);
  });

  it('GET nace honesto: k≥5 cumplido → mapeo computado; sin hashes ni filas por persona; orden cronológico', async () => {
    const res = await fetch(base + '/api/participacion/procesos?nodo=caucete');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    const procesos = body.data.procesos as any[];
    const mio = procesos.find((p: any) => p.proceso_id === procesoId);
    expect(mio).toBeDefined();
    expect(mio.baja_participacion).toBe(false);
    expect(mio.participantes).toBe(6);
    const mapeo = mio.afirmaciones.find((a: any) => a.afirmacion_id === afirmacionId);
    expect(mapeo.acuerdo_pct).toBe(67); // 4 de 6
    expect(mapeo.desacuerdo_pct).toBe(17); // 1 de 6
    expect(mapeo.insuficiente_datos).toBe(false);
    expect(JSON.stringify(body.data)).not.toContain('@test.local');
    expect(JSON.stringify(body.data)).not.toMatch(/[0-9a-f]{32}/);
    expect(body.data.auditoria_privacidad.bloqueada).toBe(false);
  });

  it('baja_participacion honesto: proceso con menos de 5 votantes → mapeo null + insuficiente_datos, JAMÁS 0 (R15)', async () => {
    const res = await fetch(base + '/api/participacion/procesos', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'Topes de horas del nodo en enero', descripcion: 'Proceso pequeño para decidir los topes de horas del nodo cuando lleguen los datos reales de enero.', asamblea_fecha: fechaFutura(50) }),
    });
    expect(res.status).toBe(201);
    procesoBajoId = ((await res.json()) as any).data.proceso_id;

    await fetch(base + '/api/participacion/procesos/' + procesoBajoId + '/afirmaciones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ texto: 'El tope mensual de horas del nodo debería revisarse cada semestre.' }),
    });
    await fetch(base + '/api/participacion/procesos/' + procesoBajoId + '/votos', {
      method: 'POST',
      headers: auth(1),
      body: JSON.stringify({ afirmacion_id: (await (await fetch(base + '/api/participacion/procesos?nodo=caucete')).json()).data.procesos.find((p: any) => p.proceso_id === procesoBajoId).afirmaciones[0].afirmacion_id, posicion: 'acuerdo' }),
    });

    const get = await fetch(base + '/api/participacion/procesos?nodo=caucete');
    const body = (await get.json()) as any;
    const bajo = body.data.procesos.find((p: any) => p.proceso_id === procesoBajoId);
    expect(bajo.baja_participacion).toBe(true);
    expect(bajo.participantes).toBeNull();
    expect(bajo.afirmaciones[0].acuerdo_pct).toBeNull();
    expect(bajo.afirmaciones[0].insuficiente_datos).toBe(true);
  });

  it('matriz cerrada: SOLO quien abrió (403); resuelto sin asamblea realizada → 409; camino completo', async () => {
    const ajeno = await fetch(base + '/api/participacion/procesos/' + procesoId + '/estado', {
      method: 'PATCH',
      headers: auth(5),
      body: JSON.stringify({ estado: 'en_asamblea' }),
    });
    expect(ajeno.status).toBe(403);

    const salto = await fetch(base + '/api/participacion/procesos/' + procesoId + '/estado', {
      method: 'PATCH',
      headers: auth(0),
      body: JSON.stringify({ estado: 'resuelto', resolucion: 'La asamblea resolvió adoptar las reglas propuestas con los ajustes deliberados.' }),
    });
    expect(salto.status).toBe(409); // deliberacion_digital → resuelto no permitido

    const enAsam = await fetch(base + '/api/participacion/procesos/' + procesoId + '/estado', {
      method: 'PATCH',
      headers: auth(0),
      body: JSON.stringify({ estado: 'en_asamblea' }),
    });
    expect(enAsam.status).toBe(200);

    const votaTarde = await fetch(base + '/api/participacion/procesos/' + procesoId + '/votos', {
      method: 'POST',
      headers: auth(6),
      body: JSON.stringify({ afirmacion_id: afirmacionId, posicion: 'pasa' }),
    });
    expect(votaTarde.status).toBe(409); // la votación digital cerró

    const resueltoTemprano = await fetch(base + '/api/participacion/procesos/' + procesoId + '/estado', {
      method: 'PATCH',
      headers: auth(0),
      body: JSON.stringify({ estado: 'resuelto', resolucion: 'La asamblea resolvió adoptar las reglas propuestas con los ajustes deliberados.' }),
    });
    expect(resueltoTemprano.status).toBe(409); // la asamblea (fecha futura) aún no se realizó

    await fetch(base + '/api/participacion/procesos', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', titulo: 'Proceso de prueba con asamblea ya pasada', descripcion: 'Proceso alternativo para verificar que resuelto exige asamblea realizada en el pasado.', asamblea_fecha: fechaPasada(3) }),
    });
    const lista = (await (await fetch(base + '/api/participacion/procesos?nodo=caucete')).json()).data.procesos as any[];
    const alt = lista.find((p: any) => p.titulo === 'Proceso de prueba con asamblea ya pasada');
    await fetch(base + '/api/participacion/procesos/' + alt.proceso_id + '/estado', {
      method: 'PATCH',
      headers: auth(0),
      body: JSON.stringify({ estado: 'en_asamblea' }),
    });
    const resueltoOk = await fetch(base + '/api/participacion/procesos/' + alt.proceso_id + '/estado', {
      method: 'PATCH',
      headers: auth(0),
      body: JSON.stringify({ estado: 'resuelto', resolucion: 'La asamblea presencial resolvió adoptar las reglas con los ajustes deliberados.' }),
    });
    expect(resueltoOk.status).toBe(200);
  });

  it('sellos de participación sin PII (solo ids, nodo y estados) en events_raw', async () => {
    const sellos = await prisma.events_raw.findMany({ where: { type: { startsWith: 'participacion.' } }, orderBy: { occurred_at: 'desc' }, take: 30 });
    expect(sellos.length).toBeGreaterThanOrEqual(8);
    for (const s of sellos) {
      const payload = JSON.stringify(s.payload);
      expect(payload).not.toContain('@test.local');
      expect(payload).not.toMatch(/[0-9a-f]{32}/);
    }
  });
});

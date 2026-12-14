
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M9-S3 (#510, épica #459): asamblea_metrica
// (ADR-068), extremo a extremo:
// - GET nace honesto: sin sesiones, regla y cautela declaradas (R15)
// - 401 anónimo; anti-PII en propuesta
// - la asamblea NO puede ser a menos de 30 días (propuestas visibles 30 días
//   antes, computado a nivel contrato → 400)
// - una sesión por nodo y año (idempotencia → 409)
// - matriz cerrada: resuelta desde propuestas_abiertas → 409; SOLO quien
//   abrió (403); resuelta EXIGE resolución numerada + versión de fórmula (400)
// - resolución numerada completa: deliberando → resuelta; días restantes
//   COMPUTADOS visibles en el catálogo público
//
// Requiere Postgres real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m9-s3-510';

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

const PROPUESTA = 'Revisión anual del Índice de Acogida: proponer ajustar el subindicador de cobertura cuando la asamblea cuente con datos reales del nodo.';
const fechaFutura = (dias: number) => new Date(Date.now() + dias * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

describe.skipIf(!dbUp)('Asamblea métrica — gobernanza asamblearia (M9-S3 — #510, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  const tokens: string[] = ['', ''];

  beforeAll(async () => {
    for (let idx = 0; idx < 2; idx += 1) {
      const email = 'm9s3-asam-' + idx + '-' + ts + '@test.local';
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
  }, 60000);

  let sesionId = '';

  it('GET nace honesto: sin sesiones, regla y cautela declaradas', async () => {
    const res = await fetch(base + '/api/visibilizacion/asambleas');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(Array.isArray(body.data.sesiones)).toBe(true);
    expect(body.data.regla).toContain('30 días');
    expect(body.data.regla).toContain('la DH ratifica');
    expect(body.data.cautela).toContain('honesto');
    const crudo = JSON.stringify(body);
    expect(crudo).not.toContain('abierta_por_hash');
  });

  it('401 anónimo y anti-PII en la propuesta', async () => {
    const anonimo = await fetch(base + '/api/visibilizacion/asambleas', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', anio: 2027, sesion_fecha: fechaFutura(40), propuesta: PROPUESTA }),
    });
    expect(anonimo.status).toBe(401);

    const conPii = await fetch(base + '/api/visibilizacion/asambleas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', anio: 2027, sesion_fecha: fechaFutura(40), propuesta: 'Contactar a María González al +54 9 2654 123456 sobre el índice.' }),
    });
    expect(conPii.status).toBe(400);
  });

  it('30 días de propuestas visibles: fecha demasiado próxima → 400 (a nivel contrato)', async () => {
    const res = await fetch(base + '/api/visibilizacion/asambleas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', anio: 2027, sesion_fecha: fechaFutura(10), propuesta: PROPUESTA }),
    });
    expect(res.status).toBe(400);
  });

  it('apertura válida: nace propuestas_abiertas; una sesión por nodo y año (409)', async () => {
    const alta = await fetch(base + '/api/visibilizacion/asambleas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', anio: 2027, sesion_fecha: fechaFutura(45), propuesta: PROPUESTA }),
    });
    expect(alta.status).toBe(201);
    const body = (await alta.json()) as any;
    sesionId = body.data.id;
    expect(body.data.estado).toBe('propuestas_abiertas');
    expect(body.data.dias_minimos_propuestas).toBe(30);

    const repetida = await fetch(base + '/api/visibilizacion/asambleas', {
      method: 'POST',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ nodo_key: 'caucete', anio: 2027, sesion_fecha: fechaFutura(60), propuesta: PROPUESTA }),
    });
    expect(repetida.status).toBe(409);
  });

  it('matriz cerrada: solo quien abrió (403); resolver directo → 409; resolver sin resolución numerada → 400', async () => {
    const ajena = await fetch(base + '/api/visibilizacion/asambleas/' + sesionId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[1] },
      body: JSON.stringify({ estado: 'deliberando' }),
    });
    expect(ajena.status).toBe(403);

    const directa = await fetch(base + '/api/visibilizacion/asambleas/' + sesionId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'resuelta', resolucion_numero: 'ASM-2027-001', formula_version: 'INDICE-V1.1', resolucion: 'Se ratifica ajustar cobertura con datos del nodo.' }),
    });
    expect(directa.status).toBe(409); // propuestas_abiertas → deliberando primero

    const aDeliberando = await fetch(base + '/api/visibilizacion/asambleas/' + sesionId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'deliberando' }),
    });
    expect(aDeliberando.status).toBe(200);

    const sinNumero = await fetch(base + '/api/visibilizacion/asambleas/' + sesionId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'resuelta', resolucion: 'Texto sin número ni versión.' }),
    });
    expect(sinNumero.status).toBe(400);
  });

  it('resolución numerada completa: resuelta con número, versión de fórmula y días computados visibles', async () => {
    const resuelta = await fetch(base + '/api/visibilizacion/asambleas/' + sesionId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'resuelta', resolucion_numero: 'ASM-2027-001', formula_version: 'INDICE-V1.1', resolucion: 'Se ratifica ajustar el subindicador de cobertura cuando haya datos reales; la comisión ejecuta.' }),
    });
    expect(resuelta.status).toBe(200);
    const body = (await resuelta.json()) as any;
    expect(body.data.estado).toBe('resuelta');
    expect(body.data.resolucion_numero).toBe('ASM-2027-001');
    expect(body.data.formula_version).toBe('INDICE-V1.1');

    const lista = await fetch(base + '/api/visibilizacion/asambleas');
    const dataAsambleas = ((await lista.json()) as any).data.sesiones;
    const fila = dataAsambleas.find((s: any) => s.id === sesionId) ?? null;
    const publicas = dataAsambleas;
    expect(publicas.length).toBeGreaterThanOrEqual(1);
    for (const s of publicas) {
      expect(typeof s.dias_para_sesion).toBe('number');
      expect(s.dias_para_sesion).toBeGreaterThanOrEqual(0);
    }

    // cerrada: ninguna transición desde resuelta
    const trasCierre = await fetch(base + '/api/visibilizacion/asambleas/' + sesionId + '/estado', {
      method: 'PATCH',
      headers: { ...jsonHeaders, authorization: 'Bearer ' + tokens[0] },
      body: JSON.stringify({ estado: 'deliberando' }),
    });
    expect(trasCierre.status).toBe(409);
  });

  it('sellos de asamblea en events_raw sin PII', async () => {
    const eventos = await prisma.events_raw.findMany({ where: { type: { in: ['asamblea.sesion_abierta', 'asamblea.sesion_estado'] } } });
    const crudo = JSON.stringify(eventos);
    expect(crudo).toContain('ASM-2027-001');
    expect(crudo).not.toContain('@test.local');
    expect(crudo).not.toContain('abierta_por_hash');
  });
});

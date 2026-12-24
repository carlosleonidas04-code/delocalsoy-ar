
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Plataforma Social León XIV — M8-S2 (#524, épica #459): fuentes_autorizadas
// del RAG único (C7), versionadas con stale VISIBLE (ADR-080, ADR-043),
// extremo a extremo:
// - alta con sesión; idempotencia (nodo+dominio+título) → 409
// - versión nueva debe ser MAYOR (409 si no); la anterior queda stale=true VISIBLE
// - GET público: version_vigente computado, stale visible, sin hashes ni @test.local
// - 401 anónimo; anti-PII sin eco; gate M9-S4 (auditoria_privacidad); sellos sin PII
//
// Requiere Postgres real (job test de CI); sin base el suite se salta.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-social-m8-s2-524';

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

describe.skipIf(!dbUp)('Asistente — fuentes_autorizadas versionadas (M8-S2 — #524, épica #459)', () => {
  const ts = Date.now();
  const jsonHeaders = { 'content-type': 'application/json' };
  const PASSWORD = 'contrasena-muy-secreta-8+chars';
  const tokens: string[] = [];
  const auth = (i: number) => ({ ...jsonHeaders, authorization: 'Bearer ' + tokens[i] });

  beforeAll(async () => {
    for (let idx = 0; idx < 3; idx += 1) {
      const email = 'm8s2-fuente-' + idx + '-' + ts + '@test.local';
      const reg = await fetch(base + '/api/auth/register', {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({ email, password: PASSWORD }),
      });
      expect(reg.status).toBe(201);
      await prisma.usuarios.update({ where: { email }, data: { rol: 'moderador' } });
      const login = await fetch(base + '/api/auth/login', {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({ email, password: PASSWORD }),
      });
      expect(login.status).toBe(200);
      tokens[idx] = ((await login.json()) as any).data.token as string;
    }
  }, 90000);

  const TITULO = 'Reglamento interno del nodo Caucete para consultas del asistente';
  const DESCRIPCION = 'Documento institucional del nodo que autoriza el contenido sobre el cual el asistente puede responder con citas visibles (C7).';
  let fuenteId = '';

  it('401 anónimo en escritura', async () => {
    const res = await fetch(base + '/api/asistente/fuentes', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ nodo_key: 'caucete', dominio: 'documentos_institucionales', titulo: TITULO, descripcion: DESCRIPCION, version: 1 }),
    });
    expect(res.status).toBe(401);
  });

  it('alta con sesión: versión inicial vigente; idempotencia → 409', async () => {
    const res = await fetch(base + '/api/asistente/fuentes', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', dominio: 'documentos_institucionales', titulo: TITULO, descripcion: DESCRIPCION, version: 1 }),
    });
    expect(res.status).toBe(201);
    fuenteId = ((await res.json()) as any).data.fuente_id;

    const dup = await fetch(base + '/api/asistente/fuentes', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', dominio: 'documentos_institucionales', titulo: TITULO, descripcion: DESCRIPCION, version: 1 }),
    });
    expect(dup.status).toBe(409);
  });

  it('anti-PII sin eco en titulo y descripcion', async () => {
    const res = await fetch(base + '/api/asistente/fuentes', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ nodo_key: 'caucete', dominio: 'normativa_vigente', titulo: 'Informe de juan.perez@mail.com sobre normativa', descripcion: DESCRIPCION, version: 1 }),
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as any;
    expect(JSON.stringify(body)).not.toContain('juan.perez@mail.com');
  });

  it('versión menor que la vigente → 400 por contrato (min 2); el 409 server se acredita con el reintento de la v2', async () => {
    const res = await fetch(base + '/api/asistente/fuentes/' + fuenteId + '/versiones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ version: 1, nota_cambio: 'Intento de reescribir la versión vigente, debe rechazarse.' }),
    });
    // FuenteVersionNuevaSchema exige version >= 2: el contrato rechaza ANTES
    // del chequeo server-side de "mayor que la vigente" (409, prueba siguiente).
    expect(res.status).toBe(400);
  });

  it('versión nueva mayor: la anterior queda stale=true VISIBLE', async () => {
    const res = await fetch(base + '/api/asistente/fuentes/' + fuenteId + '/versiones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ version: 2, nota_cambio: 'Se corrigen los alcances del reglamento tras la asamblea del nodo.' }),
    });
    expect(res.status).toBe(201);

    const get = await fetch(base + '/api/asistente/fuentes');
    expect(get.status).toBe(200);
    const gb = (await get.json()) as any;
    const fila = (gb.data.fuentes as any[]).find((f) => f.fuente_id === fuenteId);
    expect(fila.version_vigente).toBe(2);
    const v1 = (fila.versiones as any[]).find((v) => v.version === 1);
    expect(v1.stale).toBe(true);
    const v2 = (fila.versiones as any[]).find((v) => v.version === 2);
    expect(v2.stale).toBe(false);

    const reintento = await fetch(base + '/api/asistente/fuentes/' + fuenteId + '/versiones', {
      method: 'POST',
      headers: auth(0),
      body: JSON.stringify({ version: 2, nota_cambio: 'Reintento de la versión vigente: debe rechazarse (las superadas quedan stale, jamás se reescriben).' }),
    });
    expect(reintento.status).toBe(409);
  });

  it('GET público honesto: regla y cautela visibles, sin hashes ni @test.local; gate M9-S4', async () => {
    const get = await fetch(base + '/api/asistente/fuentes');
    expect(get.status).toBe(200);
    const gb = (await get.json()) as any;
    const texto = JSON.stringify(gb);
    expect(gb.data.regla).toContain('stale VISIBLE');
    expect(gb.data.cautela).toContain('NUNCA actor');
    expect(gb.data.auditoria_privacidad).toBeDefined();
    expect(texto).not.toContain('@test.local');
    expect(texto).not.toMatch(/[0-9a-f]{32}/);
  });

  it('sellos en events_raw sin PII: fuentes.registrada y fuentes.versionada', async () => {
    const eventos = await prisma.events_raw.findMany({ where: { type: { startsWith: 'fuentes.' } }, orderBy: { occurred_at: 'desc' }, take: 30 });
    const tipos = new Set(eventos.map((e: any) => e.type));
    expect(tipos.has('fuentes.registrada')).toBe(true);
    expect(tipos.has('fuentes.versionada')).toBe(true);
    const texto = JSON.stringify(eventos.map((e: any) => e.payload));
    expect(texto).not.toContain('@test.local');
    expect(texto).not.toMatch(/[0-9a-f]{32}/);
  });
});

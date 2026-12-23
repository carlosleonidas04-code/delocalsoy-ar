import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// WP-1.3 lote 6 (Decisión y Señal): si el sello falla, no queda nada escrito.
// Antes de migrar, el portafolio recién creado quedaba vacío y la sesión de
// asamblea quedaba sin sello. La falla se provoca con un disparador que
// rechaza solo los sellos de esta prueba, contra Postgres real; sin base
// alcanzable la suite se salta (R5).
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-lote6-con-mas-de-32-chars-000';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { seudonimo } = await import('./nucleo/index.js');

const dbUp = await prisma
  .$queryRaw`SELECT 1`
  .then(() => true)
  .catch(() => false);

const ANIO = 2039;
const DISPARADOR = 'prueba_lote6_sello_falla';

describe.skipIf(!dbUp)('WP-1.3 lote 6: sin sello no queda nada escrito (R4/R15)', () => {
  let server: any;
  let base = '';
  let headers: Record<string, string> = {};
  let usuarioId = '';

  beforeAll(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    base = 'http://127.0.0.1:' + server.address().port;
    const json = { 'content-type': 'application/json' };
    const cuenta = JSON.stringify({ email: 'lote6-' + Date.now() + '@example.test', password: 'contrasena-muy-secreta-8+chars' });
    const alta = await fetch(base + '/api/auth/register', { method: 'POST', headers: json, body: cuenta });
    expect(alta.status).toBe(201);
    usuarioId = ((await alta.json()) as any).data.id;
    const login = await fetch(base + '/api/auth/login', { method: 'POST', headers: json, body: cuenta });
    expect(login.status).toBe(200);
    headers = { ...json, authorization: 'Bearer ' + ((await login.json()) as any).data.token };

    await prisma.$executeRawUnsafe(
      'CREATE OR REPLACE FUNCTION ' + DISPARADOR + '() RETURNS trigger AS $f$ BEGIN ' +
        "IF NEW.payload->>'created_by_hash' = '" + seudonimo(usuarioId) + "' " +
        "OR (NEW.type = 'asamblea.sesion_abierta' AND NEW.payload->>'anio' = '" + ANIO + "') " +
        "THEN RAISE EXCEPTION 'sello rechazado por la prueba'; END IF; RETURN NEW; END $f$ LANGUAGE plpgsql",
    );
    await prisma.$executeRawUnsafe(
      'CREATE TRIGGER ' + DISPARADOR + ' BEFORE INSERT ON events_raw FOR EACH ROW EXECUTE FUNCTION ' + DISPARADOR + '()',
    );
  }, 60_000);

  afterAll(async () => {
    await prisma.$executeRawUnsafe('DROP FUNCTION IF EXISTS ' + DISPARADOR + '() CASCADE');
    await new Promise((resolve) => {
      server.close(() => resolve(null));
      server.closeAllConnections?.();
    });
  });

  it('portafolio: la primera evidencia sin sello no deja un portafolio vacío', async () => {
    const res = await fetch(base + '/api/portafolios/mios/evidencias', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        tipo: 'externo',
        ref_tipo: 'externo',
        titulo: 'evidencia sin sello',
        procedencia: { fuente_key: 'fuente_lote6', source_ref: 'ref-1', fecha_corte: '2026-12-01' },
      }),
    });
    expect(res.status).toBe(500);
    expect(await prisma.portafolios.count({ where: { usuario_id: usuarioId } })).toBe(0);
    expect(await prisma.portafolio_evidencias.count({ where: { created_by_hash: seudonimo(usuarioId) } })).toBe(0);
  });

  it('asamblea: la sesión sin sello no queda abierta', async () => {
    const res = await fetch(base + '/api/visibilizacion/asambleas', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        nodo_key: 'iglesia',
        anio: ANIO,
        sesion_fecha: new Date(Date.now() + 40 * 86_400_000).toISOString().slice(0, 10),
        propuesta: 'Revisión anual del Índice de Acogida: proponer un ajuste cuando la asamblea cuente con datos reales del nodo.',
      }),
    });
    expect(res.status).toBe(500);
    expect(await prisma.asamblea_metrica_sesiones.count({ where: { nodo_key: 'iglesia', anio: ANIO } })).toBe(0);
  });
});

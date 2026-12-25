import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { seudonimo } from './nucleo/index.js';

// Ley 25.326 / ADR-027: sin sesión no se puede saber qué cargó cada persona.
// Una cuenta nueva reporta en dos departamentos y carga un activo con su
// producto y una oportunidad con su conexión; después se recorre toda lectura
// GET documentada en openapi.json buscando su seudónimo, su id y su email.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = process.env.JWT_SECRET ?? 'clave-de-prueba-lecturas-publicas-sin-seudonimo';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const dbUp = await prisma
  .$queryRaw`SELECT 1`
  .then(() => true)
  .catch(() => false);

const RUTAS = Object.entries(
  JSON.parse(readFileSync(new URL('../../../docs/api/openapi.json', import.meta.url), 'utf8')).paths as Record<string, object>
)
  .filter(([, metodos]) => 'get' in metodos)
  .map(([ruta]) => ruta);

let server: any;
let base = '';

beforeAll(async () => {
  server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
});

afterAll(async () => {
  await new Promise((resolve) => {
    server.close(resolve);
    server.closeAllConnections?.();
  });
});

describe.skipIf(!dbUp)('una lectura sin sesión no dice quién cargó cada cosa', () => {
  const marca = Date.now();
  const email = `lecturas-${marca}@example.test`;
  const ids: string[] = [];
  let usuario = '';
  let token = '';

  async function cargar(ruta: string, cuerpo: object): Promise<any> {
    const res = await fetch(base + ruta, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) },
      body: JSON.stringify(cuerpo),
    });
    const body: any = await res.json();
    expect(res.ok, ruta + ' ' + JSON.stringify(body)).toBe(true);
    return body.data;
  }

  beforeAll(async () => {
    const cuenta = { email, password: 'contrasena-larga-de-prueba-8' };
    usuario = (await cargar('/api/auth/register', cuenta)).id;
    token = (await cargar('/api/auth/login', cuenta)).token;
    const reporte = { categoria: 'insufficient_lighting', descripcion: 'Farola apagada, prueba ' + marca };
    ids.push((await cargar('/api/reportes', { ...reporte, nodo_key: 'capital', lat: -31.5375, lng: -68.5364 })).id);
    ids.push((await cargar('/api/reportes', { ...reporte, nodo_key: 'caucete', lat: -31.6519, lng: -68.2811 })).id);
    const activo = await cargar('/api/activos', {
      tipo: 'inmueble', titulo: 'Galpón de prueba ' + marca, nodo_key: 'capital', lat: -31.5375, lng: -68.5364,
    });
    const producto = await cargar(`/api/activos/${activo.id}/productos`, {
      slug: 'producto-' + marca, nombre: 'Dulce de prueba', categoria: 'dulces', temporada_meses: [3],
    });
    const oportunidad = await cargar('/api/oportunidades', {
      tipo: 'human_capacity', titulo: 'Taller de prueba ' + marca, descripcion: 'Un vecino ofrece un taller de carpintería', nodo_key: 'capital',
      evidencia: { evidence_type: 'community_input', descripcion: 'Surgió en la reunión vecinal del mes' },
      actores: [{ role: 'proposer', consent_confirmed: true }], tags: ['oficios'],
    });
    await cargar(`/api/oportunidades/${oportunidad.id}/conexiones`, {
      actor_origen: { role: 'provider', consent_confirmed: true }, actor_destino: { role: 'beneficiary', consent_confirmed: true },
      tipo_vinculo: 'oferta', consentimiento_confirmado: true,
    });
    // Recién validada se publica: así la recorrida lee la lista y la ficha con su conexión.
    await prisma.oportunidades.update({ where: { id: oportunidad.id }, data: { estado: 'validated' } });
    ids.push(activo.id, producto.id, oportunidad.id);
  });

  it('ninguna ruta GET de openapi.json trae el seudónimo, el id ni el email de la cuenta', async () => {
    const urls = RUTAS.flatMap((ruta) => {
      const conNodo = ruta.replace(/\{(key|nodo)\}/, 'capital');
      return /\{\w+\}/.test(conNodo) ? ids.map((id) => conNodo.replace(/\{\w+\}/, id)) : [conNodo];
    });
    const conPersona: string[] = [];
    const sinRespuesta: string[] = [];
    let leidas = 0;
    await Promise.all(
      urls.map(async (url) => {
        const res = await fetch(base + url, { signal: AbortSignal.timeout(10_000) }).catch(() => null);
        const texto = await res?.text().catch(() => null);
        if (!res || texto == null) {
          sinRespuesta.push(url);
          return;
        }
        if (res.ok) leidas++;
        if ([seudonimo(usuario), usuario, email].some((dato) => texto.includes(dato))) conPersona.push(url);
      })
    );
    expect(conPersona.sort()).toEqual([]);
    expect(sinRespuesta).toEqual([]);
    expect(leidas).toBeGreaterThan(80);
  }, 60_000);

  it('la lista de reportes del departamento publica solo las columnas elegidas', async () => {
    const body: any = await (await fetch(base + '/api/nodos/capital/reportes')).json();
    const mio = body.data.find((r: any) => r.id === ids[0]);
    expect(mio.descripcion).toContain(String(marca));
    for (const campo of ['created_by_hash', 'hash', 'reportado_por', 'mediador_ref', 'consentimiento']) expect(mio).not.toHaveProperty(campo);
  });
});

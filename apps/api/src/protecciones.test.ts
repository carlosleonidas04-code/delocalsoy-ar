import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Protecciones que valen para toda la API: quién puede hacer qué, enlaces que
// no ejecutan código, límites de uso y cabeceras. Con servicios reales.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-protecciones-con-mas-de-32-chars';
process.env.TRUST_PROXY = '1';
process.env.RATE_LIMIT_IP_MAX = '4';
process.env.RATE_LIMIT_ESCRITURAS_MAX = '12';
process.env.RATE_LIMIT_ESCRITURAS_IP_MAX = '70';

const { createApp } = await import('./app.js');
const prisma = (await import('./lib/prisma.js')).default;
const { signToken } = await import('./lib/auth.js');
const { seudonimo } = await import('./nucleo/hash.js');
const { MODULOS } = await import('./modulos.js');
const { desdeDonde } = await import('./lib/rate-limit.js');

const dbUp = await prisma
  .$queryRaw`SELECT 1`
  .then(() => true)
  .catch(() => false);

let server: any;
let base = '';
const marca = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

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

const idDe = (nombre: string) => `prot-${nombre}-${marca}`;
const pase = (nombre: string, rol: 'ciudadano' | 'visitante' | 'moderador' | 'admin' = 'ciudadano') =>
  signToken({ id: idDe(nombre), rol });

async function pedir(metodo: string, ruta: string, token: string | null, cuerpo?: unknown, cabeceras: Record<string, string> = {}) {
  const res = await fetch(base + ruta, {
    method: metodo,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}), ...cabeceras },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  });
  return { status: res.status, headers: res.headers, body: (await res.json()) as any };
}

describe('cabeceras y pedidos ilegibles', () => {
  it('la API no se deja interpretar como página ni dice con qué está hecha', async () => {
    const { headers } = await pedir('GET', '/api/scoring-social/formula', null);
    expect(headers.get('x-content-type-options')).toBe('nosniff');
    expect(headers.get('content-security-policy')).toContain("default-src 'none'");
    expect(headers.get('x-powered-by')).toBeNull();
  });

  it('un JSON roto es 400, no 500, y la respuesta no repite lo enviado', async () => {
    const res = await fetch(base + '/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{"email": secreto',
    });
    expect(res.status).toBe(400);
    expect(await res.text()).not.toContain('secreto');
  });
});

describe('todo lo que escribe tiene límite por IP', () => {
  type Capa = { route?: { path: string; methods: Record<string, boolean> } };
  const escrituras = MODULOS.flatMap((m) =>
    (m.router as unknown as { stack: Capa[] }).stack.flatMap(({ route }) =>
      route === undefined
        ? []
        : Object.keys(route.methods)
            .filter((metodo) => metodo !== 'get')
            .map((metodo) => [metodo.toUpperCase(), (m.prefijo + route.path).replace(/:\w+/g, 'x').replace(/\/$/, '')] as const),
    ),
  );
  const ipNueva = (n: number) => `192.0.2.${n}-${marca}`;

  it('pasado el tope, ninguna escritura de la API contesta, tenga o no cuenta o clave; leer sigue, y a otra IP no la toca', async () => {
    const desde = { 'x-forwarded-for': ipNueva(1) };
    for (let i = 0; i < 70; i++) expect((await pedir('POST', '/api/no-existe-esta-ruta', null, {}, desde).catch(() => ({ status: 404 }))).status).toBe(404);
    expect(escrituras.length).toBeGreaterThan(100);
    const pasaron: string[] = [];
    for (const [metodo, ruta] of escrituras) {
      const res = await fetch(base + ruta, { method: metodo, headers: desde });
      await res.arrayBuffer();
      if (res.status !== 429 || Number(res.headers.get('retry-after')) < 1) pasaron.push(`${metodo} ${ruta} → ${res.status}`);
    }
    expect(pasaron).toEqual([]);
    expect((await pedir('GET', '/api/scoring-social/formula', null, undefined, desde)).status).toBe(200);
    expect((await pedir('POST', '/api/events', null, {}, { 'x-forwarded-for': ipNueva(2) })).status).toBe(401);
  }, 60_000);

  it('el pedido frenado no llega a leerse', async () => {
    const res = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': ipNueva(1) }, body: '{roto' });
    expect(res.status).toBe(429);
  });

  it.each([
    ['/api/nodos/x/ask', 60, 3],
    ['/api/contracts/validate-prisma-referential-integrity', 10, 4],
  ])('%s: abierta y cara, %i por minuto', async (ruta, maximo, n) => {
    const mandar = async () => (await pedir('POST', ruta, null, {}, { 'x-forwarded-for': ipNueva(n) })).status;
    for (let i = 0; i < maximo; i++) expect(await mandar()).not.toBe(429);
    expect(await mandar()).toBe(429);
  }, 60_000);

  it('en IPv6 cuenta la red y no la dirección; IPv4 queda igual', () => {
    const de = (ip: string) => desdeDonde({ ip });
    expect(de('2800:810:0:1::5')).toBe(de('2800:0810:0000:0001:abcd:1:2:3'));
    expect(de('2800:810:0:1::5')).not.toBe(de('2800:810:0:2::5'));
    expect(de('2800::1')).toBe('2800:0:0:0::/64');
    expect(de('fe80::1%eth0')).toBe('fe80:0:0:0::/64');
    expect(de('::ffff:203.0.113.9')).toBe('203.0.113.9');
    expect(de('203.0.113.9')).toBe('203.0.113.9');
    expect(de('::1')).toBe('::1');
  });

  it('un cuerpo enorme es 413; por HTTPS se pide no volver a probar sin cifrar', async () => {
    expect((await pedir('POST', '/api/auth/login', null, { email: 'a'.repeat(110_000) })).status).toBe(413);
    const conHttps = await pedir('GET', '/api/scoring-social/formula', null, undefined, { 'x-forwarded-proto': 'https' });
    expect(conHttps.headers.get('strict-transport-security')).toContain('max-age=');
    expect((await pedir('GET', '/api/scoring-social/formula', null)).headers.get('strict-transport-security')).toBeNull();
  });
});

describe('cuenta de visitante', () => {
  it('lee, pero no escribe en ninguna ruta con sesión', async () => {
    const token = pase('visitante', 'visitante');
    for (const [metodo, ruta] of [
      ['POST', '/api/reportes'],
      ['POST', '/api/comision/mandatos'],
      ['PATCH', '/api/capacidades/perfil'],
    ]) {
      const r = await pedir(metodo, ruta, token, {});
      expect([ruta, r.status]).toEqual([ruta, 403]);
    }
    // Cerrar sus propias sesiones sí: pasa el control y sigue la ruta.
    expect((await pedir('POST', '/api/me/logout-all', token, {})).body.error).toContain('sesión sin epoch');
  });
});

describe.skipIf(!dbUp)('permisos', () => {
  it('un pase de moderación deja de valer apenas la cuenta pierde el rol; el de menos permisos sigue', async () => {
    const usuario = await prisma.usuarios.create({
      data: { email: `prot-${marca}@example.test`, password_hash: 'x', rol: 'moderador' },
    });
    const token = signToken({ id: usuario.id, rol: 'moderador', ses: usuario.session_epoch });
    const comun = signToken({ id: usuario.id, rol: 'ciudadano', ses: usuario.session_epoch });
    expect((await pedir('GET', '/api/auth/me', token)).status).toBe(200);
    expect((await pedir('GET', '/api/auth/me', comun)).status).toBe(200);
    await prisma.usuarios.update({ where: { id: usuario.id }, data: { rol: 'ciudadano' } });
    expect((await pedir('GET', '/api/auth/me', token)).status).toBe(401);
    expect((await pedir('GET', '/api/auth/me', comun)).status).toBe(200);
  });

  it('un vínculo de cuidado es de dos: un tercero no lo propone, acepta, evalúa ni acredita; y se acredita una vez', async () => {
    const [ofrece, pide, tercero] = ['ofrece', 'pide', 'tercero'].map((n) => pase(n));
    const comunes = { nodo_key: 'caucete', categoria: 'compania_y_participacion' };
    const oferta = await prisma.cuidado_ofertas.create({
      data: { ...comunes, actor_social_id: 'prot', modalidad: 'presencial', created_by_hash: seudonimo(idDe('ofrece')), hash: 'prot-o-' + marca },
    });
    const demanda = await prisma.cuidado_demandas.create({
      data: { ...comunes, consentimiento_confirmado: true, created_by_hash: seudonimo(idDe('pide')), hash: 'prot-d-' + marca },
    });
    const propuesta = { oferta_id: oferta.id, demanda_id: demanda.id };
    expect((await pedir('POST', '/api/cuidados/vinculos', tercero, propuesta)).status).toBe(403);
    const v = await pedir('POST', '/api/cuidados/vinculos', pide, propuesta);
    expect(v.status).toBe(201);
    const ruta = '/api/cuidados/vinculos/' + v.body.data.id;
    expect((await pedir('POST', ruta + '/aceptacion', tercero, {})).status).toBe(403);
    expect((await pedir('POST', ruta + '/aceptacion', ofrece, {})).status).toBe(200);
    expect((await pedir('POST', ruta + '/evaluacion', tercero, { evaluacion: 'Nos acompañó muy bien este mes' })).status).toBe(403);

    const acreditar = async (token: string, horas: number) =>
      (await pedir('POST', '/api/reciprocidad/acreditaciones', token, {
        nodo_key: 'caucete', actividad: 'cuidado_vinculo', actividad_ref: v.body.data.id, horas, evidencia: 'Acompañamiento semanal',
      })).body.data.estado;
    expect(await acreditar(tercero, 5)).toBe('rechazada');
    expect(await acreditar(ofrece, 5)).toBe('registrada');
    expect(await acreditar(ofrece, 6)).toBe('rechazada');
  });

  it('un sumidero lo cambia quien lo publicó o la moderación', async () => {
    const alta = await pedir('POST', '/api/reciprocidad/sumideros', pase('publica'), { nodo_key: 'caucete', nombre: 'Feria de canje ' + marca });
    expect(alta.status, JSON.stringify(alta.body)).toBe(201);
    const cambiar = (token: string) =>
      pedir('PATCH', `/api/reciprocidad/sumideros/${alta.body.data.id}/estado`, token, { estado: 'agotado', motivo: 'sin lugar esta semana' });
    expect((await cambiar(pase('ajena'))).status).toBe(403);
    expect((await cambiar(pase('publica'))).status).toBe(200);
    expect((await cambiar(pase('modera', 'moderador'))).status).toBe(200);
  });

  it('una capacidad del asistente la evalúa quien la registró o la moderación', async () => {
    const capacidad = await prisma.capacidades_asistente.create({
      data: { nodo_key: 'caucete', modulo_capacidad: 'rag_consultas', descripcion: 'x', mandato_resolucion: 'prot', registrada_por_hash: seudonimo(idDe('registra')), hash: 'prot-c-' + marca },
    });
    const evaluacion = { periodo: '2026-S2', aumenta_acogida: false, nota: 'Las consultas con citas bajaron en el semestre' };
    expect((await pedir('POST', `/api/asistente/capacidades/${capacidad.id}/evaluaciones`, pase('ajena'), evaluacion)).status).toBe(403);
    expect((await prisma.capacidades_asistente.findUnique({ where: { id: capacidad.id } })).estado).toBe('activa');
    expect((await pedir('POST', `/api/asistente/capacidades/${capacidad.id}/evaluaciones`, pase('modera', 'moderador'), evaluacion)).status).toBe(201);
  });

  it('sellos, fuentes, informes y respuestas salen solo de la moderación', async () => {
    for (const [metodo, ruta] of [
      ['PATCH', '/api/mercado/sellos-ess/x/estado'],
      ['POST', '/api/asistente/fuentes'],
      ['POST', '/api/asistente/fuentes/x/versiones'],
      ['POST', '/api/visibilizacion/informes'],
      ['POST', '/api/asistente/consultas/x/respuestas'],
    ]) {
      expect((await pedir(metodo, ruta, pase('vecina'), {})).status, ruta).toBe(403);
      // La moderación pasa el control y llega a la revisión de los datos.
      expect((await pedir(metodo, ruta, pase('modera2', 'moderador'), {})).status, ruta).toBe(400);
    }
  });

  it('un enlace que ejecuta código no se guarda', async () => {
    const con = (reference_url: string) =>
      pedir('POST', '/api/oportunidades', pase('enlaces'), {
        tipo: 'human_capacity', titulo: 'Taller ' + marca, descripcion: 'Un vecino ofrece un taller de carpintería', nodo_key: 'capital',
        evidencia: { evidence_type: 'community_input', descripcion: 'Surgió en la reunión vecinal', reference_url },
        actores: [{ role: 'proposer', consent_confirmed: true }], tags: ['oficios'],
      });
    for (const malo of ['javascript:alert(1)', 'JavaScript://a.ar/%0aalert(1)', 'data:text/html,hola']) expect((await con(malo)).status).toBe(400);
    expect((await con('https://ejemplo.gob.ar/nota')).status).toBe(201);
  });
});

describe.skipIf(!dbUp)('límites de uso', () => {
  it('registro y login: frena por IP aunque cambie el correo, y a otra IP no la toca', async () => {
    const ip = `203.0.113.${Math.floor(Math.random() * 250) + 1}-${marca}`;
    const entrar = (i: number, desde: string) =>
      pedir('POST', '/api/auth/login', null, { email: `prot-${marca}-${i}@example.test`, password: 'equivocada-8' }, { 'x-forwarded-for': desde });
    for (let i = 0; i < 4; i++) expect((await entrar(i, ip)).status).toBe(401);
    const frenado = await entrar(5, ip);
    expect(frenado.status).toBe(429);
    expect(Number(frenado.headers.get('retry-after'))).toBeGreaterThan(0);
    expect((await entrar(6, ip + '-otra')).status).toBe(401);
    // Lo que el cliente escribe adelante no cuenta: vale lo que agregó el proxy.
    expect((await entrar(7, '198.51.100.7, ' + ip)).status).toBe(429);
  });

  it('escrituras: tope por cuenta y por minuto; leer no gasta', async () => {
    const token = pase('apurada');
    for (let i = 0; i < 12; i++) expect((await pedir('POST', '/api/comision/mandatos', token, {})).status).toBe(400);
    expect((await pedir('POST', '/api/comision/mandatos', token, {})).status).toBe(429);
    expect((await pedir('GET', '/api/reportes/mios', token)).status).toBe(200);
    expect((await pedir('POST', '/api/comision/mandatos', pase('tranquila'), {})).status).toBe(400);
  });
});

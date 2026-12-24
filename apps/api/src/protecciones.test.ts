import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Protecciones que valen para toda la API: quién puede hacer qué, enlaces que
// no ejecutan código, límites de uso y cabeceras. Con servicios reales.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-protecciones-con-mas-de-32-chars';
process.env.TRUST_PROXY = '1';
process.env.RATE_LIMIT_IP_MAX = '4';
process.env.RATE_LIMIT_ESCRITURAS_MAX = '12';

const { createApp } = await import('./app.js');
const prisma = (await import('./lib/prisma.js')).default;
const { signToken } = await import('./lib/auth.js');
const { seudonimo } = await import('./nucleo/hash.js');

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

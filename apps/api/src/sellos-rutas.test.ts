import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// ARTEFACTOS-ROLES AR4 (#403): GET /api/sellos — libro contable público de
// events_raw, y GET /api/sellos/tipos — cobertura por type. Requiere
// Postgres/PostGIS real (en CI, el job test levanta el servicio y aplica
// migraciones con db:deploy — riesgo #55). Sin base alcanzable el suite se
// salta (honesto, R5: no se simula el libro contable con el mock).
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = process.env.JWT_SECRET ?? 'clave-de-prueba-sellos-publicos';

process.env.EVENTS_API_KEY = 'clave-de-prueba-events';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');

const dbUp = await prisma
  .$queryRaw`SELECT 1`
  .then(() => true)
  .catch(() => false);

let server: any;
let base = '';

beforeAll(async () => {
  server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
});

afterAll(async () => {
  await new Promise((resolve, reject) => {
    server.close((err: any) => {
      if (err) reject(err);
      else resolve(null);
    });
    if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
  });
});

// Eventos de prueba: occurred_at fijo → hash determinista → el test es
// idempotente entre runs (re-ejecutar encuentra 'duplicado', no falla).
const TIPOS = ['test.sellos.ar4-a', 'test.sellos.ar4-b', 'test.sellos.ar4-c'];
const NODO_POR_TIPO: Record<string, string> = {
  'test.sellos.ar4-a': 'iglesia',
  'test.sellos.ar4-b': 'iglesia',
  'test.sellos.ar4-c': 'capital',
};

async function postEvento(type: string) {
  const res = await fetch(base + '/api/events', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': 'clave-de-prueba-events' },
    body: JSON.stringify({
      type,
      payload: { nodo_key: NODO_POR_TIPO[type], suite: 'ar4-sellos' },
      occurred_at: '2026-11-07T12:00:00.000Z',
    }),
  });
  return { status: res.status, body: (await res.json()) as any };
}

async function getSellos(query = '') {
  const res = await fetch(base + '/api/sellos' + query);
  const texto = await res.text();
  return {
    status: res.status,
    total: res.headers.get('x-delocalsoy-total-count'),
    texto,
    body: texto ? (JSON.parse(texto) as any) : null,
  };
}

describe.skipIf(!dbUp)('GET /api/sellos — libro contable público (AR4, #403)', () => {
  beforeAll(async () => {
    for (const t of TIPOS) {
      const r = await postEvento(t);
      if (![200, 201].includes(r.status)) {
        throw new Error('no se pudo sembrar el evento de prueba ' + t + ': HTTP ' + r.status);
      }
    }
  });

  it('lista sellos con id/type/hash/occurred_at ISO y payload — envelope + header total', async () => {
    const r = await getSellos('?type=' + encodeURIComponent('test.sellos.ar4-a'));
    expect(r.status).toBe(200);
    expect(r.body.success).toBe(true);
    expect(r.body.data).toHaveLength(1);
    const sello = r.body.data[0];
    expect(sello.type).toBe('test.sellos.ar4-a');
    expect(sello.hash).toBeTruthy();
    expect(typeof sello.hash).toBe('string');
    expect(sello.occurred_at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(sello.payload.nodo_key).toBe('iglesia');
    expect(r.total).toBe('1');
    expect(r.body.total).toBe(1);
    expect(r.body.count).toBe(1);
  });

  it('?nodo= filtra por payload->nodo_key (events_raw no tiene columna nodo)', async () => {
    const r = await getSellos('?nodo=iglesia&type=' + encodeURIComponent('test.sellos.ar4-b'));
    expect(r.status).toBe(200);
    expect(r.body.data).toHaveLength(1);
    expect(r.body.data[0].payload.nodo_key).toBe('iglesia');
    // el sello del nodo capital NO aparece con el filtro iglesia
    const rCapital = await getSellos('?nodo=iglesia');
    expect(rCapital.body.data.every((s: any) => s.payload.nodo_key === 'iglesia')).toBe(true);
  });

  it('?type= exacto: un sello del nodo capital responde con su nodo', async () => {
    const r = await getSellos('?type=' + encodeURIComponent('test.sellos.ar4-c'));
    expect(r.status).toBe(200);
    expect(r.body.data).toHaveLength(1);
    expect(r.body.data[0].payload.nodo_key).toBe('capital');
  });

  it('paginación limit/offset: slices distintos del mismo conjunto ordenado', async () => {
    const r1 = await getSellos('?nodo=iglesia&limit=1&offset=0');
    const r2 = await getSellos('?nodo=iglesia&limit=1&offset=1');
    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    expect(r1.body.data).toHaveLength(1);
    expect(r2.body.data).toHaveLength(1);
    expect(r1.body.limit).toBe(1);
    expect(r1.body.offset).toBe(0);
    // orden occurred_at desc con occurred_at idéntico entre runs → ids
    // distintos por diseño (hash distinto por type): las páginas no se repiten
    expect(r1.body.data[0].id === r2.body.data[0].id).toBe(false);
    expect(Number(r1.total)).toBeGreaterThanOrEqual(2);
  });

  it('400 con query inválido (limit 0 / limit 999)', async () => {
    const r0 = await getSellos('?limit=0');
    expect(r0.status).toBe(400);
    expect(r0.body.success).toBe(false);
    const r999 = await getSellos('?limit=999');
    expect(r999.status).toBe(400);
  });

  it('spot-check anti-PII: la respuesta del libro contable no expone patrones de documento/email AR', async () => {
    const r = await getSellos('?type=' + encodeURIComponent('test.sellos.ar4-a'));
    const texto = r.texto;
    expect(texto).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
    expect(texto).not.toMatch(/\b\d{2}-\d{8}-\d\b/);
    expect(texto).not.toMatch(/\b\d{7,8}\b/);
  });
});

describe.skipIf(!dbUp)('GET /api/sellos — no dice de quién es cada sello (ADR-027)', () => {
  it('el alta y el ingreso de una cuenta no se listan, solo se cuentan', async () => {
    const cuenta = { email: 'sellos-publicos-' + Date.now() + '@example.com', password: 'clave-larga-1' };
    const enviar = (ruta: string) =>
      fetch(base + ruta, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(cuenta) });
    const alta = (await (await enviar('/api/auth/register')).json()) as any;
    expect((await enviar('/api/auth/login')).status).toBe(200);
    const tipos = ((await (await fetch(base + '/api/sellos/tipos')).json()) as any).data;
    for (const tipo of ['system.user_registered', 'system.user_session']) {
      const guardados = await prisma.events_raw.findMany({ where: { type: tipo, payload: { path: ['usuario_id'], equals: alta.data.id } } });
      expect(guardados.length).toBe(1); // la base conserva el sello entero
      const r = await getSellos('?type=' + tipo);
      expect(r.status).toBe(200);
      expect(r.body.data).toEqual([]);
      expect(r.body.total).toBe(0);
      expect(r.body.tipos_solo_conteo).toContain(tipo);
      expect(tipos.find((x: any) => x.type === tipo).count).toBeGreaterThanOrEqual(1);
    }
    const pagina = await getSellos('?limit=200');
    expect(pagina.texto).not.toContain(alta.data.id);
    const listados = pagina.body.data.map((s: any) => s.type);
    for (const tipo of pagina.body.tipos_solo_conteo) expect(listados).not.toContain(tipo);
  });

  it('un sello con el seudónimo quitado sale sin hash, y la base lo conserva', async () => {
    const hash = 'sello-publico-' + Date.now();
    await prisma.events_raw.create({
      data: { type: 'test.sellos.persona', hash, occurred_at: new Date(), payload: { nodo_key: 'iglesia', created_by_hash: 'a1'.repeat(16) } },
    });
    const r = await getSellos('?type=test.sellos.persona&limit=1');
    expect(r.body.data[0].hash).toBeNull();
    expect(r.body.data[0].campos_ocultos).toEqual(['created_by_hash']);
    expect(r.texto).not.toContain(hash);
  });

  it('ninguna página del libro trae un seudónimo', async () => {
    const r = await getSellos('?limit=200');
    // mandato_hash es la huella de un texto, no una persona.
    expect(r.texto.replace(/"mandato_hash":"[0-9a-f]{32}"/g, '')).not.toMatch(/"[0-9a-f]{32}"/);
  });
});

describe.skipIf(!dbUp)('POST /api/events + GET /api/sellos — la compuerta de ingesta sigue viva', () => {
  it('la ingesta rechaza PII (400) ANTES de que exista el sello — la lectura queda limpia por construcción', async () => {
    const res = await fetch(base + '/api/events', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': 'clave-de-prueba-events' },
      body: JSON.stringify({
        type: 'test.sellos.ar4-pii',
        payload: { nota: 'escribime a juan.perez@ejemplo.com' },
        occurred_at: '2026-11-07T12:00:00.000Z',
      }),
    });
    expect(res.status).toBe(400);
  });
});

describe.skipIf(!dbUp)('GET /api/sellos/tipos — cobertura por type (AR4, #403)', () => {
  beforeAll(async () => {
    for (const t of TIPOS) {
      const r = await postEvento(t);
      if (![200, 201].includes(r.status)) {
        throw new Error('no se pudo sembrar el evento de prueba ' + t + ': HTTP ' + r.status);
      }
    }
  });

  it('agrupa por type con counts >= 1 para los sellos de prueba y total coherente', async () => {
    const res = await fetch(base + '/api/sellos/tipos');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(Array.isArray(body.data)).toBe(true);
    for (const t of TIPOS) {
      const fila = body.data.find((x: any) => x.type === t);
      expect(fila, 'falta el type de prueba ' + t).toBeTruthy();
      expect(fila.count).toBeGreaterThanOrEqual(1);
    }
    expect(body.total).toBeGreaterThanOrEqual(3);
    // orden desc por count: la primera fila tiene el mayor count
    for (let i = 1; i < Math.min(body.data.length, 5); i++) {
      expect(body.data[i - 1].count).toBeGreaterThanOrEqual(body.data[i].count);
    }
  });
});

// Capa 1 (decisión DH 23-dic-2026, auditoría del #1125): el libro público
// sanea el rastro de persona de la LECTURA — el payload que viaja no lleva
// ninguna clave *_hash ni las exactas (usuario_id, huella…), y declara los
// NOMBRES de las ocultas. El sello en la base queda COMPLETO (ADR-032:
// append-only, inmutable): solo la respuesta se sana. El evento se siembra
// DIRECTO en events_raw (hash fijo → idempotente entre runs): el saneo de
// lectura tiene que aguantar lo que sea que ya viva en el libro.
const RASTRO_TYPE = 'test.sellos.ar4-rastro';
const SEUDONIMO_A = 'a'.repeat(32);
const SEUDONIMO_B = 'b'.repeat(32);

describe.skipIf(!dbUp)('GET /api/sellos — capa 1: sin rastro de persona en la lectura pública', () => {
  beforeAll(async () => {
    try {
      await prisma.events_raw.create({
        data: {
          type: RASTRO_TYPE,
          payload: {
            nodo_key: 'capital',
            suite: 'ar4-sellos',
            estado: 'publica',
            titular_hash: SEUDONIMO_A,
            created_by_hash: SEUDONIMO_B,
          },
          hash: 'capa1-rastro-fijo-ev294',
          occurred_at: new Date('2026-12-23T12:00:00.000Z'),
        },
      });
    } catch {
      // P2002: el hash fijo ya existe de un run anterior — idempotente.
    }
  });

  it('el payload publicado no lleva ninguna clave de rastro y declara campos_ocultos', async () => {
    const r = await getSellos('?type=' + encodeURIComponent(RASTRO_TYPE));
    expect(r.status).toBe(200);
    expect(r.body.data).toHaveLength(1);
    const sello = r.body.data[0];
    expect(sello.payload).toEqual({ nodo_key: 'capital', suite: 'ar4-sellos', estado: 'publica' });
    expect(sello.campos_ocultos).toEqual(['created_by_hash', 'titular_hash']);
    // los seudónimos jamás viajan en la respuesta (sin eco, ADR-027)
    expect(r.texto).not.toContain(SEUDONIMO_A);
    expect(r.texto).not.toContain(SEUDONIMO_B);
  });

  it('los sellos limpios se publican idénticos y con campos_ocultos vacío', async () => {
    const r = await getSellos('?type=' + encodeURIComponent('test.sellos.ar4-a'));
    expect(r.status).toBe(200);
    expect(r.body.data).toHaveLength(1);
    expect(r.body.data[0].payload.nodo_key).toBe('iglesia');
    expect(r.body.data[0].payload.suite).toBe('ar4-sellos');
    expect(r.body.data[0].campos_ocultos).toEqual([]);
  });
});

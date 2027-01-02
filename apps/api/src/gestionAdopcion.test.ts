import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

// 9.4: el panel de adopción, sus cinco medidas y quién lo puede ver.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-adopcion-mas-de-32-caracteres';

const { createApp } = await import('./app.js');
const { prisma } = await import('@delocalsoy/db');
const { signToken } = await import('./lib/auth.js');

const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
const marca = `adopcion-${Date.now()}`;
const mod = signToken({ id: marca + '-mod', rol: 'moderador' });
const vecino = signToken({ id: marca + '-vecino', rol: 'ciudadano' });

let server: Server;
let base = '';
let reporteId = '';

async function pedir(ruta: string, token: string | null): Promise<{ status: number; body: any }> {
  const res = await fetch(base + ruta, { headers: token === null ? {} : { Authorization: 'Bearer ' + token } });
  return { status: res.status, body: await res.json().catch(() => null) };
}
async function medidas(token: string | null = mod): Promise<any> {
  const r = await pedir('/api/gestion/adopcion', token);
  return r.body?.data?.medidas ?? null;
}

describe.skipIf(!dbUp)('el panel de adopción', () => {
  beforeAll(async () => {
    server = createApp().listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const nodo = await prisma.nodos.upsert({
      where: { key: 'capital' },
      update: {},
      create: { key: 'capital', nombre: 'Capital', subtitle: 'Centro', foco: 'Prueba', centro_lat: -31.5, centro_lng: -68.5, poblacion: 0 },
    });
    // Un reporte real de hoy: con él la serie arranca (R15 pasa a tener dato).
    reporteId = (
      await prisma.reportes.create({
        data: {
          nodo_id: nodo.id,
          categoria: 'no-existe',
          descripcion: marca,
          estado: 'received',
          lat: -31.5,
          lng: -68.5,
          is_synthetic: false,
          hash: marca + '-reporte',
          created_at: new Date(),
          created_by_hash: 'autor-secreto',
        },
      })
    ).id;
    await prisma.confirmaciones.create({
      data: {
        objeto_tipo: 'reporte',
        objeto_id: reporteId,
        respuesta: 'sigue_igual',
        confirmante_hash: marca + '-vecina',
        es_autor: false,
        creado_en: new Date(),
      },
    });
    for (const [n, estado] of [
      ['evaluando', 'evaluating'],
      ['resuelto', 'resolved'],
    ] as const) {
      await prisma.events_raw.create({
        data: {
          type: 'reporte.estado_cambiado',
          payload: { reporte_id: reporteId, estado_anterior: 'received', estado_nuevo: estado, justificacion: 'Prueba del panel de adopción.', moderador_hash: 'moderador-secreto' },
          hash: marca + '-' + n,
          occurred_at: new Date(),
        },
      });
    }
  });

  it('sin token no entra, y un vecino tampoco', async () => {
    expect((await pedir('/api/gestion/adopcion', null)).status).toBe(401);
    expect((await pedir('/api/gestion/adopcion', vecino)).status).toBe(403);
  });

  it('las cinco medidas, con su total y su serie por semana', async () => {
    const r = await pedir('/api/gestion/adopcion', mod);
    expect(r.status).toBe(200);
    expect(r.body.success).toBe(true);
    const data = r.body.data;
    expect(data.inicio).toEqual(expect.any(String));
    expect(data.semanas).toBeGreaterThanOrEqual(1);
    for (const clave of ['cuentas', 'reportes', 'corroboradores', 'avanzaron', 'resueltos']) {
      const m = data.medidas[clave];
      expect(m, clave).toEqual(expect.any(Object));
      expect(m.total).toEqual(expect.any(Number));
      expect(m.hoy === null || typeof m.hoy === 'number').toBe(true);
      expect(m.serie).toHaveLength(data.semanas);
      for (const [i, s] of m.serie.entries()) {
        expect(s.semana).toBe(i + 1);
        expect(s.valor).toEqual(expect.any(Number));
        expect(s.valor).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('un reporte real que avanza mueve las medidas que tienen que moverse', async () => {
    const m = await medidas();
    // El que creó esta prueba: cuenta en las cinco (menos cuentas, que son personas).
    expect(m.reportes.total).toBeGreaterThanOrEqual(1);
    expect(m.corroboradores.total).toBeGreaterThanOrEqual(1);
    expect(m.avanzaron.total).toBeGreaterThanOrEqual(1);
    expect(m.resueltos.total).toBeGreaterThanOrEqual(1);
  });

  afterAll(async () => {
    await prisma.events_raw.deleteMany({ where: { hash: { startsWith: marca } } });
    await prisma.confirmaciones.deleteMany({ where: { confirmante_hash: marca + '-vecina' } });
    if (reporteId !== '') await prisma.reportes.deleteMany({ where: { hash: marca + '-reporte' } });
    await prisma.$disconnect();
    server.close();
  });
});

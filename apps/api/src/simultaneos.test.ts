import { REGLAS_FONDO_VERSION } from '@delocalsoy/contracts';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Pedidos que llegan juntos: el saldo del fondo, los topes de horas, el cupo de
// una convocatoria y el eslabonado de los libros aguantan. Con base real.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-simultaneos-con-mas-de-32-chars';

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

const idDe = (nombre: string) => `simul-${nombre}-${marca}`;
const pase = (nombre: string, rol: 'ciudadano' | 'moderador' = 'ciudadano') => signToken({ id: idDe(nombre), rol });

async function pedir(metodo: string, ruta: string, token: string, cuerpo: unknown) {
  const res = await fetch(base + ruta, {
    method: metodo,
    headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
    body: JSON.stringify(cuerpo),
  });
  return { status: res.status, body: (await res.json()) as any };
}

const seis = [1, 2, 3, 4, 5, 6];
const cuantos = (respuestas: { status: number }[], status: number) => respuestas.filter((r) => r.status === status).length;

describe.skipIf(!dbUp)('pedidos simultáneos', () => {
  it('el fondo de horas no entrega más de lo que tiene', async () => {
    const lugar = { nodo_key: 'caucete', subnodo_key: 'simul-' + marca };
    expect((await pedir('POST', '/api/voluntariado/fondo/horas', pase('dona'), { ...lugar, horas: 5 })).status).toBe(201);
    const r = await Promise.all(
      seis.map((i) =>
        pedir('POST', '/api/voluntariado/fondo/asignaciones', pase('modera', 'moderador'), {
          ...lugar, horas: 5, referente: 'Referencia barrial ' + i, motivo: 'Acompañamiento semanal', reglas_version: REGLAS_FONDO_VERSION,
        }),
      ),
    );
    expect([cuantos(r, 201), cuantos(r, 409)], JSON.stringify(r)).toEqual([1, 5]);
  });

  it('un cuidado se acredita una sola vez y el libro queda eslabonado', async () => {
    const vinculo = await prisma.cuidado_vinculos.create({
      data: {
        nodo_key: 'caucete', oferta_id: idDe('oferta'), demanda_id: idDe('demanda'), estado: 'activo',
        propuesto_por_hash: seudonimo(idDe('cuida')), aceptado_por_hash: seudonimo(idDe('pide')),
        proxima_revision_at: new Date(Date.now() + 29 * 24 * 60 * 60 * 1000), created_by_hash: seudonimo(idDe('cuida')), hash: 'simul-v-' + marca,
      },
    });
    const desde = new Date();
    const r = await Promise.all(
      seis.map((horas) =>
        pedir('POST', '/api/reciprocidad/acreditaciones', pase('cuida'), {
          nodo_key: 'caucete', actividad: 'cuidado_vinculo', actividad_ref: vinculo.id, horas, evidencia: 'Acompañamiento semanal',
        }),
      ),
    );
    expect(r.map((x) => x.body.data?.estado).filter((e) => e === 'registrada'), JSON.stringify(r)).toHaveLength(1);
    const filas = await prisma.tiempo_acreditaciones.findMany({
      where: { titular_hash: seudonimo(idDe('cuida')), created_at: { gte: desde } },
      orderBy: [{ created_at: 'asc' }, { id: 'asc' }],
    });
    expect(filas).toHaveLength(6);
    // Dos filas con la misma anterior partirían la cadena.
    expect(new Set(filas.map((f: { hash_previo: string | null }) => f.hash_previo)).size).toBe(6);
  });

  it('un gasto se decide una sola vez', async () => {
    const alta = await pedir('POST', '/api/reciprocidad/gastos', pase('emite'), {
      nodo_key: 'caucete', tipo: 'canje', horas: 2, contraparte_id: idDe('recibe'), motivo: 'Clases de guitarra ' + marca,
    });
    expect(alta.status, JSON.stringify(alta.body)).toBe(201);
    const ruta = '/api/reciprocidad/gastos/' + alta.body.data.id;
    const r = await Promise.all(
      seis.map((i) => (i % 2 ? pedir('POST', ruta + '/aceptar', pase('recibe'), {}) : pedir('POST', ruta + '/rechazar', pase('recibe'), { motivo: 'No puedo esa semana' }))),
    );
    expect([cuantos(r, 200), cuantos(r, 409)], JSON.stringify(r)).toEqual([1, 5]);
  });

  it('una convocatoria no acepta más gente que su cupo', async () => {
    const convocatoria = await prisma.voluntariado_convocatorias.create({
      data: {
        nodo_key: 'caucete', organizacion_nombre: 'Biblioteca popular', titulo: 'Apoyo escolar', cupo: 2,
        publicador_hash: seudonimo(idDe('publica')), hash: 'simul-c-' + marca,
      },
    });
    const postulaciones = await Promise.all(
      seis.map((i) =>
        prisma.voluntariado_postulaciones.create({
          data: { convocatoria_id: convocatoria.id, nodo_key: 'caucete', postulante_hash: seudonimo(idDe('p' + i)), hash: `simul-p${i}-${marca}` },
        }),
      ),
    );
    const r = await Promise.all(
      postulaciones.map((p: { id: string }) =>
        pedir('PATCH', `/api/voluntariado/convocatorias/${convocatoria.id}/postulaciones/${p.id}`, pase('publica'), { estado: 'aceptada' }),
      ),
    );
    expect([cuantos(r, 200), cuantos(r, 409)], JSON.stringify(r)).toEqual([2, 4]);
  });
});

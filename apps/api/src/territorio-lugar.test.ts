import { randomUUID } from 'node:crypto';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

// WP-1.7 y WP-3.1 (ESPECIFICACION_OLA3_EXPEDIENTE.md §3 y §4.1; D-O3-1 a 3
// ratificadas el 25-dic-2026): el estado de cada lugar y su lectura pública.
//
// Todo se prueba en Zonda y con fechas de 2031, para que lo que cargan otras
// pruebas no entre en la cuenta. Requiere Postgres/PostGIS real.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://delocalsoy:delocalsoy@localhost:5432/delocalsoy?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-territorio-lugar';

const { createApp } = await import('./app.js');
const prisma = (await import('./lib/prisma.js')).default;
const { hoyEnSanJuan, leerArbol, leerExpediente } = await import('./lib/territorio.js');
const { proyectarSenales } = await import('@delocalsoy/db');
const { ReporteDetalleSchema, ReportesDeLugarSchema, ExpedienteSchema, HijosDeLugarSchema, TerritorioSanJuanSchema, BusquedaDeLugaresSchema } = await import('@delocalsoy/contracts');

const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));
const dbUp = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);

const NODO = 'zonda';
const DISTRITO = 'sj_zonda_sierras_azules';
const BARRIO = 'sj_zonda_b_barrio_portal_de_la_montana';
const OTRO_DISTRITO = 'sj_zonda_villa_tacu';
/** Miércoles. La semana en curso empieza el lunes 9 de junio a las 3 UTC. */
const AHORA = new Date('2031-06-11T15:00:00Z');
const LUNES = Date.UTC(2031, 5, 9, 3);
const SEMANA = 7 * 24 * 3600 * 1000;
/** Un momento de hace n semanas completas (1 es la última, 8 la primera). */
const hace = (n: number, corrimiento = SEMANA / 2): Date => new Date(LUNES - n * SEMANA + corrimiento);

const marca = 'wp17-' + randomUUID();
let nodoId = '';
let server: any;
let base = '';

const limpiar = async (): Promise<void> => {
  await prisma.events_raw.deleteMany({ where: { hash: { startsWith: marca } } });
  await prisma.reportes.deleteMany({ where: { hash: { startsWith: marca } } });
  await prisma.referentes.deleteMany({ where: { hash: { startsWith: marca } } });
  await prisma.mediadores.deleteMany({ where: { key: { startsWith: marca } } });
  await prisma.activos.deleteMany({ where: { hash: { startsWith: marca } } });
  await prisma.ingestas.deleteMany({ where: { hash: { startsWith: marca } } });
};

const reporte = (created_at: Date, extra: Record<string, unknown> = {}) =>
  prisma.reportes.create({
    data: {
      nodo_id: nodoId, categoria: 'luz', lat: -31.55, lng: -68.73, is_synthetic: false,
      hash: marca + randomUUID(), subnodo_key: BARRIO, created_at, ...extra,
    },
  });
const referente = (extra: Record<string, unknown> = {}) =>
  prisma.referentes.create({
    data: {
      nodo_key: NODO, subnodo_key: BARRIO, alias: 'La Vecina', ambito: 'educacion', estado: 'ratificado',
      ratificado_en: new Date('2031-01-05T12:00:00Z'), propuesto_por_hash: 'x', hash: marca + randomUUID(), ...extra,
    },
  });
const mediador = (extra: Record<string, unknown> = {}) =>
  prisma.mediadores.create({
    data: { nodo_key: NODO, key: marca + randomUUID(), label: 'mediación de la asamblea', aval: 'asamblea', ...extra },
  });
const activo = (extra: Record<string, unknown> = {}) =>
  prisma.activos.create({
    data: {
      tipo: 'patrimonio', titulo: 'Molino', estado: 'aprobado', nodo_key: NODO, subnodo_key: BARRIO, created_by_hash: 'x',
      hash: marca + randomUUID(), procedencia: { source_id: 'ley-1', fuente: 'Ley de prueba', fecha: '2030-02-01' }, ...extra,
    },
  });
const ochoSemanas = async (): Promise<void> => {
  for (let n = 1; n <= 8; n += 1) await reporte(hace(n));
};
const estado = async (clave: string): Promise<string> => (await leerArbol(NODO, AHORA)).estados.get(clave)!.estado;
const enOrden = (nombres: string[]): string[] => [...nombres].sort(new Intl.Collator('es-AR', { sensitivity: 'base', numeric: true }).compare);
const pedir = async (ruta: string) => {
  const res = await fetch(base + ruta);
  return { status: res.status, body: (await res.json()) as any };
};

describe.skipIf(!dbUp)('el estado y la lectura de cada lugar (WP-1.7 y WP-3.1)', () => {
  beforeAll(async () => {
    execSync('pnpm --filter @delocalsoy/db db:seed', { cwd: repoRoot, stdio: 'pipe' });
    nodoId = (await prisma.nodos.findUnique({ where: { key: NODO } })).id;
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    base = 'http://127.0.0.1:' + server.address().port;
  }, 60000);
  afterEach(limpiar);
  afterAll(async () => {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
  });

  it('la vista junta todos los lugares una sola vez y cada uno tiene un lugar de arriba que existe', async () => {
    const [f] = (await prisma.$queryRaw`
      SELECT (SELECT count(*)::int FROM nodos) + (SELECT count(*)::int FROM subnodos) AS esperados,
             (SELECT count(*)::int FROM unidades_territoriales) AS total,
             (SELECT count(DISTINCT clave)::int FROM unidades_territoriales) AS distintos,
             (SELECT count(*)::int FROM unidades_territoriales u
               WHERE u.escalon <> 'departamento'
                 AND NOT EXISTS (SELECT 1 FROM unidades_territoriales p WHERE p.clave = u.padre AND p.nodo_key = u.nodo_key)) AS sueltos`) as any[];
    expect(f.total).toBe(f.esperados);
    expect(f.distintos).toBe(f.total);
    expect(f.sueltos).toBe(0);
  });

  describe('el día de hoy', () => {
  it('es el de San Juan: a las 22 del 28 todavía es 28, y los avisos que valen hasta ese día no vencieron', () => {
    expect(hoyEnSanJuan(new Date('2026-12-29T01:00:00Z'))).toBe('2026-12-28');
    expect(hoyEnSanJuan(new Date('2026-12-29T03:00:00Z'))).toBe('2026-12-29');
  });
});

describe('estado de activación', () => {
    it('sin nada, el lugar está mapeado', async () => {
      expect(await estado(BARRIO)).toBe('mapeado');
      expect(await estado(NODO)).toBe('mapeado');
    });

    it('un dato con fuente sube al distrito y al departamento, y no a los de al lado', async () => {
      await activo();
      for (const c of [BARRIO, DISTRITO, NODO]) expect(await estado(c), c).toBe('con_fuente');
      expect(await estado(OTRO_DISTRITO)).toBe('mapeado');
    });

    it('lo que está cargado en el departamento no baja a sus lugares', async () => {
      await activo({ subnodo_key: null });
      expect(await estado(NODO)).toBe('con_fuente');
      expect(await estado(BARRIO)).toBe('mapeado');
    });

    it.each([
      ['propuesto', { estado: 'propuesto' }],
      ['de muestra', { is_synthetic: true }],
      ['restringido', { visibilidad: 'restricted' }],
    ])('un activo %s no cuenta', async (_que, extra) => {
      await activo(extra);
      expect(await estado(BARRIO)).toBe('mapeado');
    });

    it('una ingesta cuenta para su departamento solo cuando está publicada', async () => {
      const fila = await prisma.ingestas.create({
        data: {
          source_id: marca, fuente_key: 'ign', nodo_key: NODO, capa_servicio: 'x', fecha_acceso: '2031-01-01', fecha_corte: '2030',
          crs_origen: 'EPSG:4326', crs_normalizado: 'EPSG:4326', escala_precision: 'x', created_by_hash: 'x', hash: marca + 'i',
          estado: 'validado_territorialmente',
        },
      });
      expect(await estado(NODO)).toBe('mapeado');
      await prisma.ingestas.update({ where: { id: fila.id }, data: { estado: 'publicado' } });
      expect(await estado(NODO)).toBe('con_fuente');
    });

    it('un referente solo propuesto no activa; ratificado, sí, y dice desde cuándo', async () => {
      const r = await referente({ estado: 'propuesto', ratificado_en: null });
      expect(await estado(BARRIO)).toBe('mapeado');
      await prisma.referentes.update({ where: { id: r.id }, data: { estado: 'ratificado', ratificado_en: new Date('2031-01-05T12:00:00Z') } });
      expect((await leerArbol(NODO, AHORA)).estados.get(NODO)).toEqual({ estado: 'en_activacion', desde: '2031-01-05T12:00:00.000Z' });
      expect(await estado(OTRO_DISTRITO)).toBe('mapeado');
    });

    it('un mediador cuenta para su departamento y deja de contar cuando le retiran el aval', async () => {
      const m = await mediador();
      expect(await estado(NODO)).toBe('en_activacion');
      expect(await estado(BARRIO)).toBe('mapeado');
      await prisma.mediadores.update({ where: { id: m.id }, data: { aval_estado: 'retirado' } });
      expect(await estado(NODO)).toBe('mapeado');
    });

    it('activo pide las 8 semanas y el aval: con uno solo no alcanza', async () => {
      await ochoSemanas();
      expect(await estado(BARRIO)).toBe('mapeado');
      await referente();
      for (const c of [BARRIO, DISTRITO, NODO]) expect(await estado(c), c).toBe('activo');
      expect(await estado(OTRO_DISTRITO)).toBe('mapeado');
    });

    it('con 7 de las 8 semanas no es activo, y la semana en curso no completa la que falta', async () => {
      await referente();
      for (const n of [1, 2, 3, 5, 6, 7, 8]) await reporte(hace(n));
      await reporte(new Date(LUNES + 1000));
      await reporte(hace(9));
      expect(await estado(BARRIO)).toBe('en_activacion');
      // Una semana con solo un reporte de muestra, o descartado, sigue vacía.
      await reporte(hace(4), { is_synthetic: true });
      await reporte(hace(4), { estado: 'descartado' });
      expect(await estado(BARRIO)).toBe('en_activacion');
      await reporte(hace(4));
      expect(await estado(BARRIO)).toBe('activo');
    });

    it('la semana va de lunes a domingo con la hora de San Juan', async () => {
      await referente();
      for (let n = 1; n <= 7; n += 1) await reporte(hace(n));
      // Domingo 23:59 en San Juan: ya es lunes en UTC, pero es de la semana 9.
      await reporte(hace(8, -60_000));
      expect(await estado(BARRIO)).toBe('en_activacion');
      await reporte(hace(8, 0));
      expect(await estado(BARRIO)).toBe('activo');
    });

    it('la semana en que solo hubo una corroboración o una observación de patrimonio también cuenta', async () => {
      await referente();
      const viejo = await reporte(hace(30));
      for (const n of [1, 2, 3, 4, 5]) await reporte(hace(n));
      await prisma.events_raw.create({
        data: { type: 'reporte.confirmado', payload: { reporte_id: viejo.id }, hash: marca + 'k', occurred_at: hace(6) },
      });
      await prisma.events_raw.create({
        data: { type: 'reporte.corroborado', payload: { reporte_id: viejo.id }, hash: marca + 'c', occurred_at: hace(7) },
      });
      expect(await estado(BARRIO)).toBe('en_activacion');
      const a = await activo();
      await prisma.patrimonio_observaciones.create({
        data: { activo_id: a.id, fecha_observacion: '2031-04-16', checklist: {}, evidencia: {}, created_by_hash: 'x', hash: marca + 'o', created_at: hace(8) },
      });
      expect(await estado(BARRIO)).toBe('activo');
    });
  });

  describe('expediente', () => {
    it('todo lo que devuelve cumple el contrato, en los cuatro escalones de la ficha', async () => {
      for (const clave of ['capital', 'rawson', 'sj_capital_centro', 'sj_iglesia_angualasto', BARRIO]) {
        const { status, body } = await pedir('/api/territorio/' + clave);
        expect(status, clave).toBe(200);
        ExpedienteSchema.strict().parse(body.data);
      }
    });

    it('sin nada: los bloques dicen que no hay dato, y cero reportes se dice', async () => {
      const e = (await leerExpediente(BARRIO, AHORA))!;
      expect(e.hay).toEqual({ estado: 'sin_dato' });
      expect(e.cuida).toEqual({ estado: 'sin_dato' });
      expect(e.pasa).toMatchObject({ estado: 'con_dato', dato: { abiertos: 0, por_estado: [] }, fuentes: [{ nombre: 'DELocalSoy.AR', fecha_corte: '2031-06-11' }] });
      expect(e.lugar.migas.map((m) => m.clave)).toEqual([NODO, DISTRITO]);
      expect(e.lugar.punto).toMatchObject({ fuente: 'geosanjuan' });
      expect(e.hijos.total).toBe(0);
    });

    it('con menos de 5 reportes no publica la cifra y da la del primer lugar de arriba que llega', async () => {
      for (let n = 1; n <= 4; n += 1) await reporte(hace(n));
      expect((await leerExpediente(BARRIO, AHORA))!.pasa).toEqual({ estado: 'insuficiente_datos', nivel_superior: null });
      await reporte(hace(1), { subnodo_key: OTRO_DISTRITO, estado: 'resolved' });
      const pasa = (await leerExpediente(BARRIO, AHORA))!.pasa;
      expect(pasa).toMatchObject({
        estado: 'insuficiente_datos',
        nivel_superior: { lugar: { clave: NODO }, dato: { abiertos: 4, por_estado: [{ estado: 'received', cantidad: 4 }, { estado: 'resolved', cantidad: 1 }] } },
      });
      await reporte(hace(1));
      expect((await leerExpediente(BARRIO, AHORA))!.pasa).toMatchObject({ estado: 'con_dato', dato: { abiertos: 5 } });
    });

    it('un reporte descartado o de muestra no se cuenta', async () => {
      for (let n = 0; n < 5; n += 1) await reporte(hace(1), n % 2 ? { estado: 'descartado' } : { is_synthetic: true });
      expect((await leerExpediente(BARRIO, AHORA))!.pasa).toMatchObject({ estado: 'con_dato', dato: { abiertos: 0 } });
    });

    it('qué hay: suma lo de adentro por tipo, con sus fuentes y cuántos barrios tienen algo', async () => {
      await activo();
      await activo({ subnodo_key: null, procedencia: { source_id: 'ley-1', fuente: 'Ley de prueba', fecha: '2031-02-01' } });
      await activo({ tipo: 'servicio', procedencia: null });
      await activo({ visibilidad: 'restricted' });
      const { hay } = (await leerExpediente(NODO, AHORA))!;
      const ley = { nombre: 'Ley de prueba', fecha_corte: '2031-02-01' };
      const barrio = (await leerArbol(NODO, AHORA)).unidades.get(BARRIO)!;
      const molino = { id: expect.any(String), nombre: 'Molino', abre: 'lugar', protegido: false, lugar: { clave: BARRIO, nombre: barrio.nombre, escalon: 'barrio' } };
      expect(hay).toEqual({
        estado: 'con_dato',
        dato: {
          por_tipo: [
            { tipo: 'patrimonio', nombre: 'Patrimonio', cantidad: 2, ejemplos: [molino, { ...molino, lugar: { clave: NODO, nombre: 'Zonda', escalon: 'departamento' } }], fuentes: [ley] },
            { tipo: 'servicio', nombre: 'Servicios', cantidad: 1, ejemplos: [molino], fuentes: [] },
          ],
        },
        cobertura: { con: 1, de: 24, escalon: 'barrio' },
        fuentes: [ley],
      });
      expect((await leerExpediente(BARRIO, AHORA))!.hay).toMatchObject({ cobertura: { con: 1, de: 1, escalon: 'barrio' } });
    });

    it('de cada tipo van los tres primeros por orden alfabético, y de uno protegido va la zona sin su punto', async () => {
      for (const titulo of ['Zanjón', 'Árbol viejo', 'Capilla', 'Molino']) await activo({ titulo });
      await activo({ titulo: 'Alero', visibilidad: 'generalized', lat: -31.5111, lng: -68.7222 });
      await activo({ titulo: 'Abrigo', visibilidad: 'restricted' });
      const e = (await leerExpediente(NODO, AHORA))!;
      expect(e.hay).toMatchObject({ dato: { por_tipo: [{ cantidad: 5 }] } });
      if (e.hay.estado !== 'con_dato') throw new Error('sin dato');
      expect(e.hay.dato.por_tipo[0].ejemplos.map((x) => [x.nombre, x.protegido, x.lugar.clave])).toEqual([
        ['Alero', true, BARRIO], ['Árbol viejo', false, BARRIO], ['Capilla', false, BARRIO],
      ]);
      expect(JSON.stringify(e)).not.toMatch(/31\.5111|68\.7222|Abrigo/);
    });

    it('quién lo cuida: sale el alias y el rol, sin ningún seudónimo, y el mediador solo en su departamento', async () => {
      await referente();
      await mediador();
      const depto = (await leerExpediente(NODO, AHORA))!;
      expect(depto.cuida).toMatchObject({
        estado: 'con_dato',
        dato: { referentes: [{ alias: 'La Vecina', ambito: 'educacion', lugar: { clave: BARRIO } }], mediadores: [{ rol: 'mediación de la asamblea', aval: 'asamblea' }] },
      });
      expect(JSON.stringify(depto)).not.toMatch(/hash|propuesto_por|created_by|mandato/);
      expect((await leerExpediente(BARRIO, AHORA))!.cuida).toMatchObject({ dato: { mediadores: [] } });
      expect((await leerExpediente(OTRO_DISTRITO, AHORA))!.cuida).toEqual({ estado: 'sin_dato' });
    });

    it('un lugar que no existe da 404 con su código', async () => {
      for (const ruta of ['/api/territorio/no_existe', '/api/territorio/no_existe/hijos', '/api/territorio/%00', '/api/territorio/%00/reportes']) {
        expect(await pedir(ruta)).toMatchObject({ status: 404, body: { success: false, codigo: 'no_existe' } });
      }
    });
  });

  describe('los reportes de un lugar (WP-3.3)', () => {
    const sello = (type: string, reporte_id: string, occurred_at: Date) =>
      prisma.events_raw.create({ data: { type, payload: { reporte_id }, hash: marca + randomUUID(), occurred_at } });
    const leer = async (clave: string, consulta = '') => {
      const { status, body } = await pedir(`/api/territorio/${clave}/reportes${consulta}`);
      expect(status).toBe(200);
      return ReportesDeLugarSchema.parse(body.data);
    };
    const ids = async (clave: string, consulta = '') => (await leer(clave, consulta)).reportes.map((r) => r.id);

    it('uno de un barrio aparece en su distrito y en su departamento, y no en los de al lado', async () => {
      const r = await reporte(hace(1));
      await proyectarSenales();
      for (const c of [BARRIO, DISTRITO, NODO]) expect(await ids(c), c).toEqual([r.id]);
      expect(await ids(OTRO_DISTRITO)).toEqual([]);
      expect((await leer(NODO)).reportes[0].lugar.clave).toBe(BARRIO);
    });

    it('van del cambio más nuevo al más viejo, no por la cantidad de corroboraciones', async () => {
      const viejo = await reporte(hace(5));
      const medio = await reporte(hace(4));
      const nuevo = await reporte(hace(2));
      await sello('reporte.estado_cambiado', viejo.id, hace(1));
      for (let i = 0; i < 5; i += 1) await sello('reporte.corroborado', medio.id, hace(1));
      for (let i = 0; i < 4; i += 1) await sello('reporte.corroborado', nuevo.id, hace(1));
      await proyectarSenales();
      const { reportes } = await leer(BARRIO);
      expect(reportes.map((r) => [r.id, r.corroboraciones])).toEqual([[viejo.id, 'pocas'], [nuevo.id, 'pocas'], [medio.id, 5]]);
      expect(reportes[0].cambio_en).toBe(hace(1).toISOString());
    });

    it('abiertos, resueltos y todos; los descartados y los de muestra, nunca', async () => {
      const abierto = await reporte(hace(1), { estado: 'in_progress' });
      const resuelto = await reporte(hace(2), { estado: 'resolved' });
      await reporte(hace(1), { estado: 'descartado' });
      await reporte(hace(1), { is_synthetic: true });
      await proyectarSenales();
      expect(await ids(BARRIO)).toEqual([abierto.id]);
      expect(await ids(BARRIO, '?estado=resueltos')).toEqual([resuelto.id]);
      expect(await ids(BARRIO, '?estado=todos')).toEqual([abierto.id, resuelto.id]);
      await prisma.reportes.update({ where: { id: abierto.id }, data: { estado: 'descartado' } });
      await proyectarSenales(abierto.id);
      expect(await ids(BARRIO, '?estado=todos')).toEqual([resuelto.id]);
    });

    it('un descartado sale en el momento, aunque el worker esté detenido: de la lista, del total y de lo que coincide', async () => {
      const [a, b] = await prisma.categorias.findMany({ where: { nodo_id: nodoId }, orderBy: { code: 'asc' }, take: 2 });
      const queda = await reporte(hace(1), { categoria: a.code });
      const sale = await reporte(hace(2), { categoria: b.code });
      await proyectarSenales();
      expect((await leer(NODO)).convergencia).not.toBeNull();
      await prisma.reportes.update({ where: { id: sale.id }, data: { estado: 'descartado' } });
      const { reportes, total, convergencia } = await leer(NODO);
      expect([reportes.map((r) => r.id), total, convergencia]).toEqual([[queda.id], 1, null]);
    });

    it('de a 20, sin repetir', async () => {
      for (let i = 0; i < 21; i += 1) await reporte(hace(1, i * 1000));
      await proyectarSenales();
      const una = await leer(NODO);
      expect(una).toMatchObject({ pagina: 1, paginas: 2, total: 21 });
      const dos = await ids(NODO, '?pagina=2');
      expect(dos).toHaveLength(1);
      expect(una.reportes.map((r) => r.id)).not.toContain(dos[0]);
    });

    it('dice qué categorías coinciden sin cifras, y solo si son dos o más', async () => {
      const [a, b] = await prisma.categorias.findMany({ where: { nodo_id: nodoId }, orderBy: { code: 'asc' }, take: 2 });
      await reporte(hace(1), { categoria: a.code });
      await reporte(hace(1), { categoria: a.code });
      await reporte(hace(1), { categoria: b.code, estado: 'resolved' });
      await proyectarSenales();
      expect((await leer(NODO)).convergencia).toBeNull();
      await reporte(hace(1), { categoria: b.code });
      await proyectarSenales();
      const { convergencia, reportes } = await leer(NODO);
      expect(convergencia).toEqual(enOrden([a.label, b.label]));
      expect(reportes.map((r) => r.categoria)).toContain(a.label);
    });

    it('volver a calcular todo no cambia nada, y repara lo que falte, sobre o esté mal', async () => {
      const [a, b, c] = [await reporte(hace(1)), await reporte(hace(2)), await reporte(hace(3))];
      await proyectarSenales();
      expect(await proyectarSenales()).toEqual({ escritas: 0, borradas: 0 });
      await prisma.senales.delete({ where: { reporte_id: a.id } });
      await prisma.senales.update({ where: { reporte_id: b.id }, data: { corroboraciones: 99 } });
      await prisma.reportes.update({ where: { id: c.id }, data: { estado: 'descartado' } });
      expect(await proyectarSenales()).toEqual({ escritas: 2, borradas: 1 });
      expect(await ids(NODO)).toEqual([a.id, b.id]);
    });

    it('un lugar que no existe da 404, un filtro inventado 400, y no sale ningún seudónimo', async () => {
      expect(await pedir('/api/territorio/no_existe/reportes')).toMatchObject({ status: 404, body: { codigo: 'no_existe' } });
      for (const q of ['?estado=descartados', '?pagina=0']) expect((await pedir(`/api/territorio/${NODO}/reportes${q}`)).status).toBe(400);
      await reporte(hace(1), { created_by_hash: 'seudonimo', descripcion: 'texto' });
      await proyectarSenales();
      expect(JSON.stringify(await pedir(`/api/territorio/${NODO}/reportes`))).not.toMatch(/seudonimo|hash|texto|-31\.55/);
    });
  });

  describe('el detalle de un reporte (WP-3.5)', () => {
    const sello = (type: string, reporte_id: string, occurred_at: Date, mas: object = {}) =>
      prisma.events_raw.create({ data: { type, payload: { reporte_id, ...mas }, hash: marca + randomUUID(), occurred_at } });

    it('trae el lugar con sus migas, el punto y el historial completo, en orden', async () => {
      const cat = await prisma.categorias.findFirstOrThrow({ where: { nodo_id: nodoId } });
      const r = await reporte(hace(3), { categoria: cat.code, descripcion: 'La luz no anda.', estado: 'in_progress' });
      await sello('reporte.estado_cambiado', r.id, hace(1), { estado_anterior: 'evaluating', estado_nuevo: 'in_progress', justificacion: 'Se pidió.' });
      await sello('reporte.estado_cambiado', r.id, hace(2), { estado_anterior: 'received', estado_nuevo: 'evaluating', justificacion: 'Se mira.' });
      const { status, body } = await pedir(`/api/reportes/${r.id}`);
      expect(status).toBe(200);
      const d = ReporteDetalleSchema.parse(body.data);
      expect(d).toMatchObject({ categoria: cat.label, descripcion: 'La luz no anda.', estado: 'in_progress', corroboraciones: 'pocas', punto: { lat: r.lat, lng: r.lng } });
      expect([...d.lugar.migas.map((m) => m.clave), d.lugar.clave]).toEqual([NODO, DISTRITO, BARRIO]);
      expect(d.historial.map((h) => [h.de, h.a, h.justificacion])).toEqual([['received', 'evaluating', 'Se mira.'], ['evaluating', 'in_progress', 'Se pidió.']]);
    });

    it('nunca dice quién reportó, quién corroboró ni quién moderó', async () => {
      const r = await reporte(hace(3), { created_by_hash: 'secreto-autor', reportado_por: 'secreto-alias', mediador_ref: 'secreto-mediador' });
      await sello('reporte.estado_cambiado', r.id, hace(2), { estado_anterior: 'received', estado_nuevo: 'evaluating', justificacion: 'Se mira.', moderador_hash: 'secreto-moderador' });
      for (let i = 0; i < 5; i += 1) await sello('reporte.corroborado', r.id, hace(1), { reportante_hash: `secreto-${i}` });
      const { body } = await pedir(`/api/reportes/${r.id}`);
      expect(ReporteDetalleSchema.parse(body.data).corroboraciones).toBe(5);
      expect(JSON.stringify(body)).not.toMatch(/secreto|hash|consentimiento/);
    });

    it('uno descartado, uno de muestra y uno que no existe dan 404; /mios sigue pidiendo sesión', async () => {
      const descartado = await reporte(hace(1), { estado: 'descartado' });
      const muestra = await reporte(hace(1), { is_synthetic: true });
      for (const id of [descartado.id, muestra.id, 'no-existe']) expect((await pedir(`/api/reportes/${id}`)).status, id).toBe(404);
      expect((await pedir('/api/reportes/mios')).status).toBe(401);
    });
  });

  describe('listas', () => {
    it('los 19 departamentos, en orden alfabético y con la cuenta por estado', async () => {
      const { body } = await pedir('/api/territorio');
      const data = TerritorioSanJuanSchema.parse(body.data);
      expect(data.lugares).toHaveLength(19);
      expect(data.lugares.map((l) => l.nombre)).toEqual(enOrden(data.lugares.map((l) => l.nombre)));
      expect(Object.values(data.por_estado).reduce((a, b) => a + b, 0)).toBe(19);
    });

    it('los de adentro de Rawson: 50 por página, sin repetir ni saltear ninguno', async () => {
      const total = await prisma.subnodos.count({ where: { nodo_key: 'rawson' } });
      const vistos: { clave: string; nombre: string }[] = [];
      for (let pagina = 1; pagina <= Math.ceil(total / 50); pagina += 1) {
        const { body } = await pedir('/api/territorio/rawson/hijos?pagina=' + pagina);
        const data = HijosDeLugarSchema.parse(body.data);
        expect(data).toMatchObject({ pagina, paginas: Math.ceil(total / 50), total });
        vistos.push(...data.lugares);
      }
      expect(new Set(vistos.map((l) => l.clave)).size).toBe(total);
      expect(vistos.map((l) => l.nombre)).toEqual(enOrden(vistos.map((l) => l.nombre)));
      expect((await pedir('/api/territorio/rawson/hijos?pagina=99')).body.data.lugares).toEqual([]);
      expect((await pedir('/api/territorio/rawson/hijos?pagina=0')).status).toBe(400);
    });

    it('cada lugar de adentro dice en qué distrito está, salvo que sea el que se pidió', async () => {
      const deZonda = (await pedir('/api/territorio/zonda/hijos')).body.data.lugares;
      expect(deZonda.find((l: any) => l.clave === BARRIO).arriba.clave).toBe(DISTRITO);
      expect(deZonda.find((l: any) => l.clave === DISTRITO).arriba).toBeNull();
      const delDistrito = (await pedir(`/api/territorio/${DISTRITO}/hijos`)).body.data.lugares;
      expect(delDistrito.find((l: any) => l.clave === BARRIO).arriba).toBeNull();
    });

    it('leer los de Rawson tarda menos de 300 ms en 19 de 20 veces', async () => {
      const tiempos: number[] = [];
      for (let i = 0; i < 40; i += 1) {
        const t = performance.now();
        await (await fetch(base + '/api/territorio/rawson/hijos')).text();
        tiempos.push(performance.now() - t);
      }
      const p95 = tiempos.sort((a, b) => a - b)[37];
      console.info(`[territorio] p95 de los lugares de Rawson: ${p95.toFixed(1)} ms`);
      expect(p95).toBeLessThan(300);
    });

    it('busca sin acentos ni mayúsculas, primero lo que empieza así, y muestra el camino', async () => {
      const { body } = await pedir('/api/territorio/buscar?q=' + encodeURIComponent('JACHÁL'));
      const { lugares } = BusquedaDeLugaresSchema.parse(body.data);
      expect(lugares[0]).toMatchObject({ clave: 'jachal', migas: [] });
      const barrio = BusquedaDeLugaresSchema.parse((await pedir('/api/territorio/buscar?q=portal%20de%20la%20montana')).body.data).lugares;
      expect(barrio.find((l) => l.clave === BARRIO)!.migas.map((m) => m.clave)).toEqual([NODO, DISTRITO]);
      const muchos = (await pedir('/api/territorio/buscar?q=san')).body.data.lugares.map((l: any) => l.nombre);
      expect(muchos.length).toBeLessThanOrEqual(20);
      const empieza = muchos.map((n: string) => /^san/i.test(n));
      expect(empieza.lastIndexOf(true)).toBeLessThan(empieza.includes(false) ? empieza.indexOf(false) : Infinity);
      expect((await pedir('/api/territorio/buscar?q=a')).status).toBe(400);
      expect((await pedir('/api/territorio/buscar?q=zzqq')).body.data.lugares).toEqual([]);
    });
  });
});

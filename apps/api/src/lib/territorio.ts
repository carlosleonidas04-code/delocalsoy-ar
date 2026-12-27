import {
  EJEMPLOS_POR_TIPO,
  EscalonSchema,
  DIAS_SIN_CAMBIOS,
  MINIMO_REPORTES_PARA_CIFRA,
  REPORTES_POR_PAGINA,
  TOPE_BUSQUEDA_LUGARES,
  contarPorEstado,
  type BusquedaDeLugares,
  type Cobertura,
  type Escalon,
  type EstadoActivacion,
  type Expediente,
  type FuenteDeLugar,
  type LugarConEstado,
  type LugarRef,
  type QueHay,
  type ReporteDetalle,
  type ReportesDeLugar,
} from '@delocalsoy/contracts';
import { Prisma } from '@delocalsoy/db';
import prisma from './prisma.js';

/**
 * La lectura de un lugar (WP-1.7 y WP-3.1; ESPECIFICACION_OLA3_EXPEDIENTE.md §3
 * y §4.1). La base dice qué hay en cada lugar; acá se suma lo de adentro, porque
 * todo lo que pasa en un barrio pasa también en su distrito y en su
 * departamento, y nunca al revés. El estado se calcula en cada lectura y no se
 * guarda (I4).
 */

/** Semanas completas seguidas con actividad que pide «activo» (D-LR-3). */
const SEMANAS = 8;
const ZONA = 'America/Argentina/San_Juan';

export interface Unidad extends LugarRef {
  padre: string | null;
  nodo_key: string;
  lat: number | null;
  lng: number | null;
  punto_fuente: string | null;
}

interface Hechos {
  fuenteDesde: Date | null;
  avalDesde: Date | null;
  /** Cuáles de las 8 semanas tuvieron actividad: 0 es la primera. */
  semanas: Set<number>;
}

export interface Arbol {
  unidades: Map<string, Unidad>;
  estados: Map<string, { estado: EstadoActivacion; desde: string | null }>;
  /** Los lugares que están adentro de cada uno, sin contarlo a él. */
  adentro: Map<string, Unidad[]>;
}

const alfabetico = new Intl.Collator('es-AR', { sensitivity: 'base', numeric: true });
const porNombre = (a: LugarRef, b: LugarRef): number =>
  alfabetico.compare(a.nombre, b.nombre) || a.clave.localeCompare(b.clave);

const ref = (u: LugarRef): LugarRef => ({ clave: u.clave, nombre: u.nombre, escalon: u.escalon });

/** El lugar y los que lo contienen, de adentro hacia afuera. */
function cadena(unidades: Map<string, Unidad>, clave: string): Unidad[] {
  const camino: Unidad[] = [];
  let actual = unidades.get(clave);
  // Un padre que se repite sería un error de carga: se corta en vez de girar.
  while (actual && !camino.includes(actual)) {
    camino.push(actual);
    actual = actual.padre === null ? undefined : unidades.get(actual.padre);
  }
  return camino;
}

/** Los nombres del lugar y de los que lo contienen, de adentro hacia afuera. */
export const caminoDe = (unidades: Map<string, Unidad>, clave: string): string[] => cadena(unidades, clave).map((u) => u.nombre);

const migasDe = (unidades: Map<string, Unidad>, clave: string): LugarRef[] =>
  cadena(unidades, clave).slice(1).reverse().map(ref);

/** Suma cada dato al lugar donde está y a todos los que lo contienen. */
function repartir<T extends { clave: string }>(
  unidades: Map<string, Unidad>,
  filas: readonly T[],
  sumar: (clave: string, fila: T) => void,
): void {
  for (const fila of filas) for (const u of cadena(unidades, fila.clave)) sumar(u.clave, fila);
}

export async function leerUnidades(nodo: string | null): Promise<Map<string, Unidad>> {
  const filas = (await prisma.$queryRaw`
    SELECT clave, nombre, escalon, padre, nodo_key, lat, lng, punto_fuente
      FROM unidades_territoriales
     WHERE ${nodo}::text IS NULL OR nodo_key = ${nodo}`) as Unidad[];
  return new Map(filas.map((u) => [u.clave, u]));
}

/** El departamento de un lugar, o null si el lugar no existe. */
async function nodoDe(clave: string): Promise<string | null> {
  if (clave.includes('\0')) return null; // la base no admite ese carácter
  const filas = (await prisma.$queryRaw`
    SELECT nodo_key FROM unidades_territoriales WHERE clave = ${clave} LIMIT 1`) as { nodo_key: string }[];
  return filas[0]?.nodo_key ?? null;
}

/**
 * Los tres hechos que deciden el estado, en el lugar exacto donde ocurrieron.
 *
 * Dato con fuente (D-O3-1): un activo aprobado, un elemento del vocabulario
 * publicado o una ingesta publicada. No cuentan los datos de muestra ni los
 * puntos que la plataforma arma juntando reportes de vecinos: esos no traen una
 * fuente nueva.
 *
 * Actividad (D-O3-2): reportes, corroboraciones y observaciones de patrimonio,
 * por el día en que se cargaron. No cuenta un reporte de muestra ni uno que la
 * moderación descartó, que tampoco se publica (ADR-038).
 *
 * Aval (D-O3-3): un referente ratificado o un mediador con aval vigente.
 */
async function leerHechos(nodo: string | null, ahora: Date): Promise<{ clave: string; clase: 'fuente' | 'aval' | 'semana'; desde: Date | null; semana: number | null }[]> {
  return prisma.$queryRaw`
    WITH lunes AS (
      SELECT date_trunc('week', ${ahora}::timestamptz AT TIME ZONE ${ZONA}) AS actual
    ), ventana AS (
      SELECT actual - make_interval(weeks => ${SEMANAS}::int) AS primera,
             (actual - make_interval(weeks => ${SEMANAS}::int)) AT TIME ZONE ${ZONA} AT TIME ZONE 'UTC' AS desde,
             actual AT TIME ZONE ${ZONA} AT TIME ZONE 'UTC' AS hasta
        FROM lunes
    ), reportes_validos AS (
      SELECT r.id, n.key AS nodo_key, r.subnodo_key, r.created_at
        FROM reportes r JOIN nodos n ON n.id = r.nodo_id
       WHERE r.is_synthetic = false AND r.estado <> 'descartado'
         AND (${nodo}::text IS NULL OR n.key = ${nodo})
    ), actividad AS (
      SELECT r.nodo_key, r.subnodo_key, r.created_at AS en
        FROM reportes_validos r, ventana v
       WHERE r.created_at >= v.desde AND r.created_at < v.hasta
      UNION ALL
      SELECT r.nodo_key, r.subnodo_key, e.occurred_at
        FROM ventana v
        JOIN events_raw e ON e.type IN ('reporte.corroborado', 'reporte.confirmado') AND e.occurred_at >= v.desde AND e.occurred_at < v.hasta
        JOIN reportes_validos r ON r.id = e.payload->>'reporte_id'
      UNION ALL
      SELECT a.nodo_key, a.subnodo_key, o.created_at
        FROM ventana v
        JOIN patrimonio_observaciones o ON o.created_at >= v.desde AND o.created_at < v.hasta
        JOIN activos a ON a.id = o.activo_id
       WHERE a.is_synthetic = false
    ), hechos AS (
      SELECT 'fuente' AS clase, nodo_key, subnodo_key, created_at AS en, NULL::int AS semana
        FROM activos WHERE estado = 'aprobado' AND is_synthetic = false AND visibilidad <> 'restricted'
      UNION ALL
      SELECT 'fuente', n.key, NULL, f.created_at, NULL
        FROM features f JOIN nodos n ON n.id = f.nodo_id
       WHERE f.is_synthetic = false AND f.estado IN ('declared', 'verified', 'in_execution', 'completed')
      UNION ALL
      SELECT 'fuente', nodo_key, NULL, created_at, NULL FROM ingestas WHERE estado = 'publicado'
      UNION ALL
      SELECT 'aval', nodo_key, subnodo_key, COALESCE(ratificado_en, created_at), NULL
        FROM referentes WHERE estado = 'ratificado'
      UNION ALL
      SELECT 'aval', nodo_key, NULL, created_at, NULL FROM mediadores WHERE aval_estado = 'vigente'
      UNION ALL
      SELECT 'semana', a.nodo_key, a.subnodo_key, NULL,
             floor(extract(epoch FROM (a.en AT TIME ZONE 'UTC' AT TIME ZONE ${ZONA}) - v.primera) / 604800)::int
        FROM actividad a, ventana v
    )
    SELECT COALESCE(s.key, h.nodo_key) AS clave, h.clase, min(h.en) AS desde, h.semana
      FROM hechos h LEFT JOIN subnodos s ON s.key = h.subnodo_key AND s.nodo_key = h.nodo_key
     WHERE ${nodo}::text IS NULL OR h.nodo_key = ${nodo}
     GROUP BY 1, 2, 4`;
}

/**
 * `desde` es la fecha del dato o del aval más antiguo de los que siguen
 * vigentes. En «activo» queda en null: habría que recorrer toda la historia.
 */
function estadoDe(h: Hechos | undefined): { estado: EstadoActivacion; desde: string | null } {
  if (h?.avalDesde) {
    if (h.semanas.size === SEMANAS) return { estado: 'activo', desde: null };
    return { estado: 'en_activacion', desde: h.avalDesde.toISOString() };
  }
  if (h?.fuenteDesde) return { estado: 'con_fuente', desde: h.fuenteDesde.toISOString() };
  return { estado: 'mapeado', desde: null };
}

/** Un departamento con todo lo de adentro, o los 19 si no se pide ninguno. */
export async function leerArbol(nodo: string | null = null, ahora = new Date()): Promise<Arbol> {
  const [unidades, filas] = await Promise.all([leerUnidades(nodo), leerHechos(nodo, ahora)]);
  const hechos = new Map<string, Hechos>();
  const antes = (a: Date | null, b: Date | null): Date | null => (a && b ? (a < b ? a : b) : (a ?? b));
  repartir(unidades, filas, (clave, f) => {
    const h = hechos.get(clave) ?? { fuenteDesde: null, avalDesde: null, semanas: new Set<number>() };
    if (f.clase === 'fuente') h.fuenteDesde = antes(h.fuenteDesde, f.desde);
    else if (f.clase === 'aval') h.avalDesde = antes(h.avalDesde, f.desde);
    else if (f.semana !== null) h.semanas.add(f.semana);
    hechos.set(clave, h);
  });

  const adentro = new Map<string, Unidad[]>();
  for (const u of unidades.values()) {
    for (const arriba of cadena(unidades, u.clave).slice(1)) {
      const lista = adentro.get(arriba.clave);
      if (lista) lista.push(u);
      else adentro.set(arriba.clave, [u]);
    }
  }
  for (const lista of adentro.values()) lista.sort(porNombre);
  return {
    unidades,
    adentro,
    estados: new Map([...unidades.keys()].map((clave) => [clave, estadoDe(hechos.get(clave))])),
  };
}

const conEstado = (arbol: Arbol, u: Unidad): LugarConEstado => ({ ...ref(u), estado: arbol.estados.get(u.clave)!.estado });

export async function leerDepartamentos(): Promise<LugarConEstado[]> {
  const arbol = await leerArbol();
  return [...arbol.unidades.values()].filter((u) => u.escalon === 'departamento').sort(porNombre).map((u) => conEstado(arbol, u));
}

/** Todo lo que está adentro de un lugar, en orden alfabético, o null si el lugar no existe. */
export async function leerHijos(clave: string): Promise<(LugarConEstado & { arriba: LugarRef | null })[] | null> {
  const nodo = await nodoDe(clave);
  if (nodo === null) return null;
  const arbol = await leerArbol(nodo);
  return (arbol.adentro.get(clave) ?? []).map((u) => {
    const padre = u.padre === null || u.padre === clave ? undefined : arbol.unidades.get(u.padre);
    return { ...conEstado(arbol, u), arriba: padre ? ref(padre) : null };
  });
}

const sinAcentos = (t: string): string => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export async function buscarLugares(q: string): Promise<BusquedaDeLugares['lugares']> {
  const unidades = await leerUnidades(null);
  const texto = sinAcentos(q.trim());
  const empiezan: Unidad[] = [];
  const contienen: Unidad[] = [];
  for (const u of unidades.values()) {
    const donde = sinAcentos(u.nombre).indexOf(texto);
    if (donde === 0) empiezan.push(u);
    else if (donde > 0) contienen.push(u);
  }
  return [...empiezan.sort(porNombre), ...contienen.sort(porNombre)]
    .slice(0, TOPE_BUSQUEDA_LUGARES)
    .map((u) => ({ ...ref(u), migas: migasDe(unidades, u.clave) }));
}

const NOMBRE_DE_ACTIVO: Record<string, string> = {
  inmueble: 'Inmuebles',
  infraestructura: 'Infraestructura',
  servicio: 'Servicios',
  patrimonio: 'Patrimonio',
  local: 'Locales',
  prestador: 'Prestadores',
  experiencia: 'Experiencias',
  observacion: 'Observaciones',
  otro: 'Otros',
};

interface FilaHay { clave: string; tipo: string; nombre: string; cantidad: number; fuente: string | null; fecha: string | null; ejemplos: { nombre: string; protegido: boolean }[] }
interface FilaPasa { clave: string; estado: 'received' | 'evaluating' | 'in_progress' | 'resolved'; cantidad: number }

async function leerQueHay(nodo: string): Promise<FilaHay[]> {
  const filas = (await prisma.$queryRaw`
    SELECT COALESCE(s.key, a.nodo_key) AS clave, a.tipo, NULL AS nombre, count(*)::int AS cantidad,
           a.procedencia->>'fuente' AS fuente, max(a.procedencia->>'fecha') AS fecha,
           jsonb_agg(jsonb_build_object('nombre', a.titulo, 'protegido', a.visibilidad = 'generalized')) AS ejemplos
      FROM activos a LEFT JOIN subnodos s ON s.key = a.subnodo_key AND s.nodo_key = a.nodo_key
     WHERE a.nodo_key = ${nodo} AND a.estado = 'aprobado' AND a.is_synthetic = false AND a.visibilidad <> 'restricted'
     GROUP BY 1, 2, 5
    UNION ALL
    SELECT n.key, 'capa:' || c.key, c.nombre, count(*)::int, f.fuente_label,
           to_char(max(f.observado_at) AT TIME ZONE 'UTC' AT TIME ZONE ${ZONA}, 'YYYY-MM-DD'),
           jsonb_agg(jsonb_build_object('nombre', f.titulo, 'protegido', false))
      FROM features f JOIN nodos n ON n.id = f.nodo_id JOIN capas c ON c.id = f.capa_id
     WHERE n.key = ${nodo} AND f.is_synthetic = false AND f.estado IN ('declared', 'verified', 'in_execution', 'completed')
     GROUP BY 1, 2, 3, 5`) as (Omit<FilaHay, 'nombre'> & { nombre: string | null })[];
  return filas.map((f) => ({ ...f, nombre: f.nombre ?? NOMBRE_DE_ACTIVO[f.tipo] ?? f.tipo }));
}

/** Cada fuente una vez, con su fecha más nueva. */
function fuentesDe(filas: readonly { fuente: string | null; fecha: string | null }[]): FuenteDeLugar[] {
  const fuentes = new Map<string, FuenteDeLugar>();
  for (const { fuente, fecha } of filas) {
    if (fuente === null) continue;
    const vista = fuentes.get(fuente);
    if (!vista || (fecha ?? '') > (vista.fecha_corte ?? '')) fuentes.set(fuente, { nombre: fuente, fecha_corte: fecha });
  }
  return [...fuentes.values()].sort((a, b) => alfabetico.compare(a.nombre, b.nombre));
}

async function leerQuePasa(nodo: string): Promise<FilaPasa[]> {
  return prisma.$queryRaw`
    SELECT COALESCE(s.key, n.key) AS clave, r.estado, count(*)::int AS cantidad
      FROM reportes r JOIN nodos n ON n.id = r.nodo_id
      LEFT JOIN subnodos s ON s.key = r.subnodo_key AND s.nodo_key = n.key
     WHERE n.key = ${nodo} AND r.is_synthetic = false AND r.estado <> 'descartado'
     GROUP BY 1, 2`;
}

/**
 * «N de M»: de los lugares de adentro, los del escalón que más hay (en Capital,
 * barrios). Un lugar sin nada adentro se cuenta a sí mismo.
 */
function coberturaDe(arbol: Arbol, clave: string, conDato: ReadonlySet<string>): Cobertura {
  const adentro = arbol.adentro.get(clave) ?? [];
  const cuantos = new Map<Escalon, number>();
  for (const u of adentro) cuantos.set(u.escalon, (cuantos.get(u.escalon) ?? 0) + 1);
  if (cuantos.size === 0) return { con: conDato.has(clave) ? 1 : 0, de: 1, escalon: arbol.unidades.get(clave)!.escalon };
  const orden = EscalonSchema.options;
  const [escalon, de] = [...cuantos].sort((a, b) => b[1] - a[1] || orden.indexOf(b[0]) - orden.indexOf(a[0]))[0];
  return { con: adentro.filter((u) => u.escalon === escalon && conDato.has(u.clave)).length, de, escalon };
}

/** En qué lugares hay algún dato de estos, contando los de adentro. */
function lugaresCon(arbol: Arbol, filas: readonly { clave: string }[]): Set<string> {
  const con = new Set<string>();
  repartir(arbol.unidades, filas, (clave) => con.add(clave));
  return con;
}

const corroboracionesPublicas = (n: number): number | 'pocas' => (n >= MINIMO_REPORTES_PARA_CIFRA ? n : 'pocas');

/**
 * Cuándo se puede contar cómo está (D-O3-6): resuelto, o en curso y sin cambios
 * hace 30 días. Uno observado, siempre: si no, nadie podría destrabarlo.
 */
export const admiteConfirmar = (estado: string, ultimoCambio: Date, observado: boolean, ahora = new Date()): boolean =>
  estado === 'resolved' ||
  observado ||
  (['evaluating', 'in_progress'].includes(estado) && ahora.getTime() - ultimoCambio.getTime() >= DIAS_SIN_CAMBIOS * 86_400_000);

const ESTADOS_DEL_FILTRO = {
  abiertos: ['received', 'evaluating', 'in_progress'],
  resueltos: ['resolved'],
  todos: ['received', 'evaluating', 'in_progress', 'resolved'],
};

/** Lo descartado sale en el momento, aunque el worker esté detenido (ADR-038). */
const PUBLICADO = Prisma.sql`EXISTS (SELECT 1 FROM reportes r WHERE r.id = s.reporte_id AND r.estado <> 'descartado')`;

/**
 * Los reportes de un lugar y de los de adentro (WP-3.3), del cambio más nuevo al
 * más viejo. Se leen de `senales`, que escribe el worker. Null si el lugar no existe.
 */
export async function leerReportes(
  clave: string,
  filtro: keyof typeof ESTADOS_DEL_FILTRO,
  pagina: number,
  ahora = new Date(),
): Promise<ReportesDeLugar | null> {
  if ((await nodoDe(clave)) === null) return null;
  const estados = ESTADOS_DEL_FILTRO[filtro];
  const [[{ total }], filas, abiertas] = await Promise.all([
    prisma.$queryRaw`
      SELECT count(*)::int AS total FROM senales s WHERE s.ancestros @> ARRAY[${clave}] AND s.estado = ANY(${estados}) AND ${PUBLICADO}` as Promise<{ total: number }[]>,
    prisma.$queryRaw`
      SELECT s.reporte_id AS id, c.label AS categoria, s.estado, s.cambio_en, s.corroboraciones,
             EXISTS (SELECT 1 FROM reportes_observados o WHERE o.reporte_id = s.reporte_id) AS observado,
             u.clave, u.nombre, u.escalon
        FROM senales s
        JOIN unidades_territoriales u ON u.clave = s.clave
        JOIN nodos n ON n.key = s.nodo_key
        LEFT JOIN categorias c ON c.nodo_id = n.id AND c.code = s.categoria
       WHERE s.ancestros @> ARRAY[${clave}] AND s.estado = ANY(${estados}) AND ${PUBLICADO}
       ORDER BY s.cambio_en DESC, s.reporte_id
       LIMIT ${REPORTES_POR_PAGINA} OFFSET ${(pagina - 1) * REPORTES_POR_PAGINA}` as Promise<
      (LugarRef & { id: string; categoria: string | null; estado: FilaPasa['estado']; cambio_en: Date; corroboraciones: number; observado: boolean })[]
    >,
    prisma.$queryRaw`
      SELECT DISTINCT c.label AS nombre
        FROM senales s
        JOIN nodos n ON n.key = s.nodo_key
        JOIN categorias c ON c.nodo_id = n.id AND c.code = s.categoria
       WHERE s.ancestros @> ARRAY[${clave}] AND s.estado = ANY(${ESTADOS_DEL_FILTRO.abiertos}) AND ${PUBLICADO}
         AND s.creado_en >= ${ahora}::timestamptz AT TIME ZONE 'UTC' - interval '12 months'` as Promise<{ nombre: string }[]>,
  ]);
  return {
    reportes: filas.map((f) => ({
      id: f.id,
      categoria: f.categoria,
      estado: f.estado,
      observado: f.observado,
      cambio_en: f.cambio_en.toISOString(),
      lugar: ref(f),
      corroboraciones: corroboracionesPublicas(f.corroboraciones),
    })),
    pagina,
    paginas: Math.max(1, Math.ceil(total / REPORTES_POR_PAGINA)),
    total,
    convergencia: abiertas.length < 2 ? null : abiertas.map((c) => c.nombre).sort(alfabetico.compare),
  };
}

/**
 * Un reporte y su historia (WP-3.5), leídos de la base y de los sellos: quien
 * recién reportó lo ve sin esperar al worker. Null si no existe, si la
 * moderación lo descartó (ADR-038) o si es de muestra. De cada sello salen
 * cuatro campos y no el resto: ahí también está el seudónimo de quien modera.
 */
export async function leerReporte(id: string, ahora = new Date()): Promise<ReporteDetalle | null> {
  if (id.includes('\0')) return null;
  const [filas, sellos] = await Promise.all([
    prisma.$queryRaw`
      SELECT r.id, c.label AS categoria, r.descripcion, r.estado, r.created_at, r.lat, r.lng,
             n.key AS nodo, COALESCE(s.key, n.key) AS clave,
             EXISTS (SELECT 1 FROM reportes_observados o WHERE o.reporte_id = r.id) AS observado,
             (SELECT count(*)::int FROM confirmaciones k
               WHERE k.objeto_tipo = 'reporte' AND k.objeto_id = r.id AND k.respuesta = 'se_arreglo') AS se_arreglo
        FROM reportes r
        JOIN nodos n ON n.id = r.nodo_id
        LEFT JOIN subnodos s ON s.key = r.subnodo_key AND s.nodo_key = n.key
        LEFT JOIN categorias c ON c.nodo_id = n.id AND c.code = r.categoria
       WHERE r.id = ${id} AND r.is_synthetic = false AND r.estado <> 'descartado'` as Promise<
      {
        id: string; categoria: string | null; descripcion: string | null; estado: ReporteDetalle['estado'];
        created_at: Date; lat: number | null; lng: number | null; nodo: string; clave: string;
        observado: boolean; se_arreglo: number;
      }[]
    >,
    prisma.$queryRaw`
      SELECT type, occurred_at, payload->>'estado_anterior' AS de, payload->>'estado_nuevo' AS a, payload->>'justificacion' AS justificacion
        FROM events_raw
       WHERE payload->>'reporte_id' = ${id} AND type IN ('reporte.estado_cambiado', 'reporte.corroborado')
       ORDER BY occurred_at, id` as Promise<
      { type: string; occurred_at: Date; de: string | null; a: string | null; justificacion: string | null }[]
    >,
  ]);
  const [r] = filas;
  if (r === undefined) return null;
  const unidades = await leerUnidades(r.nodo);
  const cambios = sellos.filter((s) => s.type === 'reporte.estado_cambiado');
  return {
    id: r.id,
    categoria: r.categoria,
    descripcion: r.descripcion ?? '',
    estado: r.estado,
    observado: r.observado,
    admite_confirmar: admiteConfirmar(r.estado, cambios.at(-1)?.occurred_at ?? r.created_at, r.observado, ahora),
    se_arreglo: corroboracionesPublicas(r.se_arreglo),
    creado_en: r.created_at.toISOString(),
    lugar: { ...ref(unidades.get(r.clave)!), migas: migasDe(unidades, r.clave) },
    punto: r.lat !== null && r.lng !== null ? { lat: r.lat, lng: r.lng } : null,
    historial: cambios.map((s) => ({
      de: s.de ?? '',
      a: s.a ?? '',
      en: s.occurred_at.toISOString(),
      justificacion: s.justificacion ?? '',
    })),
    corroboraciones: corroboracionesPublicas(sellos.length - cambios.length),
  };
}

export const hoyEnSanJuan = (ahora: Date): string => new Intl.DateTimeFormat('en-CA', { timeZone: ZONA }).format(ahora);

/** «2027-02-31» tiene la forma de una fecha, pero ese día no existe. */
export const esUnDia = (fecha: string): boolean => {
  const dia = new Date(fecha + 'T00:00:00Z');
  return !Number.isNaN(dia.getTime()) && dia.toISOString().slice(0, 10) === fecha;
};

export async function leerExpediente(clave: string, ahora = new Date()): Promise<Expediente | null> {
  const nodo = await nodoDe(clave);
  if (nodo === null) return null;
  const [arbol, filasHay, filasPasa, referentes, mediadores] = await Promise.all([
    leerArbol(nodo, ahora),
    leerQueHay(nodo),
    leerQuePasa(nodo),
    prisma.referentes.findMany({
      where: { nodo_key: nodo, estado: 'ratificado' },
      select: { alias: true, ambito: true, subnodo_key: true },
      orderBy: { alias: 'asc' },
    }) as Promise<{ alias: string; ambito: string; subnodo_key: string | null }[]>,
    prisma.mediadores.findMany({
      where: { nodo_key: nodo, aval_estado: 'vigente' },
      select: { label: true, aval: true },
      orderBy: { label: 'asc' },
    }) as Promise<{ label: string; aval: string }[]>,
  ]);
  const lugar = arbol.unidades.get(clave)!;
  const adentro = arbol.adentro.get(clave) ?? [];
  const propias = new Set([clave, ...adentro.map((u) => u.clave)]);
  // Lo que la propia plataforma registra tiene como fuente a la plataforma, al día de hoy.
  const propia: FuenteDeLugar[] = [{ nombre: 'DELocalSoy.AR', fecha_corte: hoyEnSanJuan(ahora) }];

  const hayAca = filasHay.filter((f) => propias.has(f.clave));
  const porTipo = new Map<string, FilaHay[]>();
  for (const f of hayAca) porTipo.set(f.tipo, [...(porTipo.get(f.tipo) ?? []), f]);
  const tipos: QueHay['por_tipo'] = [...porTipo].map(([tipo, filas]) => ({
    tipo,
    nombre: filas[0].nombre,
    cantidad: filas.reduce((n, f) => n + f.cantidad, 0),
    ejemplos: filas
      .flatMap((f) => f.ejemplos.map((e) => ({ ...e, lugar: ref(arbol.unidades.get(f.clave)!) })))
      .sort((a, b) => alfabetico.compare(a.nombre, b.nombre) || porNombre(a.lugar, b.lugar))
      .slice(0, EJEMPLOS_POR_TIPO),
    fuentes: fuentesDe(filas),
  }));

  const conReportes = lugaresCon(arbol, filasPasa);
  const pasaEn = (donde: string) => {
    const claves = new Set([donde, ...(arbol.adentro.get(donde) ?? []).map((u) => u.clave)]);
    const cuenta = new Map<FilaPasa['estado'], number>();
    for (const f of filasPasa) if (claves.has(f.clave)) cuenta.set(f.estado, (cuenta.get(f.estado) ?? 0) + f.cantidad);
    const de = (e: FilaPasa['estado']): number => cuenta.get(e) ?? 0;
    return {
      total: [...cuenta.values()].reduce((a, b) => a + b, 0),
      bloque: {
        dato: {
          abiertos: de('received') + de('evaluating') + de('in_progress'),
          por_estado: (['received', 'evaluating', 'in_progress', 'resolved'] as const)
            .map((estado) => ({ estado, cantidad: de(estado) }))
            .filter((e) => e.cantidad > 0),
        },
        cobertura: coberturaDe(arbol, donde, conReportes),
        fuentes: propia,
      },
    };
  };
  const pasaAca = pasaEn(clave);
  // Cero reportes se dice: es un hecho de la plataforma. Entre 1 y 4 no se
  // publica la cifra, y va la del primer lugar de arriba que llegue a 5 (I6).
  const superior = cadena(arbol.unidades, clave).slice(1)
    .map((u) => ({ u, p: pasaEn(u.clave) }))
    .find(({ p }) => p.total >= MINIMO_REPORTES_PARA_CIFRA);

  const referentesAca = referentes.filter((r) => propias.has(r.subnodo_key ?? nodo));
  const mediadoresAca = clave === nodo ? mediadores : [];
  const conAval = lugaresCon(arbol, [
    ...referentes.map((r) => ({ clave: r.subnodo_key ?? nodo })),
    ...(mediadores.length > 0 ? [{ clave: nodo }] : []),
  ]);

  return {
    lugar: {
      ...ref(lugar),
      migas: migasDe(arbol.unidades, clave),
      activacion: arbol.estados.get(clave)!,
      punto:
        lugar.lat !== null && lugar.lng !== null && lugar.punto_fuente !== null
          ? { lat: lugar.lat, lng: lugar.lng, fuente: lugar.punto_fuente }
          : null,
    },
    hay:
      hayAca.length === 0
        ? { estado: 'sin_dato' }
        : {
            estado: 'con_dato',
            dato: { por_tipo: tipos.sort((a, b) => alfabetico.compare(a.nombre, b.nombre)) },
            cobertura: coberturaDe(arbol, clave, lugaresCon(arbol, filasHay)),
            fuentes: fuentesDe(hayAca),
          },
    pasa:
      pasaAca.total === 0 || pasaAca.total >= MINIMO_REPORTES_PARA_CIFRA
        ? { estado: 'con_dato', ...pasaAca.bloque }
        : { estado: 'insuficiente_datos', nivel_superior: superior ? { lugar: ref(superior.u), ...superior.p.bloque } : null },
    cuida:
      referentesAca.length + mediadoresAca.length === 0
        ? { estado: 'sin_dato' }
        : {
            estado: 'con_dato',
            dato: {
              referentes: referentesAca.map((r) => ({ alias: r.alias, ambito: r.ambito, lugar: ref(arbol.unidades.get(r.subnodo_key ?? nodo)!) })),
              mediadores: mediadoresAca.map((m) => ({ rol: m.label, aval: m.aval })),
            },
            cobertura: coberturaDe(arbol, clave, conAval),
            fuentes: propia,
          },
    hijos: { total: adentro.length, por_estado: contarPorEstado(adentro.map((u) => conEstado(arbol, u))) },
    generado_en: ahora.toISOString(),
  };
}

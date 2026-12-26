import { Prisma } from '@delocalsoy/db';
import prisma from './prisma.js';
import { caminoDe, leerUnidades } from './territorio.js';

/**
 * Los reportes de la Capital en el formato Open311 GeoReport v2 (WP-3.6,
 * D-AR-11), para que un organismo los reciba sin usar la plataforma. Los nombres
 * de los campos son los del estándar: https://wiki.open311.org/GeoReport_v2/
 * Salen los mismos reportes que ya son públicos. No sale quién reportó, ni qué
 * organismo se ocupa: todavía no lo sabemos.
 */
export const JURISDICCION = 'capital';
export const DIAS_DEL_RANGO = 90;
export const TOPE_DE_REPORTES = 1000;
const DIA_MS = 86_400_000;

/** 400: el pedido está mal. 404: no existe. El texto lo lee quien programa. */
export class PedidoInvalido extends Error {
  constructor(
    readonly codigo: 400 | 404,
    mensaje: string,
  ) {
    super(mensaje);
  }
}

export interface Servicio {
  service_code: string;
  service_name: string;
  description: string;
  metadata: 'false';
  type: 'realtime';
  keywords: string;
  group: string;
}

export interface Pedido {
  service_request_id: string;
  status: 'open' | 'closed';
  status_notes: string;
  service_name: string;
  service_code: string;
  description: string;
  agency_responsible: null;
  service_notice: null;
  requested_datetime: string;
  updated_datetime: string;
  expected_datetime: null;
  address: string;
  address_id: null;
  zipcode: null;
  lat: number;
  long: number;
  media_url: null;
}

export interface Filtro {
  ids: string[];
  servicios: string[];
  desde: Date;
  hasta: Date;
  estados: ('open' | 'closed')[];
}

/** El estándar deja repetir un filtro o separarlo con comas; vacío es como no mandarlo. */
function lista(valor: unknown): string[] {
  const partes = (Array.isArray(valor) ? valor : [valor]).filter((v): v is string => typeof v === 'string');
  // La base no admite el carácter nulo: nada lo tiene.
  return partes.flatMap((v) => v.split(',')).map((v) => v.trim().replaceAll('\0', '�')).filter((v) => v !== '');
}

function fecha(nombre: string, valor: unknown): Date | null {
  const [texto, ...otras] = lista(valor);
  if (texto === undefined) return null;
  // W3C: día solo, o con hora y zona. Sin zona no se sabe qué momento es.
  const bien = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2}))?$/.test(texto);
  const leida = new Date(texto);
  // 2026-02-31 se leería como 3 de marzo, y la base no llega a cualquier año.
  const [anio, mes, dia] = texto.split(/[-T]/).map(Number);
  const existe = anio >= 1900 && anio <= 2200 && new Date(Date.UTC(anio, mes - 1, dia)).getUTCDate() === dia;
  if (!bien || !existe || otras.length > 0 || Number.isNaN(leida.getTime())) {
    throw new PedidoInvalido(400, `${nombre} tiene que ser una fecha con hora y zona, como 2027-01-31T00:00:00Z`);
  }
  return leida;
}

export function leerJurisdiccion(consulta: Record<string, unknown>): void {
  if (lista(consulta.jurisdiction_id).some((j) => j !== JURISDICCION)) {
    throw new PedidoInvalido(404, `jurisdiction_id no existe: este servicio publica solo «${JURISDICCION}»`);
  }
}

export function leerFiltro(consulta: Record<string, unknown>, ahora = new Date()): Filtro {
  const pedidoDesde = fecha('start_date', consulta.start_date);
  const pedidoHasta = fecha('end_date', consulta.end_date);
  const rango = DIAS_DEL_RANGO * DIA_MS;
  const hasta = pedidoHasta ?? (pedidoDesde === null ? ahora : new Date(pedidoDesde.getTime() + rango));
  const desde = pedidoDesde ?? new Date(hasta.getTime() - rango);
  if (desde > hasta) throw new PedidoInvalido(400, 'start_date es posterior a end_date');
  if (hasta.getTime() - desde.getTime() > rango) throw new PedidoInvalido(400, `entre start_date y end_date puede haber hasta ${DIAS_DEL_RANGO} días`);
  const estados = lista(consulta.status);
  if (!estados.every((e): e is 'open' | 'closed' => e === 'open' || e === 'closed')) throw new PedidoInvalido(400, 'status es open o closed');
  return { ids: lista(consulta.service_request_id), servicios: lista(consulta.service_code), desde, hasta, estados };
}

export async function leerServicios(): Promise<Servicio[]> {
  const filas = await prisma.categorias.findMany({
    where: { nodo: { key: JURISDICCION } },
    orderBy: { code: 'asc' },
    select: { code: true, label: true, capa: { select: { nombre: true } } },
  });
  return (filas as { code: string; label: string; capa: { nombre: string } | null }[]).map((c) => ({
    service_code: c.code,
    service_name: c.label,
    description: `Reportes de vecinos: ${c.label}`,
    metadata: 'false',
    type: 'realtime',
    keywords: '',
    group: c.capa?.nombre ?? '',
  }));
}

const EN_PALABRAS: Record<string, string> = {
  received: 'Recibido por la plataforma.',
  evaluating: 'En evaluación.',
  in_progress: 'En gestión.',
  resolved: 'Resuelto.',
};

interface Fila {
  id: string;
  categoria: string;
  nombre: string | null;
  descripcion: string | null;
  estado: string;
  precision: string | null;
  observado: boolean;
  created_at: Date;
  clave: string;
  lat: number;
  lng: number;
}

async function leer(donde: Prisma.Sql): Promise<Pedido[]> {
  const [filas, unidades] = await Promise.all([
    prisma.$queryRaw`
      SELECT r.id, r.categoria, c.label AS nombre, r.descripcion, r.estado, r."precision", r.created_at, r.lat, r.lng,
             COALESCE(s.key, n.key) AS clave,
             EXISTS (SELECT 1 FROM reportes_observados o WHERE o.reporte_id = r.id) AS observado
        FROM reportes r
        JOIN nodos n ON n.id = r.nodo_id
        LEFT JOIN subnodos s ON s.key = r.subnodo_key AND s.nodo_key = n.key
        LEFT JOIN categorias c ON c.nodo_id = n.id AND c.code = r.categoria
       WHERE n.key = ${JURISDICCION} AND r.is_synthetic = false AND r.estado <> 'descartado' AND ${donde}
       ORDER BY r.created_at DESC, r.id
       LIMIT ${TOPE_DE_REPORTES}` as Promise<Fila[]>,
    leerUnidades(JURISDICCION),
  ]);
  // Aparte y solo de los que salen: junto con los reportes, la base buscaba el
  // último cambio de todos antes de cortar en el tope.
  const cambios = (await prisma.$queryRaw`
    SELECT DISTINCT ON (payload->>'reporte_id') payload->>'reporte_id' AS id, occurred_at AS en, payload->>'justificacion' AS justificacion
      FROM events_raw
     WHERE payload->>'reporte_id' = ANY(${filas.map((f) => f.id)}) AND type = 'reporte.estado_cambiado'
     ORDER BY payload->>'reporte_id', occurred_at DESC, events_raw.id DESC`) as { id: string; en: Date; justificacion: string | null }[];
  const ultimo = new Map(cambios.map((c) => [c.id, c]));
  return filas.map((f) => ({
    service_request_id: f.id,
    status: f.estado === 'resolved' ? 'closed' : 'open',
    status_notes: [
      EN_PALABRAS[f.estado],
      ultimo.get(f.id)?.justificacion,
      f.observado ? 'Un vecino contó que sigue igual.' : null,
      f.precision === 'referencial' || f.precision === 'aproximado' ? 'La ubicación es aproximada.' : null,
    ]
      .filter(Boolean)
      .join(' '),
    service_name: f.nombre ?? f.categoria,
    service_code: f.categoria,
    description: f.descripcion ?? '',
    agency_responsible: null,
    service_notice: null,
    requested_datetime: f.created_at.toISOString(),
    updated_datetime: (ultimo.get(f.id)?.en ?? f.created_at).toISOString(),
    expected_datetime: null,
    // De lo más chico a lo más grande, como pide el estándar.
    address: [...caminoDe(unidades, f.clave), 'San Juan', 'Argentina'].join(', '),
    address_id: null,
    zipcode: null,
    lat: f.lat,
    long: f.lng,
    media_url: null,
  }));
}

/** Con `service_request_id`, el estándar manda ignorar los demás filtros. */
export const leerPedidos = (f: Filtro): Promise<Pedido[]> => {
  if (f.ids.length > 0) return leer(Prisma.sql`r.id = ANY(${f.ids})`);
  const [abiertos, cerrados] = [f.estados.includes('open'), f.estados.includes('closed')];
  return leer(Prisma.sql`
    r.created_at >= ${f.desde}::timestamptz AT TIME ZONE 'UTC'
    AND r.created_at <= ${f.hasta}::timestamptz AT TIME ZONE 'UTC'
    AND (${f.servicios.length === 0} OR r.categoria = ANY(${f.servicios}))
    AND (${abiertos === cerrados} OR (r.estado = 'resolved') = ${cerrados})`);
};

export async function leerPedido(id: string): Promise<Pedido[]> {
  const pedido = id.includes('\0') ? [] : await leer(Prisma.sql`r.id = ${id}`);
  if (pedido.length === 0) throw new PedidoInvalido(404, 'service_request_id no existe');
  return pedido;
}

// ── XML: el estándar lo exige; JSON es optativo ──

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
/** Lo que XML 1.0 no admite ni escapado (controles, sustitutos sueltos) se saca. */
const escapar = (texto: string): string =>
  texto
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]|\p{Surrogate}/gu, '')
    .replace(/[&<>]/g, (c) => ESCAPES[c]);

export function aXml(raiz: string, elemento: string, filas: readonly object[]): string {
  const cuerpo = filas
    .map((fila) => `<${elemento}>${Object.entries(fila).map(([campo, valor]) => `<${campo}>${valor === null ? '' : escapar(String(valor))}</${campo}>`).join('')}</${elemento}>`)
    .join('\n');
  return `<?xml version="1.0" encoding="utf-8"?>\n<${raiz}>\n${cuerpo}\n</${raiz}>\n`;
}

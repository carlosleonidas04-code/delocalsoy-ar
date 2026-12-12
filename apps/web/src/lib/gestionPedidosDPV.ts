/**
 * DELocalSoy.AR — Gestión de pedidos a Vialidad (F4 de
 * docs/pantallas/ESPECIFICACION_PANTALLAS_FALTANTES.md; decisión D3: dentro
 * de la app, solo admin).
 *
 * Contrato real, leído en el servidor (apps/api/src/routes/pedidos.ts,
 * packages/contracts/src/index.ts PedidoAltaSchema / PedidoRespuestaSchema):
 *   POST /api/pedidos (JWT + rol admin) body { nodo_key, key, bloque, tema
 *     (10–500), destinatario (2–120), fecha_presentacion YYYY-MM-DD (real, no
 *     futura), plazo_dias (1–365) }
 *     201 creado | 200 ya existía (idempotente) | 400 datos/fecha futura/datos
 *     personales | 401 | 403 | 404 nodo | 409 la key ya existe
 *   POST /api/pedidos/:key/respuesta (JWT + admin) body { fecha_respuesta
 *     YYYY-MM-DD (real, no futura), nota? (≤500) }
 *     201 | 400 | 404 | 409 ya tiene respuesta
 * El estado final («en plazo» o «tardío») lo DERIVA el servidor: la pantalla
 * jamás lo calcula ni lo elige.
 *
 * Reglas vivas: R15 (preparar la nota ≠ presentarla: solo fechas reales, nunca
 * futuras) · R5 (cada error visible, con salida, sin eco del servidor) ·
 * ADR-031/ADR-027 (acto institucional; sin datos personales: se avisa antes de
 * enviar) · OP-R1 (lenguaje llano). Funciones PURAS o con transporte
 * inyectado: se prueban sin DOM ni red.
 */
import type { PedidoBloque } from '@delocalsoy/contracts';

export type { PedidoBloque };

export const NODO_GESTION_PEDIDOS = 'iglesia' as const;

export const ETIQUETA_BLOQUE: Record<PedidoBloque, string> = {
  proyecto_ejecutivo: 'Proyecto ejecutivo de la ruta',
  seguridad_derivadores: 'Seguridad y derivadores',
  datos_cargas: 'Datos de cargas',
  red_provincial_emergencias: 'Red provincial y emergencias',
  seguimiento_vecinal: 'Seguimiento vecinal',
};

export const BLOQUES_ORDEN: PedidoBloque[] = [
  'proyecto_ejecutivo',
  'seguridad_derivadores',
  'datos_cargas',
  'red_provincial_emergencias',
  'seguimiento_vecinal',
];

export const TEMA_MIN = 10;
export const TEMA_MAX = 500;
export const DESTINATARIO_MIN = 2;
export const DESTINATARIO_MAX = 120;
export const PLAZO_MIN = 1;
export const PLAZO_MAX = 365;
export const NOTA_MAX = 500;

export type CodigoErrorGestion =
  | 'sin_sesion'
  | 'sin_permiso'
  | 'datos_invalidos'
  | 'fecha_futura'
  | 'datos_personales'
  | 'no_encontrado'
  | 'ya_existe'
  | 'ya_respondido'
  | 'servidor'
  | 'red';

export class ErrorGestionPedidos extends Error {
  codigo: CodigoErrorGestion;
  constructor(codigo: CodigoErrorGestion) {
    super(codigo);
    this.name = 'ErrorGestionPedidos';
    this.codigo = codigo;
  }
}

const MENSAJES: Record<CodigoErrorGestion, string> = {
  sin_sesion: 'Tu sesión no está iniciada o venció. Ingresá de nuevo; lo que escribiste sigue acá.',
  sin_permiso: 'Esta acción es solo de quien administra la plataforma. Tu cuenta no tiene ese permiso.',
  datos_invalidos: 'Revisá los datos: algún campo está vacío, es muy corto o está fuera de rango.',
  fecha_futura: 'La fecha no puede ser posterior a hoy: se registra cuando ya ocurrió, nunca antes.',
  datos_personales:
    'El texto parece incluir datos personales (un nombre, un teléfono, un correo o un documento). Sacalos y volvé a intentar.',
  no_encontrado: 'No encontramos el pedido o el nodo. Puede que ya no esté disponible.',
  ya_existe: 'Ya hay un pedido registrado con ese mismo título. Cambiá un poco el tema o revisá que no lo hayas cargado antes.',
  ya_respondido: 'Este pedido ya tiene una respuesta registrada: no se puede cargar otra.',
  servidor: 'No pudimos completar el registro. Probá de nuevo en un momento: lo que escribiste sigue acá.',
  red: 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo: lo que escribiste sigue acá.',
};

/** Texto llano para un error. Nunca incluye lo que contestó el servidor. */
export function mensajeErrorGestion(codigo: CodigoErrorGestion): string {
  return MENSAJES[codigo];
}

export const TITULO_GESTION = 'Gestión de pedidos a Vialidad — Valle de Iglesia';
export const INTRO_GESTION =
  'Acá se registran los pedidos que ya se presentaron al organismo y sus respuestas. Se carga con la fecha real: preparar la nota no es presentarla.';
export const NOTA_ESTADO_FINAL =
  'Si respondió dentro o fuera de plazo lo calcula la plataforma con las fechas: no se elige a mano.';
export const NOTA_SIN_DATOS_PERSONALES = 'No escribas nombres de personas, teléfonos, correos ni documentos.';
export const TITULO_PRESENTAR = 'Registrar un pedido presentado';
export const TITULO_RESPONDER = 'Registrar la respuesta del organismo';
export const TEXTO_BOTON_PRESENTAR = 'Registrar el pedido';
export const TEXTO_BOTON_RESPONDER = 'Registrar la respuesta';
export const TEXTO_PRESENTADO_OK = 'Listo: el pedido quedó registrado con su fecha de presentación.';
export const TEXTO_RESPONDIDO_OK = 'Listo: la respuesta quedó registrada. La plataforma calculó si fue en plazo.';
export const TEXTO_YA_EXISTIA_OK = 'Ese pedido ya estaba registrado: no se duplicó.';
export const TEXTO_SIN_PENDIENTES = 'No hay pedidos esperando respuesta.';
export const MENSAJE_CARGANDO = 'Cargando los pedidos…';
export const MENSAJE_ERROR_CARGA = 'No pudimos cargar los pedidos. Revisá tu conexión y probá de nuevo.';
export const TEXTO_BOTON_REINTENTAR = 'Probar de nuevo';

export function textoContador(texto: string, max: number): string {
  return texto.trim().length + ' de ' + max + ' caracteres';
}

/** Hoy en formato YYYY-MM-DD, en hora de la provincia (no UTC). */
export function hoyLocal(ahora: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Argentina/San_Juan',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(ahora);
}

const FECHA_RE = /^\d{4}-\d{2}-\d{2}$/;

function fechaReal(f: string): boolean {
  if (!FECHA_RE.test(f)) return false;
  const [a, m, d] = f.split('-').map(Number);
  const t = new Date(Date.UTC(a, m - 1, d));
  return t.getUTCFullYear() === a && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

/** Slug estable del pedido a partir del tema y la fecha: minúsculas y guiones bajos. */
export function claveDePedido(tema: string, fechaPresentacion: string): string {
  const base = tema
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40)
    .replace(/_+$/g, '');
  const sufijo = fechaPresentacion.replace(/-/g, '');
  return (base === '' ? 'pedido' : base) + '_' + sufijo;
}

export interface DatosPedido {
  bloque: PedidoBloque | '';
  tema: string;
  destinatario: string;
  fechaPresentacion: string;
  plazoDias: string;
}

/** null = válido. Fechas reales y nunca futuras (R15). */
export function validarPedido(d: DatosPedido, hoy: string): CodigoErrorGestion | null {
  const tema = d.tema.trim().length;
  const dest = d.destinatario.trim().length;
  const plazo = Number(d.plazoDias);
  if (d.bloque === '' || tema < TEMA_MIN || tema > TEMA_MAX) return 'datos_invalidos';
  if (dest < DESTINATARIO_MIN || dest > DESTINATARIO_MAX) return 'datos_invalidos';
  if (!Number.isInteger(plazo) || plazo < PLAZO_MIN || plazo > PLAZO_MAX) return 'datos_invalidos';
  if (!fechaReal(d.fechaPresentacion)) return 'datos_invalidos';
  if (d.fechaPresentacion > hoy) return 'fecha_futura';
  return null;
}

export interface DatosRespuesta {
  fechaRespuesta: string;
  nota: string;
  /** Fecha en que se presentó el pedido elegido (para no responder antes). */
  fechaPresentacion: string;
}

export function validarRespuesta(d: DatosRespuesta, hoy: string): CodigoErrorGestion | null {
  if (!fechaReal(d.fechaRespuesta)) return 'datos_invalidos';
  if (d.nota.trim().length > NOTA_MAX) return 'datos_invalidos';
  if (d.fechaRespuesta > hoy) return 'fecha_futura';
  if (fechaReal(d.fechaPresentacion) && d.fechaRespuesta < d.fechaPresentacion) return 'datos_invalidos';
  return null;
}

export interface RespuestaTransporteGestion {
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}

export type TransporteGestion = (
  ruta: string,
  init: { method: string; headers: Record<string, string>; body: string }
) => Promise<RespuestaTransporteGestion>;

export interface DependenciasGestion {
  transporte: TransporteGestion;
  token: () => string | null;
}

async function cuerpoDe(res: RespuestaTransporteGestion): Promise<Record<string, unknown>> {
  try {
    const c: unknown = await res.json();
    return typeof c === 'object' && c !== null ? (c as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

async function errorDe(res: RespuestaTransporteGestion, alta: boolean): Promise<ErrorGestionPedidos> {
  const cuerpo = await cuerpoDe(res);
  const texto = typeof cuerpo['error'] === 'string' ? cuerpo['error'] : '';
  if (res.status === 401) return new ErrorGestionPedidos('sin_sesion');
  if (res.status === 403) return new ErrorGestionPedidos('sin_permiso');
  if (res.status === 404) return new ErrorGestionPedidos('no_encontrado');
  if (res.status === 409) return new ErrorGestionPedidos(alta ? 'ya_existe' : 'ya_respondido');
  if (res.status === 400) {
    if (texto.includes('datos personales')) return new ErrorGestionPedidos('datos_personales');
    if (texto.includes('futura')) return new ErrorGestionPedidos('fecha_futura');
    return new ErrorGestionPedidos('datos_invalidos');
  }
  return new ErrorGestionPedidos('servidor');
}

function token(deps: DependenciasGestion): string {
  const t = deps.token();
  if (t === null || t === '') throw new ErrorGestionPedidos('sin_sesion');
  return t;
}

async function enviar(
  deps: DependenciasGestion,
  ruta: string,
  cuerpo: Record<string, unknown>
): Promise<RespuestaTransporteGestion> {
  const t = token(deps);
  try {
    return await deps.transporte(ruta, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t },
      body: JSON.stringify(cuerpo),
    });
  } catch {
    throw new ErrorGestionPedidos('red');
  }
}

export type ResultadoPresentar = 'creado' | 'ya_existia';

/** Registra un pedido presentado. Valida antes de llamar a la red. */
export async function presentarPedido(
  deps: DependenciasGestion,
  d: DatosPedido,
  hoy: string
): Promise<ResultadoPresentar> {
  const invalido = validarPedido(d, hoy);
  if (invalido !== null) throw new ErrorGestionPedidos(invalido);
  const res = await enviar(deps, '/api/pedidos', {
    nodo_key: NODO_GESTION_PEDIDOS,
    key: claveDePedido(d.tema, d.fechaPresentacion),
    bloque: d.bloque,
    tema: d.tema.trim(),
    destinatario: d.destinatario.trim(),
    fecha_presentacion: d.fechaPresentacion,
    plazo_dias: Number(d.plazoDias),
  });
  if (res.status === 201) return 'creado';
  if (res.status === 200) return 'ya_existia';
  throw await errorDe(res, true);
}

/** Registra la respuesta del organismo a un pedido. */
export async function responderPedido(
  deps: DependenciasGestion,
  key: string,
  d: DatosRespuesta,
  hoy: string
): Promise<void> {
  const invalido = validarRespuesta(d, hoy);
  if (invalido !== null) throw new ErrorGestionPedidos(invalido);
  const cuerpo: Record<string, unknown> = { fecha_respuesta: d.fechaRespuesta };
  if (d.nota.trim() !== '') cuerpo['nota'] = d.nota.trim();
  const res = await enviar(deps, '/api/pedidos/' + encodeURIComponent(key) + '/respuesta', cuerpo);
  if (res.status === 201 || res.status === 200) return;
  throw await errorDe(res, false);
}

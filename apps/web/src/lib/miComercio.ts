/**
 * DELocalSoy.AR — «Mi comercio»: bandeja del titular y reclamo de titularidad
 * (F2 de docs/pantallas/ESPECIFICACION_PANTALLAS_FALTANTES.md).
 *
 * Contrato real, leído en el servidor (apps/api/src/routes/comercios.ts,
 * packages/contracts/src/comercios.ts, MK-4a #427):
 *   GET  /api/comercios/relay/mios (JWT) → data: [{ comercio_id, titulo,
 *        nodo_key, subnodo_key, titularidad_estado, mensajes:[{ id, mensaje,
 *        creado_por_hash, created_at }], count }], mensajes en orden
 *        cronológico, hasta 100 por comercio.
 *   POST /api/comercios/:id/titular (JWT) body { metodo: 'expediente'|'cuit',
 *        identificador (4–60), declaracion_consentimiento: true }
 *        201 reclamada | 400 datos | 401 sin sesión | 404 | 409 ya reclamada
 *        | 429.
 *
 * Reglas vivas: R5 (cada error visible y con salida) · R15 (lo que no hay se
 * dice; el tope de 100 se declara) · ADR-036/Ley 25.326: el campo
 * creado_por_hash NUNCA se conserva ni se muestra (el normalizador lo
 * descarta), y el identificador del reclamo no se guarda ni se repite en
 * ningún texto · ADR-027: consentimiento explícito, jamás pre-marcado ·
 * sin ranking: orden cronológico del servidor · OP-R1: lenguaje de vecino.
 * Funciones PURAS o con transporte inyectado: se prueban sin DOM ni red.
 */

export const BANDEJA_TOPE_POR_COMERCIO = 100;
export const IDENTIFICADOR_MIN = 4;
export const IDENTIFICADOR_MAX = 60;

export type MetodoReclamo = 'expediente' | 'cuit';

export interface MensajeBandeja {
  id: string;
  texto: string;
  /** ISO tal como llegó, o null si no vino una fecha válida. */
  fecha: string | null;
}

export interface BandejaComercio {
  comercioId: string;
  titulo: string;
  titularidadEstado: string;
  mensajes: MensajeBandeja[];
  /** Mensajes que esperan a que se compruebe la titularidad: se cuentan, no se leen (ADR-095 §7). */
  enEspera: number;
  /** true si llegó al tope del servidor: puede haber mensajes que no se ven. */
  recortada: boolean;
}

export type CodigoErrorMiComercio =
  | 'sin_sesion'
  | 'datos_invalidos'
  | 'no_encontrado'
  | 'ya_reclamado'
  | 'demasiados'
  | 'servidor'
  | 'red';

export class ErrorMiComercio extends Error {
  codigo: CodigoErrorMiComercio;
  constructor(codigo: CodigoErrorMiComercio) {
    super(codigo);
    this.name = 'ErrorMiComercio';
    this.codigo = codigo;
  }
}

export interface RespuestaTransporteMiComercio {
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}

export type TransporteMiComercio = (
  ruta: string,
  init: { method: string; headers: Record<string, string>; body?: string }
) => Promise<RespuestaTransporteMiComercio>;

export interface DependenciasMiComercio {
  transporte: TransporteMiComercio;
  token: () => string | null;
}

const MENSAJES_ERROR: Record<CodigoErrorMiComercio, string> = {
  sin_sesion: 'Tu sesión no está iniciada o venció. Ingresá de nuevo y volvé a intentar.',
  datos_invalidos: 'Revisá los datos: el número tiene que tener entre 4 y 60 caracteres y falta aceptar la casilla.',
  no_encontrado: 'No encontramos este comercio. Puede que ya no esté publicado.',
  ya_reclamado: 'Este comercio ya tiene un titular que lo reclamó. Si creés que es un error, avisá a quien modera.',
  demasiados: 'Hiciste muchos intentos seguidos. Esperá un momento y probá de nuevo.',
  servidor: 'No pudimos completar la acción. Probá de nuevo en un momento.',
  red: 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo.',
};

/** Texto de vecino para un error. Nunca incluye lo que contestó el servidor. */
export function mensajeErrorMiComercio(codigo: CodigoErrorMiComercio): string {
  return MENSAJES_ERROR[codigo];
}

export const TITULO_MI_COMERCIO = 'Mi comercio';
export const INTRO_MI_COMERCIO =
  'Acá ves los mensajes que los vecinos le mandan a tus comercios. Los podés leer cuando se comprueba que el comercio es tuyo.';
export const TEXTO_CANAL_UNA_VIA =
  'Por ahora el canal es de una sola vía: podés leer lo que te escriben, pero no responder desde acá, y el vecino no ve una respuesta. Los mensajes no traen datos de contacto.';
export const TEXTO_SIN_SESION_BANDEJA = 'Para ver tu bandeja necesitás ingresar con tu cuenta.';
export const TEXTO_CARGANDO = 'Cargando tu bandeja…';
export const TEXTO_SIN_COMERCIOS =
  'Todavía no reclamaste ningún comercio. Para reclamar uno, buscalo en la lista de comercios y elegí «Reclamar este comercio».';
export const TEXTO_SIN_MENSAJES = 'Todavía no recibiste mensajes en este comercio.';
export const TEXTO_BOTON_REINTENTAR = 'Reintentar';
export const TEXTO_COMERCIO_NO_ESTA =
  'No encontramos ese comercio en la lista. Puede que ya no esté publicado o que todavía no esté aprobado.';
export const TEXTO_RECORTE =
  'Se muestran los primeros 100 mensajes, del más antiguo al más nuevo. Puede haber otros que no aparecen acá.';

export const TEXTO_BOTON_RECLAMAR = 'Reclamar este comercio';
export const TITULO_RECLAMO = 'Reclamar la titularidad';
export const TEXTO_AYUDA_RECLAMO =
  'Decinos con qué dato podés demostrar que el comercio es tuyo. Ese dato se guarda cifrado, no se muestra a nadie y no se puede volver a ver.';
export const TEXTO_CONSENTIMIENTO_RECLAMO =
  'Declaro que soy quien está a cargo de este comercio y acepto que se guarde una versión cifrada de ese dato (ley de datos personales 25.326).';
export const TEXTO_RECLAMO_LISTO =
  'Listo: quedó registrado tu reclamo. Desde ahora los vecinos pueden escribirle a este comercio. Vas a poder leer los mensajes en «Mi comercio» cuando se compruebe que es tuyo.';

export const ETIQUETA_METODO: Record<MetodoReclamo, string> = {
  expediente: 'Número de expediente de habilitación',
  cuit: 'CUIT del comercio',
};

/** Texto del estado de titularidad para el titular. */
export function textoEstadoTitularidad(estado: string): string {
  if (estado === 'verificada') return 'Titularidad verificada';
  if (estado === 'reclamada') return 'Titularidad reclamada, todavía sin verificar';
  if (estado === 'rechazada') return 'Titularidad rechazada por moderación';
  return 'Titularidad sin definir';
}

/** Con el reclamo sin comprobar, cuántos mensajes esperan. */
export function textoMensajesEnEspera(cuantos: number): string {
  if (cuantos === 1) return 'Tenés 1 mensaje. Lo vas a poder leer cuando se compruebe que el comercio es tuyo.';
  return `Tenés ${cuantos} mensajes. Los vas a poder leer cuando se compruebe que el comercio es tuyo.`;
}

/** null = válido. Sin eco de lo escrito. */
export function validarReclamo(
  d: { metodo: MetodoReclamo; identificador: string; consentimiento: boolean }
): CodigoErrorMiComercio | null {
  const largo = d.identificador.trim().length;
  if (largo < IDENTIFICADOR_MIN || largo > IDENTIFICADOR_MAX || !d.consentimiento) return 'datos_invalidos';
  return null;
}

/** «12 de diciembre de 2026, 05:47», o «sin fecha» si no hay una válida. */
export function formatearFecha(iso: string | null): string {
  if (iso === null) return 'sin fecha';
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return 'sin fecha';
  return new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'America/Argentina/San_Juan',
  }).format(new Date(t));
}

function esObjeto(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function fechaValida(v: unknown): string | null {
  return typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? v : null;
}

/**
 * Normaliza la respuesta de la bandeja. DESCARTA creado_por_hash y cualquier
 * campo no previsto (anti-PII por construcción) y las filas mal formadas
 * (R15: no se rellenan). Conserva el orden del servidor (cronológico).
 */
export function normalizarBandejas(cuerpo: unknown): BandejaComercio[] | null {
  if (!esObjeto(cuerpo) || !Array.isArray(cuerpo['data'])) return null;
  const salida: BandejaComercio[] = [];
  for (const fila of cuerpo['data'] as unknown[]) {
    if (!esObjeto(fila)) continue;
    const id = fila['comercio_id'];
    const titulo = fila['titulo'];
    if (typeof id !== 'string' || id === '' || typeof titulo !== 'string' || titulo.trim() === '') continue;
    const crudos = Array.isArray(fila['mensajes']) ? (fila['mensajes'] as unknown[]) : [];
    const mensajes: MensajeBandeja[] = [];
    for (const m of crudos) {
      if (!esObjeto(m)) continue;
      const mid = m['id'];
      const texto = m['mensaje'];
      if (typeof mid !== 'string' || typeof texto !== 'string' || texto.trim() === '') continue;
      mensajes.push({ id: mid, texto, fecha: fechaValida(m['created_at']) });
    }
    salida.push({
      comercioId: id,
      titulo: titulo.trim(),
      titularidadEstado: typeof fila['titularidad_estado'] === 'string' ? fila['titularidad_estado'] : '',
      mensajes,
      enEspera: fila['titularidad_estado'] === 'reclamada' && typeof fila['count'] === 'number' ? fila['count'] : 0,
      recortada: crudos.length >= BANDEJA_TOPE_POR_COMERCIO,
    });
  }
  return salida;
}

async function leer(res: RespuestaTransporteMiComercio): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function conToken(deps: DependenciasMiComercio): string {
  const token = deps.token();
  if (token === null || token === '') throw new ErrorMiComercio('sin_sesion');
  return token;
}

/** Carga la bandeja unificada. Lanza ErrorMiComercio (jamás texto del servidor). */
export async function cargarBandejas(deps: DependenciasMiComercio): Promise<BandejaComercio[]> {
  const token = conToken(deps);
  let res: RespuestaTransporteMiComercio;
  try {
    res = await deps.transporte('/api/comercios/relay/mios', {
      method: 'GET',
      headers: { Authorization: 'Bearer ' + token },
    });
  } catch {
    throw new ErrorMiComercio('red');
  }
  if (res.status === 401) throw new ErrorMiComercio('sin_sesion');
  if (res.status === 429) throw new ErrorMiComercio('demasiados');
  if (res.status !== 200) throw new ErrorMiComercio('servidor');
  const bandejas = normalizarBandejas(await leer(res));
  if (bandejas === null) throw new ErrorMiComercio('servidor');
  return bandejas;
}

/** Reclama la titularidad. El identificador viaja una vez y no vuelve a usarse. */
export async function reclamarTitularidad(
  deps: DependenciasMiComercio,
  comercioId: string,
  datos: { metodo: MetodoReclamo; identificador: string; consentimiento: boolean }
): Promise<void> {
  if (validarReclamo(datos) !== null) throw new ErrorMiComercio('datos_invalidos');
  const token = conToken(deps);
  let res: RespuestaTransporteMiComercio;
  try {
    res = await deps.transporte('/api/comercios/' + encodeURIComponent(comercioId) + '/titular', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({
        metodo: datos.metodo,
        identificador: datos.identificador.trim(),
        declaracion_consentimiento: true,
      }),
    });
  } catch {
    throw new ErrorMiComercio('red');
  }
  if (res.status === 201 || res.status === 200) return;
  if (res.status === 401) throw new ErrorMiComercio('sin_sesion');
  if (res.status === 400) throw new ErrorMiComercio('datos_invalidos');
  if (res.status === 404) throw new ErrorMiComercio('no_encontrado');
  if (res.status === 409) throw new ErrorMiComercio('ya_reclamado');
  if (res.status === 429) throw new ErrorMiComercio('demasiados');
  throw new ErrorMiComercio('servidor');
}

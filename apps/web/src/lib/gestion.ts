/**
 * Bandeja de gestión (WP-2.12, fichas «Gestión · Pendientes» y «Gestión ·
 * Decidir con motivo público»): qué espera una decisión, a qué puede pasar cada
 * cosa y cómo se guarda. El servidor es el que valida; acá se dice en palabras.
 */
import { nombreDepartamento } from './departamentos';
import { vozEstadoReporte } from './estadosReporteVecino';
import { fechaYHora } from './fechas';
import { leerCuerpo, type Transporte } from './lectura';
import { CLAVE_TOKEN_SESION } from './sesion';

export type TipoPendiente =
  | 'reporte'
  | 'titularidad'
  | 'oferta'
  | 'comercio'
  | 'recurso'
  | 'oportunidad'
  | 'sello'
  | 'ficha';

export interface Pendiente {
  tipo: TipoPendiente;
  id: string;
  titulo: string;
  texto: string | null;
  estado: string;
  nodo_key: string;
  lugar: string | null;
  entro: string;
  demostracion: boolean;
  comercio: string | null;
  /** Solo en oportunidades: sin prueba revisada no se puede validar. */
  evidencia_revisada: boolean | null;
  /** Solo en oportunidades: en qué se apoya, y a quién nombra. Se publica con ella. */
  prueba: string | null;
  prueba_enlace: string | null;
  nombra: string | null;
  /** Etiquetas y referencias del lugar. */
  tambien: string | null;
}

export interface PaginaDeGestion {
  data: Pendiente[];
  total: number;
  por_pagina: number;
}

/** Cómo se nombra cada tipo en la fila, y en «Vas a pasar {el reporte} a…». */
export const TIPOS: Record<TipoPendiente, { nombre: string; conArticulo: string }> = {
  reporte: { nombre: 'Reporte', conArticulo: 'el reporte' },
  titularidad: { nombre: 'Reclamo de titularidad', conArticulo: 'el reclamo' },
  oferta: { nombre: 'Oferta', conArticulo: 'la oferta' },
  comercio: { nombre: 'Comercio nuevo', conArticulo: 'el comercio' },
  recurso: { nombre: 'Recurso propuesto', conArticulo: 'el recurso' },
  oportunidad: { nombre: 'Oportunidad', conArticulo: 'la oportunidad' },
  sello: { nombre: 'Sello de economía social', conArticulo: 'el pedido de sello' },
  ficha: { nombre: 'Ficha', conArticulo: 'la ficha' },
};

export const nombreDelTipo = (p: Pendiente): string =>
  p.tipo === 'comercio' && p.estado === 'aprobado' ? 'Comercio' : TIPOS[p.tipo].nombre;

/** Los filtros de la bandeja, en orden. Sin tipos: todos los pendientes. */
export const FILTROS = [
  { clave: 'todo', texto: 'Todo', tipos: [] },
  { clave: 'reportes', texto: 'Reportes', tipos: ['reporte'] },
  { clave: 'ofertas', texto: 'Ofertas', tipos: ['oferta'] },
  { clave: 'altas', texto: 'Altas, reclamos y sello', tipos: ['comercio', 'titularidad', 'sello'] },
  { clave: 'comercios', texto: 'Comercios', tipos: [] },
  { clave: 'recursos', texto: 'Recursos propuestos', tipos: ['recurso'] },
  { clave: 'oportunidades', texto: 'Oportunidades', tipos: ['oportunidad'] },
  { clave: 'fichas', texto: 'Fichas', tipos: ['ficha'] },
] as const satisfies readonly { clave: string; texto: string; tipos: readonly TipoPendiente[] }[];

export type ClaveFiltro = (typeof FILTROS)[number]['clave'];

/** El camino que se pide para un filtro, una página y, en «Comercios», un nombre. */
export function caminoDeGestion(filtro: ClaveFiltro, pagina: number, nombre = ''): string {
  const consulta = new URLSearchParams({ pagina: String(pagina) });
  if (filtro === 'comercios') {
    if (nombre.trim() !== '') consulta.set('q', nombre.trim());
    return `/api/gestion/comercios?${consulta}`;
  }
  const tipos = FILTROS.find((f) => f.clave === filtro)?.tipos ?? [];
  if (tipos.length > 0) consulta.set('tipo', tipos.join(','));
  return `/api/gestion/pendientes?${consulta}`;
}

export const conPermiso = (): Record<string, string> => ({
  Authorization: `Bearer ${window.localStorage.getItem(CLAVE_TOKEN_SESION) ?? ''}`,
});
const pedirConPermiso: Transporte = (ruta) => fetch(ruta, { headers: conPermiso() });

export const leerGestion = (camino: string, transporte: Transporte = pedirConPermiso): Promise<PaginaDeGestion> =>
  leerCuerpo<PaginaDeGestion>(camino, ['data'], transporte);

/** «Centro, Capital», o lo que se sepa. */
export function lugarDelPendiente(p: Pendiente): string | null {
  const departamento = nombreDepartamento(p.nodo_key);
  if (p.lugar === null || p.lugar === departamento) return departamento;
  return departamento === null ? p.lugar : `${p.lugar}, ${departamento}`;
}

/** «Entró 3 dic 2026». */
export const cuandoEntro = (p: Pendiente): string => `Entró ${fechaYHora(p.entro)?.split(',')[0] ?? 'sin fecha'}`;

const ESTADOS: Partial<Record<TipoPendiente, Record<string, string>>> = {
  titularidad: { reclamada: 'Por revisar' },
  oferta: { propuesto: 'Pendiente de validación' },
  comercio: { propuesto: 'Por revisar', aprobado: 'Publicado' },
  recurso: { propuesto: 'Propuesto' },
  oportunidad: { detected: 'Recibida', under_review: 'En revisión' },
  sello: { solicitado: 'Por revisar' },
  ficha: { testimonio: 'Testimonio' },
};

/** El estado en palabras; en los reportes, con su marca de avance (decorativa). */
export function estadoEnPalabras(tipo: TipoPendiente, estado: string): { glifo: string | null; texto: string } {
  const voz = tipo === 'reporte' ? vozEstadoReporte(estado) : null;
  return { glifo: voz?.glifo ?? null, texto: voz?.texto ?? ESTADOS[tipo]?.[estado] ?? 'Estado sin clasificar' };
}

export interface Opcion {
  clave: string;
  /** Lo que se elige. */
  texto: string;
  /** Cómo queda: «Vas a pasar el reporte a «{queda}»». */
  queda: string;
  /** Dónde se va a poder leer el motivo. */
  seLee: string;
  pedido: (id: string, motivo: string) => { metodo: 'PATCH' | 'POST'; camino: string; cuerpo: Record<string, string>; /** No hace falta sumarle lo visto. */ yaLlevaLoVisto?: true };
}

const EN_EL_HISTORIAL = 'El motivo ya se puede leer en el historial.';
const EN_EL_REGISTRO = 'El motivo queda en el registro público de la plataforma.';
const EN_SUS_REPORTES = 'El motivo lo lee quien hizo el reporte, en «Tus reportes».';

function opcion(
  coleccion: string,
  campo: 'motivo' | 'justificacion' | 'resolucion',
  estado: string,
  texto: string,
  queda: string,
  seLee = EN_EL_REGISTRO,
  mas: Record<string, string> = {},
): Opcion {
  return {
    clave: [estado, ...Object.values(mas)].join('-'),
    texto,
    queda,
    seLee,
    pedido: (id, motivo) => ({
      metodo: 'PATCH',
      camino: `/api/${coleccion}/${encodeURIComponent(id)}/estado`,
      cuerpo: { estado, ...mas, [campo]: motivo },
    }),
  };
}

const deReporte = (estado: string, texto: string) =>
  opcion('reportes', 'justificacion', estado, texto, texto, estado === 'descartado' ? EN_SUS_REPORTES : EN_EL_HISTORIAL);
const NO_CORRESPONDE = deReporte('descartado', 'No corresponde');
// Los mismos pasos que permite el servidor desde cada estado (ADR-038).
const DE_REPORTE: Record<string, Opcion[]> = {
  received: [deReporte('evaluating', 'En evaluación'), NO_CORRESPONDE],
  evaluating: [deReporte('in_progress', 'En gestión'), NO_CORRESPONDE],
  in_progress: [deReporte('resolved', 'Resuelto'), NO_CORRESPONDE],
};

const delTitular = (accion: 'verificar' | 'rechazar', texto: string, queda: string): Opcion => ({
  clave: accion,
  texto,
  queda,
  seLee: EN_EL_HISTORIAL,
  pedido: (id, motivo) => ({
    metodo: 'POST',
    camino: `/api/comercios/${encodeURIComponent(id)}/titular`,
    cuerpo: { accion, motivo },
  }),
});

/** Para un comercio que todavía no se publicó, también cuando se llega por su código. */
export const DE_COMERCIO_NUEVO: Opcion[] = [
  opcion('comercios', 'justificacion', 'aprobado', 'Publicar', 'Publicado', EN_EL_HISTORIAL),
  opcion('comercios', 'justificacion', 'rechazado', 'No publicar', 'No publicado'),
];

/** Paso previo a validar: sigue en la bandeja, y recién después se puede publicar. */
const PRUEBA_REVISADA: Opcion = {
  clave: 'prueba-revisada',
  texto: 'Prueba revisada (todavía no se publica)',
  queda: 'Prueba revisada',
  seLee: 'Todavía no se publica: sigue en la lista, y ahora se puede validar.',
  pedido: (id, motivo) => ({
    metodo: 'PATCH',
    camino: `/api/oportunidades/${encodeURIComponent(id)}/evidencia`,
    cuerpo: { validationStatus: 'reviewed', motivo },
  }),
};

/** A qué puede pasar, desde el estado en que está. */
export function opcionesDe(p: Pendiente): Opcion[] {
  switch (p.tipo) {
    case 'reporte':
      return DE_REPORTE[p.estado] ?? [];
    case 'titularidad':
      return [
        delTitular('verificar', 'Confirmar que es titular', 'Titular comprobado'),
        delTitular('rechazar', 'No se puede confirmar', 'No confirmado'),
      ];
    case 'oferta':
      return [
        opcion('productos', 'motivo', 'aprobado', 'Publicar', 'Publicada'),
        opcion('productos', 'motivo', 'rechazado', 'No publicar', 'No publicada'),
        opcion('productos', 'motivo', 'archivado', 'Retirar de la vista pública', 'Retirada de la vista pública'),
      ];
    case 'comercio':
      return p.estado === 'aprobado'
        ? [
            opcion('comercios', 'justificacion', 'archivado', 'Retirar de la vista pública', 'Retirado de la vista pública'),
            opcion('comercios', 'justificacion', 'rechazado', 'No corresponde', 'No corresponde'),
          ]
        : DE_COMERCIO_NUEVO;
    case 'recurso':
      return [
        opcion('activos', 'motivo', 'aprobado', 'Publicar en el mapa', 'Publicado'),
        opcion('activos', 'motivo', 'rechazado', 'No publicar', 'No publicado'),
      ];
    case 'oportunidad':
      return [
        ...(p.estado === 'detected' ? [opcion('oportunidades', 'motivo', 'under_review', 'En revisión', 'En revisión')] : []),
        ...(p.estado === 'under_review' && p.evidencia_revisada === true
          ? [opcion('oportunidades', 'motivo', 'validated', 'Validada (se publica)', 'Validada', 'Ya la puede leer cualquiera, con su prueba y los nombres que tenga.')]
          : []),
        ...(p.estado === 'under_review' && p.evidencia_revisada !== true ? [PRUEBA_REVISADA] : []),
        opcion('oportunidades', 'motivo', 'discarded', 'No sigue', 'No sigue'),
      ];
    case 'sello':
      return [
        opcion('mercado/sellos-ess', 'motivo', 'verificado', 'Dar el sello por un año', 'Con sello'),
        opcion('mercado/sellos-ess', 'resolucion', 'retirado', 'No dar el sello', 'Sin sello'),
      ];
    case 'ficha':
      return [
        opcion('fichas-valoracion', 'motivo', 'corroborada', 'Corroborada por una persona', 'Corroborada por una persona', EN_EL_REGISTRO, { corroboracion: 'individual' }),
        opcion('fichas-valoracion', 'motivo', 'corroborada', 'Corroborada en un taller', 'Corroborada en un taller', EN_EL_REGISTRO, { corroboracion: 'taller_comunitario' }),
        opcion('fichas-valoracion', 'motivo', 'descartada', 'No publicar', 'No publicada'),
      ];
  }
}

export const MINIMO_DEL_MOTIVO = 10;
export const largoDelMotivo = (motivo: string): number => motivo.trim().length;

export type Resultado =
  | { ok: true }
  /** `motivo`: hay que reescribirlo. `cambio`: hay que volver a cargar. `sesion`: hay que ingresar de nuevo. */
  | { ok: false; que: 'motivo' | 'cambio' | 'sesion' | 'otra'; texto: string };

export type Escritura = (camino: string, init: RequestInit) => Promise<Response>;

/** Alguien decidió antes. */
export const YA_SE_DECIDIO = 'Alguien ya decidió esto mientras lo mirabas. Actualizá para ver cómo está.';

/** Guarda la decisión. `visto` es lo que se tenía a la vista: si ya cambió, no se pisa. */
export async function guardarDecision(
  elegida: Opcion,
  id: string,
  motivo: string,
  visto: Pick<Pendiente, 'estado' | 'entro'>,
  escribir: Escritura = (camino, init) => fetch(camino, init),
  permiso: () => Record<string, string> = conPermiso,
): Promise<Resultado> {
  const { metodo, camino, cuerpo, yaLlevaLoVisto } = elegida.pedido(id, motivo.trim());
  // Un reclamo de titularidad se reconoce por cuándo entró: el estado es el mismo si ahora lo pide otra persona.
  const conLoVisto = { ...cuerpo, ...(yaLlevaLoVisto ? {} : metodo === 'POST' ? { entro: visto.entro } : { desde: visto.estado }) };
  const no = (que: 'motivo' | 'cambio' | 'sesion' | 'otra', texto: string): Resultado => ({ ok: false, que, texto });
  let respuesta: Response;
  try {
    respuesta = await escribir(camino, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...permiso() },
      body: JSON.stringify(conLoVisto),
    });
  } catch {
    return no('cambio', 'Se cortó la conexión y no sabemos si se guardó. Actualizá para ver cómo está.');
  }
  if (respuesta.ok) return { ok: true };
  const error = await respuesta
    .json()
    .then((c: { error?: unknown }) => String(c.error ?? ''))
    .catch(() => '');
  switch (respuesta.status) {
    case 400:
      if (error.includes('datos personales')) {
        return no('motivo', 'El motivo parece incluir datos personales. Sacalos y probá de nuevo.');
      }
      if (error.includes('transición')) return no('cambio', 'Desde el estado en que está ahora no puede pasar a ese.');
      return no('motivo', 'No pudimos guardar con ese motivo. Escribilo de otra forma y probá de nuevo.');
    case 401:
      return no('sesion', 'Tu sesión se venció y no se guardó nada. Ingresá de nuevo: lo que escribiste sigue acá.');
    case 403:
      return no('otra', 'Tu cuenta no tiene permiso para decidir sobre esto.');
    case 404:
      return no('otra', 'No lo encontramos. Puede que ya no exista o que el código esté incompleto.');
    case 409:
      if (error.includes('sigue igual')) return no('cambio', 'Alguien que pasó dijo que sigue igual. Actualizá para ver qué contó.');
      if (error.includes('otra respuesta')) return no('cambio', 'Llegó otra respuesta mientras lo revisabas. Actualizá para verla.');
      return error.includes('ya está en estado')
        ? no('cambio', 'Ya estaba en ese estado.')
        : no('cambio', YA_SE_DECIDIO);
    case 429:
      return no('otra', 'Hiciste muchos pedidos seguidos y no se guardó nada. Esperá un minuto y probá de nuevo.');
    default:
      return no('otra', 'Algo salió mal de nuestro lado y no se guardó nada. Probá de nuevo en unos minutos.');
  }
}

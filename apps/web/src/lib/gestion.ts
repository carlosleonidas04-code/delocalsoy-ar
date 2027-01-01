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
  | 'oferta'
  | 'comercio'
  | 'recurso'
  | 'oportunidad'
  | 'sello'
  | 'ficha'
  | 'testimonio'
  | 'aporte';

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
  /** Solo en ofertas: el comercio tiene un freno puesto (5.13). */
  comercio_frenado?: boolean;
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
  oferta: { nombre: 'Oferta', conArticulo: 'la oferta' },
  comercio: { nombre: 'Comercio nuevo', conArticulo: 'el comercio' },
  recurso: { nombre: 'Recurso propuesto', conArticulo: 'el recurso' },
  oportunidad: { nombre: 'Oportunidad', conArticulo: 'la oportunidad' },
  sello: { nombre: 'Sello de economía social', conArticulo: 'el pedido de sello' },
  ficha: { nombre: 'Ficha', conArticulo: 'la ficha' },
  testimonio: { nombre: 'Testimonio', conArticulo: 'el testimonio' },
  aporte: { nombre: 'Dato de un lugar', conArticulo: 'el dato' },
};

export const nombreDelTipo = (p: Pendiente): string =>
  p.tipo === 'comercio' && p.estado === 'aprobado' ? 'Comercio' : TIPOS[p.tipo].nombre;

/** Los filtros de la bandeja, en orden. Sin tipos: todos los pendientes. */
export const FILTROS = [
  { clave: 'todo', texto: 'Todo', tipos: [] },
  { clave: 'reportes', texto: 'Reportes', tipos: ['reporte'] },
  { clave: 'ofertas', texto: 'Ofertas', tipos: ['oferta'] },
  { clave: 'altas', texto: 'Altas y sello', tipos: ['comercio', 'sello'] },
  { clave: 'comercios', texto: 'Comercios', tipos: [] },
  { clave: 'recursos', texto: 'Recursos propuestos', tipos: ['recurso'] },
  { clave: 'oportunidades', texto: 'Oportunidades', tipos: ['oportunidad'] },
  { clave: 'fichas', texto: 'Fichas', tipos: ['ficha'] },
  { clave: 'testimonios', texto: 'Testimonios', tipos: ['testimonio'] },
  { clave: 'aportes', texto: 'Datos de lugares', tipos: ['aporte'] },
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
  oferta: { propuesto: 'Pendiente de validación' },
  comercio: { propuesto: 'Por revisar', aprobado: 'Publicado' },
  recurso: { propuesto: 'Propuesto' },
  oportunidad: { detected: 'Recibida', under_review: 'En revisión' },
  sello: { solicitado: 'Por revisar' },
  ficha: { testimonio: 'Testimonio' },
  testimonio: { espera: 'Por revisar' },
  aporte: { espera: 'Por revisar' },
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
  /** No va al registro: lo lee solo el comercio. */
  soloDelComercio?: boolean;
  pedido: (id: string, motivo: string) => { metodo: 'PATCH'; camino: string; cuerpo: Record<string, string> };
}

const EN_EL_HISTORIAL = 'El motivo ya se puede leer en el historial.';
const EN_EL_REGISTRO = 'El motivo queda en el registro público de la plataforma.';
const EN_SUS_OFERTAS = 'El motivo lo lee solo el comercio.';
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
  resolved: [NO_CORRESPONDE],
};

/** Desde su página, en cualquier estado: deja de verse y no vuelve (EV-364). */
export const SACAR_UN_REPORTE: Opcion[] = [{ ...NO_CORRESPONDE, texto: 'No corresponde: deja de verse y no vuelve' }];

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
    case 'oferta':
      return [
        opcion('productos', 'motivo', 'aprobado', 'Publicar', 'Publicada'),
        ...[
          opcion('productos', 'motivo', 'rechazado', 'No publicar', 'No publicada', EN_SUS_OFERTAS),
          opcion('productos', 'motivo', 'archivado', 'Retirar de la vista pública', 'Retirada de la vista pública', EN_SUS_OFERTAS),
        ].map((o) => (p.comercio === null ? { ...o, seLee: EN_EL_REGISTRO } : { ...o, soloDelComercio: true })),
      ];
    case 'comercio':
      return p.estado === 'aprobado'
        ? [
            opcion('comercios', 'justificacion', 'archivado', 'Retirar de la vista pública', 'Retirado de la vista pública'),
            opcion('comercios', 'justificacion', 'rechazado', 'No corresponde', 'No corresponde'),
          ]
        : DE_COMERCIO_NUEVO;
    case 'recurso':
      // Un lugar que propuso un vecino no trae el punto, y quien lo propuso lee el motivo (WP-3.8).
      return p.tambien === null
        ? [
            opcion('activos', 'motivo', 'aprobado', 'Publicar en el mapa', 'Publicado'),
            opcion('activos', 'motivo', 'rechazado', 'No publicar', 'No publicado'),
          ]
        : [
            opcion('activos', 'motivo', 'aprobado', 'Publicar', 'Publicado', 'Ya está en «Qué hay», sin el nombre de quien lo propuso.'),
            opcion('activos', 'motivo', 'rechazado', 'No publicar', 'No publicado', 'El motivo lo lee quien lo propuso y queda en el registro público.'),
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
    case 'testimonio':
      return [
        opcion('patrimonio/observaciones', 'motivo', 'publicado', 'Publicar', 'Publicado', 'Ya se lee en la ficha del lugar, sin el nombre de quien lo contó.'),
        opcion('patrimonio/observaciones', 'motivo', 'no_publicado', 'No publicar', 'No publicado'),
      ];
    case 'aporte':
      return [
        opcion('lugares/aportes', 'motivo', 'publicado', 'Publicar', 'Publicado', 'Ya se lee en la ficha del lugar, sin el nombre de quien lo contó.'),
        opcion('lugares/aportes', 'motivo', 'no_publicado', 'No publicar', 'No publicado'),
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
  visto: Pick<Pendiente, 'estado'>,
  escribir: Escritura = (camino, init) => fetch(camino, init),
  permiso: () => Record<string, string> = conPermiso,
): Promise<Resultado> {
  const { metodo, camino, cuerpo } = elegida.pedido(id, motivo.trim());
  const conLoVisto = { ...cuerpo, desde: visto.estado };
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
      if (error.includes('el motivo tiene')) return no('motivo', 'El motivo tiene un enlace o una cuenta. Sacalo y probá de nuevo.');
      if (error.includes('transición')) return no('cambio', 'Desde el estado en que está ahora no puede pasar a ese.');
      return no('motivo', 'No pudimos guardar con ese motivo. Escribilo de otra forma y probá de nuevo.');
    case 401:
      return no('sesion', 'Tu sesión se venció y no se guardó nada. Ingresá de nuevo: lo que escribiste sigue acá.');
    case 403:
      if (error.includes('tu comercio')) return no('otra', 'Es de tu comercio: la tiene que mirar otra persona del equipo.');
      if (error.includes('tu testimonio')) return no('otra', 'Es tu testimonio: lo tiene que mirar otra persona del equipo.');
      if (error.includes('que propusiste')) return no('otra', 'Es un lugar que propusiste: lo tiene que mirar otra persona del equipo.');
      if (error.includes('contaste vos')) return no('otra', 'Lo contaste vos: lo tiene que mirar otra persona del equipo.');
      return no('otra', 'Tu cuenta no tiene permiso para decidir sobre esto.');
    case 404:
      return no('otra', 'No lo encontramos. Puede que ya no exista o que el código esté incompleto.');
    case 409:
      if (error.includes('habilitación comprobada')) return no('otra', 'Es comida y el comercio no tiene la habilitación comprobada: así no se puede publicar.');
      if (error.includes('sigue igual')) return no('cambio', 'Alguien que pasó dijo que sigue igual. Actualizá para ver qué contó.');
      if (error.includes('lo destrabó tu respuesta')) return no('otra', 'Lo destrabó tu respuesta: lo tiene que cerrar otra persona del equipo.');
      return error.includes('ya está en estado')
        ? no('cambio', 'Ya estaba en ese estado.')
        : no('cambio', YA_SE_DECIDIO);
    case 429:
      return no('otra', 'Hiciste muchos pedidos seguidos y no se guardó nada. Esperá un minuto y probá de nuevo.');
    default:
      return no('otra', 'Algo salió mal de nuestro lado y no se guardó nada. Probá de nuevo en unos minutos.');
  }
}

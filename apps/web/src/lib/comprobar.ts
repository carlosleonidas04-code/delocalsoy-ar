/**
 * DELocalSoy.AR — Lo que lee «Comprobar un registro» (WP-2.18, `rol-auditoria`):
 * la historia de algo por su código, un sello por su huella y el control de todo
 * el registro (ADR-096).
 */
import { vozEstadoReporte } from './estadosReporteVecino';
import { FallaLectura, leerCuerpo, type Transporte } from './lectura';
import { selloEnPalabras } from './sellosEnPalabras';

export type Clase = 'reporte' | 'comercio' | 'oportunidad';
export interface Paso {
  type: string;
  occurred_at: string;
  estado?: string;
  motivo?: string;
  /** Cuántas personas lo confirmaron: van en un solo paso. */
  cuantos?: number;
}
export interface Historia {
  codigo: string;
  clase: Clase;
  titulo: string | null;
  pasos: Paso[];
}
export interface SelloComprobado {
  type: string;
  occurred_at: string;
  control: 'coincide' | 'no_coincide' | 'sin_control';
}
export interface ControlDelRegistro {
  guardados: number;
  controlados: number;
  no_coinciden: number;
  controlado_en: string;
}

/** Lo que devuelve la ruta en `data`, o null si dice que no existe: eso acá es una respuesta, no una falla. */
async function leerUno<T>(camino: string, transporte?: Transporte): Promise<T | null> {
  try {
    return (await leerCuerpo<{ data: T }>(camino, [], transporte)).data;
  } catch (error) {
    if (error instanceof FallaLectura && error.codigo === '404') return null;
    throw error;
  }
}

export const leerHistoria = (codigo: string, transporte?: Transporte): Promise<Historia | null> =>
  leerUno<Historia>(`/api/sellos/historia?codigo=${encodeURIComponent(codigo)}`, transporte);

export const leerHuella = (huella: string, transporte?: Transporte): Promise<SelloComprobado | null> =>
  leerUno<SelloComprobado>(`/api/sellos/comprobar?huella=${encodeURIComponent(huella)}`, transporte);

export async function leerControl(_clave?: string, transporte?: Transporte): Promise<ControlDelRegistro> {
  const control = await leerUno<ControlDelRegistro>('/api/sellos/control', transporte);
  if (control === null) throw new FallaLectura('otra', '/api/sellos/control', '404');
  return control;
}

/** La huella lista para buscar, o null si falta o está incompleta. */
export function huellaCompleta(escrita: string): string | null {
  const huella = escrita.replace(/\s+/g, '');
  if (/^[0-9a-f]+$/i.test(huella)) return huella.length === 64 ? huella.toLowerCase() : null;
  // Las de las cargas iniciales son un nombre, no un cálculo («seed-subnodo-…»).
  return huella.length >= 8 && huella.length <= 200 && !huella.includes('…') ? huella : null;
}

/** El código listo para buscar, o null si no puede ser uno. */
export function codigoPosible(escrito: string): string | null {
  const codigo = escrito.trim();
  return /^[A-Za-z0-9_-]{1,64}$/.test(codigo) ? codigo : null;
}

export const CLASES: Readonly<Record<Clase, string>> = {
  reporte: 'Reporte',
  comercio: 'Comercio',
  oportunidad: 'Oportunidad',
};

const ESTADOS: Readonly<Record<Exclude<Clase, 'reporte'>, Readonly<Record<string, string>>>> = {
  comercio: { propuesto: 'Por revisar', aprobado: 'Publicado', rechazado: 'Rechazado', archivado: 'Archivado' },
  oportunidad: {
    detected: 'Recibida',
    under_review: 'En revisión',
    validated: 'Validada',
    prioritized: 'Priorizada',
    in_development: 'En desarrollo',
    active: 'Activa',
    implemented: 'Hecha',
    paused: 'En pausa',
    archived: 'Archivada',
    discarded: 'Descartada',
  },
};

/** Qué pasó en un paso, sin decir quién lo hizo. */
export function pasoEnPalabras(clase: Clase, { type, estado, cuantos }: Paso): string {
  if (type === 'reporte.recibido') return 'Se recibió';
  if (type === 'reporte.corroborado') {
    return cuantos === 1 ? '1 persona lo confirmó' : `${cuantos ?? 0} personas lo confirmaron`;
  }
  if (type.endsWith('.estado_cambiado') && estado !== undefined) {
    const texto = clase === 'reporte' ? vozEstadoReporte(estado)?.texto : ESTADOS[clase][estado];
    if (texto !== undefined) return `Pasó a «${texto}»`;
  }
  return selloEnPalabras(type).replace(/\.$/, '');
}

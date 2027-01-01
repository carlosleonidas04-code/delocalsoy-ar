/**
 * Murales y arte del lugar (WP-3.10): lo que se lee, lo que se manda y cómo se
 * dice. Textos de docs/pantallas/FICHAS_PANTALLAS_MURALES.md.
 */
import {
  PESO_DE_FOTO,
  type CasoDeMural,
  type FichaDeMural,
  type MiMural,
  type MiMuralEntero,
  type MuralConmigo,
  type MuralEnLista,
  type MuralesDelLugar,
  type MuralSumado,
  type PaginaDeMurales,
  type PruebaDeMural,
} from '@delocalsoy/contracts';
import { distanciaMetrosLatLon } from './artefactoA1';
import { fechaCorta } from './fechas';
import { conPermiso } from './gestion';
import { leerCuerpo, leerLista, leerUno, type Transporte } from './lectura';
import type { Fallo, Respuesta } from './titulares';

const RUTA = '/api/murales';
export const RUTA_DE_MURALES = RUTA;
export const caminoDeUno = (id: string): string => `${RUTA}/${encodeURIComponent(id)}`;
export const caminoDelMio = (id: string): string => `${RUTA}/mios/${encodeURIComponent(id)}`;
export const RUTA_DE_GESTION = '/api/gestion/murales';

// ── Direcciones ──

export const hashDeMurales = (clave: string): string => `#/murales/${clave}`;
export const hashDeMural = (id: string): string => `#/mural/${encodeURIComponent(id)}`;
export const hashDeSumarMural = (clave: string): string => `#/murales/${clave}/sumar`;
/** Uno que todavía no está, o sin elegir. */
export const hashDeEsMiMural = (clave: string): string => `#/murales/${clave}/es-mio`;
export const hashDeEsEste = (id: string): string => `#/mural/${encodeURIComponent(id)}/es-mio`;
export const hashDeAvisarMural = (id: string): string => `#/mural/${encodeURIComponent(id)}/avisar`;
export const MIS_MURALES = '#/mi/murales';
export const hashDeMiMural = (id: string): string => `#/mi/murales/${encodeURIComponent(id)}`;

// ── Lo que se lee ──

const conSesion: Transporte = (ruta) => fetch(ruta, { headers: conPermiso() });
export const leerMurales = (lugar: string, transporte?: Transporte): Promise<MuralesDelLugar | null> =>
  leerUno<MuralesDelLugar>(`${RUTA}?${new URLSearchParams({ lugar })}`, transporte);
export const leerMural = (id: string, transporte?: Transporte): Promise<FichaDeMural | null> => leerUno<FichaDeMural>(caminoDeUno(id), transporte);
export const leerConmigo = (id: string): Promise<MuralConmigo | null> => leerUno<MuralConmigo>(`${caminoDeUno(id)}/conmigo`, conSesion);
export const leerSumados = (): Promise<MuralSumado[]> => leerLista<MuralSumado>(`${RUTA}/sumados`, conSesion);
export const leerMisMurales = (): Promise<MiMural[]> => leerLista<MiMural>(`${RUTA}/mios`, conSesion);
export const leerMiMural = (id: string): Promise<MiMuralEntero | null> => leerUno<MiMuralEntero>(caminoDelMio(id), conSesion);
export const leerCasos = (camino: string): Promise<PaginaDeMurales> => leerCuerpo<PaginaDeMurales>(camino, ['data'], conSesion);
export const leerConSesion = <T>(camino: string): Promise<T | null> => leerUno<T>(camino, conSesion);

// ── Cómo se dice ──

export const SIN_NOMBRE = 'Mural sin nombre';
export const nombreDe = (m: { nombre: string | null }): string => m.nombre ?? SIN_NOMBRE;

/** «Ana», «Ana y Beto», «Ana, Beto y Cami». */
export const enFila = (nombres: readonly string[]): string =>
  nombres.length < 2 ? (nombres[0] ?? '') : `${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}`;

export const deQuienEs = (m: Pick<MuralEnLista, 'artistas' | 'dominio_publico' | 'autor'>): string =>
  m.artistas.length > 0 ? `de ${enFila(m.artistas)}` : m.dominio_publico && m.autor !== null ? `de ${m.autor}` : 'Espera a su artista';
export const tieneArtista = (m: Pick<MuralEnLista, 'artistas' | 'dominio_publico'>): boolean => m.artistas.length > 0 || m.dominio_publico;

export interface Punto { lat: number; lng: number }
/** Sin más precisión de la que hace falta para caminar. */
export const aCuanto = (metros: number): string => {
  if (metros < 50) return 'acá nomás';
  return metros < 1000 ? `a ${Math.max(1, Math.round(metros / 50)) * 50} m` : `a ${(metros / 1000).toLocaleString('es-AR', { maximumFractionDigits: 1 })} km`;
};
export const metrosHasta = (desde: Punto | null, m: Pick<MuralEnLista, 'punto'>): number | null =>
  desde === null || m.punto === null ? null : distanciaMetrosLatLon(desde.lat, desde.lng, m.punto.lat, m.punto.lng);

export type Orden = 'cerca' | 'nombre';
const { compare } = new Intl.Collator('es-AR', { numeric: true });
const porNombre = (a: MuralEnLista, b: MuralEnLista): number =>
  // Los que no tienen nombre van al final, por su calle.
  Number(a.nombre === null) - Number(b.nombre === null) || compare(a.nombre ?? a.donde, b.nombre ?? b.donde) || compare(a.id, b.id);
/** Por cercanía o por nombre, nunca por otra cosa. Sin punto marcado, va después de los que lo tienen. */
export const ordenar = (murales: readonly MuralEnLista[], orden: Orden, desde: Punto | null): MuralEnLista[] =>
  [...murales].sort((a, b) => {
    if (orden === 'nombre') return porNombre(a, b);
    return (metrosHasta(desde, a) ?? Infinity) - (metrosHasta(desde, b) ?? Infinity) || porNombre(a, b);
  });

/** null: no quiso, no hay señal o el teléfono no puede. No sale del navegador. */
export const dondeEstoy = (): Promise<Punto | null> =>
  new Promise((listo) => {
    if (!navigator.geolocation) return listo(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => listo({ lat: coords.latitude, lng: coords.longitude }),
      () => listo(null),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
    );
  });

export const QUE_PRUEBA: Record<PruebaDeMural, { opcion: string; corto: string }> = {
  boceto: { opcion: 'Un boceto o el diseño', corto: 'un boceto' },
  proceso: { opcion: 'Fotos de cuando lo pintabas', corto: 'fotos pintándolo' },
  publicacion: { opcion: 'Una publicación tuya de antes, con fecha', corto: 'una publicación de antes' },
  firma: { opcion: 'Tu firma en el mural', corto: 'su firma en el mural' },
};
export const quePide = ({ foto, mensajes, aportes }: { foto: boolean; mensajes: boolean; aportes: boolean }): string =>
  enFila([...(foto ? ['foto'] : []), ...(mensajes ? ['mensajes'] : []), ...(aportes ? ['aportes'] : [])]) || 'que se vea solo su nombre';

export function comoEstaElMio(m: MiMural): string {
  if (m.mural_estado === 'no_publicado') return 'No se publica';
  if (m.mural_estado === 'otra_foto') return 'Hace falta otra foto';
  if (m.estado === 'pide_mas') return 'Hacen falta más pruebas';
  if (m.estado === 'no_comprobado') return 'No lo pudimos comprobar';
  if (m.estado === 'espera' || m.mural_estado === 'espera') return 'Lo estamos comprobando';
  return m.se_ve_la_foto ? 'Se ve con foto' : 'Se ve sin foto';
}
export const COMO_ESTA_EL_SUMADO: Record<MuralSumado['estado'], string> = {
  espera: 'Lo está mirando la moderación',
  otra_foto: 'Hace falta otra foto',
  publicado: 'Ya está en la lista',
  no_publicado: 'No se publica',
  sacado: 'Ya no está',
};
export const QUE_CASO: Record<CasoDeMural['tipo'], string> = {
  sugerido: 'Mural sugerido',
  reclamo: 'Dice que es suyo',
  disputa: 'Dos personas o más lo reclaman',
  cuenta: 'Cuenta para aportes',
  aviso: 'Avisaron que algo está mal',
};
export const elDia = (fecha: string): string => fechaCorta(fecha) ?? 'sin fecha';
export const mayuscula = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);

// ── Lo que no salió ──

/** Lo que dice el servidor de estos casos ya viene en palabras y sin repetir lo escrito. */
const SE_MUESTRA = new Set(['foto', 'sacado']);
export function porQueNoElMural(r: Fallo): string {
  if (r.codigo === 'texto') return 'Lo que escribiste tiene un teléfono, un correo, una red o datos de una persona. Escribilo sin eso.';
  if (r.codigo === 'codigo') return 'Ese código no es. Probá con el que ves ahora.';
  if (r.codigo === 'segundo_paso') return 'Todavía no activaste el segundo paso. Activalo desde Mi cuenta y volvé.';
  if (r.codigo === 'cambio_concurrente') return 'Esto cambió mientras lo mirabas. Volvé a la lista y abrilo de nuevo.';
  if (r.codigo !== undefined && SE_MUESTRA.has(r.codigo)) return mayuscula(r.error) + '.';
  switch (r.estado) {
    case 0:
      return 'Se cortó la conexión y no sabemos si llegó. Fijate cómo está antes de mandarlo de nuevo.';
    case 400:
      return 'Hay algo que no podemos guardar así. Revisalo y probá de nuevo.';
    case 401:
      return 'Tu sesión se venció y no se guardó nada. Ingresá de nuevo: lo que escribiste sigue acá.';
    case 403:
      return r.error.includes('otra persona') ? mayuscula(r.error) + '.' : 'Tu cuenta no puede hacer esto.';
    case 404:
      return 'Esto ya no está. Puede que haya cambiado mientras lo mirabas.';
    case 409:
      return r.error === '' ? 'Esto cambió mientras lo mirabas.' : mayuscula(r.error) + '.';
    case 429:
      return 'Hiciste muchos pedidos seguidos y no se guardó nada. Probá de nuevo más tarde.';
    case 503:
      return 'Por ahora no se puede. Probá de nuevo en un rato.';
    default:
      return 'Algo salió mal de nuestro lado y no se guardó nada. Probá de nuevo en unos minutos.';
  }
}

// ── Subir una foto ──

const LADO = 1600;
/**
 * La del teléfono pesa más de lo que se recibe: se achica acá, y de paso pierde
 * la ubicación antes de salir. Si el navegador no puede, va como está.
 */
export async function achicar(archivo: File): Promise<Blob> {
  try {
    const imagen = await createImageBitmap(archivo);
    const escala = Math.min(1, LADO / Math.max(imagen.width, imagen.height));
    const lienzo = document.createElement('canvas');
    lienzo.width = Math.round(imagen.width * escala);
    lienzo.height = Math.round(imagen.height * escala);
    lienzo.getContext('2d')!.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
    imagen.close();
    const chica = await new Promise<Blob | null>((listo) => lienzo.toBlob(listo, 'image/jpeg', 0.85));
    return chica ?? archivo;
  } catch {
    return archivo;
  }
}

/** El servidor arma las fotos de a una: si está con la de otra persona, se espera un momento y se vuelve a probar. */
const VECES = 5;
const ESPERA_MS = 2000;
export async function subirFoto(foto: Blob, para: 'mural' | 'prueba_mural', vez = 1): Promise<Respuesta<{ id: string }>> {
  if (foto.size > PESO_DE_FOTO) return { ok: false, estado: 413, error: '', falta: [] };
  let respuesta: Response;
  try {
    respuesta = await fetch(`${RUTA}/fotos?para=${para}`, { method: 'POST', headers: { 'Content-Type': foto.type || 'application/octet-stream', ...conPermiso() }, body: foto });
  } catch {
    return { ok: false, estado: 0, error: '', falta: [] };
  }
  const leido = (await respuesta.json().catch(() => ({}))) as { data?: { id: string }; error?: unknown };
  if (respuesta.status === 503 && respuesta.headers.get('Retry-After') !== null && vez < VECES) {
    await new Promise((listo) => setTimeout(listo, ESPERA_MS));
    return subirFoto(foto, para, vez + 1);
  }
  return respuesta.ok && leido.data !== undefined ? { ok: true, datos: leido.data } : { ok: false, estado: respuesta.status, error: String(leido.error ?? ''), falta: [] };
}
export function porQueNoLaFoto({ estado, error }: Fallo): string {
  switch (estado) {
    case 0:
      return 'Se cortó la conexión y la foto no subió. Probá de nuevo.';
    case 400:
    case 415:
      return 'No pudimos leer esa foto. Tiene que ser JPG, PNG o WebP.';
    case 401:
      return 'Tu sesión se venció. Ingresá de nuevo: lo que escribiste sigue acá.';
    case 409:
      return mayuscula(error) + '.';
    case 413:
      return 'Esa foto pesa demasiado. Probá con una de menos de 3 MB.';
    case 429:
      return 'Subiste muchas fotos hoy. Probá mañana.';
    case 503:
      return error.includes('otra foto') ? 'Estamos con otra foto. Probá de nuevo en un momento.' : 'Por ahora no se pueden subir fotos. Probá más tarde.';
    default:
      return 'La foto no subió. Probá de nuevo en unos minutos.';
  }
}

// ── Lo que falta ──

export interface DondeEscrito { donde: string; nombre: string; lat: string; lng: string }
export const DONDE_VACIO: DondeEscrito = { donde: '', nombre: '', lat: '', lng: '' };
export const puntoDe = ({ lat, lng }: DondeEscrito): Punto | null => (lat === '' || lng === '' ? null : { lat: Number(lat), lng: Number(lng) });
export const faltaEnDonde = (d: DondeEscrito, foto: string | null): string | null =>
  d.donde.trim().length < 3 ? 'Contá en qué calle o esquina está.' : foto === null ? 'Sumá una foto del mural.' : null;

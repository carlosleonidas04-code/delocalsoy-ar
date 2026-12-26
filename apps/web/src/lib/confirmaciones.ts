/** «¿Pasaste por ahí?» (WP-3.4a): contar cómo está algo que se reportó, y seguirlo. La ubicación no sale del teléfono. */
import type { ConfirmacionesDeReporte, ReporteDetalle, ReporteSeguido, RespuestaConfirmacion } from '@delocalsoy/contracts';
import { deducirCausa, type CausaFalla } from '../components/FallaEnPalabras';
import { RADIO_PRE_CHEQUEO_M, distanciaMetrosLatLon } from './artefactoA1';
import { fechaCorta } from './fechas';
import { conPermiso, type Escritura, type Opcion } from './gestion';
import { leerLista, leerUno, FallaLectura } from './lectura';

export type { ConfirmacionesDeReporte, ReporteSeguido, RespuestaConfirmacion };

export const LARGO_NOTA = 280;
export const OBSERVADO = 'Observado: alguien que pasó dice que sigue igual.';

const RESPUESTAS: ReadonlyArray<[RespuestaConfirmacion, string]> = [
  ['se_arreglo', 'Se arregló'],
  ['sigue_igual', 'Sigue igual'],
  ['cambio_parcial', 'Cambió, pero no del todo'],
];
export const RESPUESTA_EN_PALABRAS = Object.fromEntries(RESPUESTAS) as Record<RespuestaConfirmacion, string>;

/** «Se arregló» de algo sin resolver pide una foto, y las fotos son del WP-3.4b. */
export const respuestasPara = (estado: ReporteDetalle['estado']) =>
  estado === 'resolved' ? RESPUESTAS : RESPUESTAS.filter(([r]) => r !== 'se_arreglo');

/** Cuántos dicen que se arregló, sin cifra por debajo de 5. */
export const cuantosDicenQueSeArreglo = (n: ReporteDetalle['se_arreglo']): string =>
  n === 'pocas' ? 'Pocas confirmaciones todavía.' : `${n} personas confirman que se arregló.`;

/** Si estaba cerca, o null si el teléfono no lo sabe con esa precisión. */
export function estabaCerca(
  punto: { lat: number; lng: number },
  yo: { latitude: number; longitude: number; accuracy: number },
): boolean | null {
  const distancia = distanciaMetrosLatLon(punto.lat, punto.lng, yo.latitude, yo.longitude);
  if (distancia + yo.accuracy <= RADIO_PRE_CHEQUEO_M) return true;
  if (distancia - yo.accuracy > RADIO_PRE_CHEQUEO_M) return false;
  return yo.accuracy > RADIO_PRE_CHEQUEO_M ? null : distancia <= RADIO_PRE_CHEQUEO_M;
}

/** Con tope de espera: sin señal, el teléfono puede no contestar nunca. */
export const preguntarSiEstaCerca = (punto: { lat: number; lng: number }): Promise<boolean | null> =>
  new Promise((listo) => {
    if (!navigator.geolocation) {
      listo(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => listo(estabaCerca(punto, coords)),
      () => listo(null),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
    );
  });

export interface Respuesta {
  respuesta: RespuestaConfirmacion;
  estaba_cerca: boolean | null;
  nota: string;
}
export type ResultadoDeContar = 'guardada' | 'ya_respondiste' | 'datos_personales' | { causa: CausaFalla };

export async function contarComoEsta(
  id: string,
  { nota, ...resto }: Respuesta,
  escribir: Escritura = (camino, init) => fetch(camino, init),
  permiso: () => Record<string, string> = conPermiso,
): Promise<ResultadoDeContar> {
  let respuesta: Response;
  try {
    respuesta = await escribir(`/api/reportes/${encodeURIComponent(id)}/confirmaciones`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...permiso() },
      body: JSON.stringify({ ...resto, ...(nota.trim() === '' ? {} : { nota: nota.trim() }) }),
    });
  } catch {
    return { causa: 'sinConexion' };
  }
  if (respuesta.ok) return 'guardada';
  const codigo = await respuesta
    .json()
    .then((c: { codigo?: unknown }) => c.codigo)
    .catch(() => null);
  if (codigo === 'ya_respondiste' || codigo === 'datos_personales') return codigo;
  return { causa: respuesta.status === 403 ? 'visitante' : deducirCausa({ estado: respuesta.status }) };
}

const conCuenta = (ruta: string) => fetch(ruta, { headers: conPermiso() });

/** Para quien modera. */
export async function leerConfirmaciones(id: string): Promise<ConfirmacionesDeReporte> {
  const ruta = `/api/gestion/reportes/${encodeURIComponent(id)}/confirmaciones`;
  const datos = await leerUno<ConfirmacionesDeReporte>(ruta, conCuenta);
  if (datos === null) throw new FallaLectura('noExiste', ruta, '404');
  return datos;
}

export const noSePuedeCerrar = (desde: string): string =>
  `No se puede marcar como resuelto: alguien dijo que sigue igual el ${fechaCorta(desde) ?? 'día que pasó'}. Revisalo o esperá otra confirmación.`;

/** Mientras esté observado, el paso posible es contar en público qué se comprobó. */
export function conObservado(opciones: readonly Opcion[], desde: string | null): readonly Opcion[] {
  if (desde === null) return opciones;
  const revisar: Opcion = {
    clave: 'observacion-revisada',
    texto: 'Revisé lo que contaron (todavía no se cierra)',
    queda: 'Revisado',
    seLee: 'Ya se puede leer en el historial. Si no estaba resuelto, ahora se puede marcar como resuelto.',
    pedido: (id, motivo) => ({
      metodo: 'POST',
      camino: `/api/reportes/${encodeURIComponent(id)}/observacion/revision`,
      cuerpo: { observado_desde: desde, justificacion: motivo },
      yaLlevaLoVisto: true,
    }),
  };
  return [revisar, ...opciones.filter((o) => o.clave !== 'resolved')];
}

export const leerSeguidos = (_cuenta?: string): Promise<ReporteSeguido[]> => leerLista<ReporteSeguido>('/api/me/reportes-seguidos', conCuenta);

const RELACIONES: Record<ReporteSeguido['relacion'][number], string> = {
  reporte: 'Lo reportaste',
  corroboracion: 'Lo corroboraste',
  confirmacion: 'Contaste cómo estaba',
};
export const queHiciste = (relacion: ReporteSeguido['relacion']): string => relacion.map((r) => RELACIONES[r]).join(' · ');

// El último cambio que esta cuenta ya vio en este teléfono: con eso se sabe qué es novedad (#594).
const CLAVE_VISTO = 'delocalsoy.seguidos.visto';

/** Devuelve hasta dónde se había visto y anota lo de ahora. Null: es la primera visita. */
export function anotarVisita(cuenta: string, seguidos: readonly ReporteSeguido[]): string | null {
  try {
    const antes = JSON.parse(window.localStorage.getItem(CLAVE_VISTO) ?? 'null') as { cuenta: string; hasta: string } | null;
    const hasta = seguidos.map((r) => r.ultimo_cambio?.en ?? '').sort().at(-1) ?? '';
    window.localStorage.setItem(CLAVE_VISTO, JSON.stringify({ cuenta, hasta }));
    return antes?.cuenta === cuenta && typeof antes.hasta === 'string' ? antes.hasta : null;
  } catch {
    return null;
  }
}

export const esNovedad = ({ ultimo_cambio }: Pick<ReporteSeguido, 'ultimo_cambio'>, visto: string | null): boolean =>
  visto !== null && ultimo_cambio !== null && ultimo_cambio.en > visto;

/** «Recuperar una cuenta» (8.1): lo que se dice de cada pedido y por qué no salió algo. Sin React. */
import type { RecuperacionAbierta, RecuperacionEnLista, TipoDeCuenta } from '@delocalsoy/contracts';
import { fechaYHora } from './fechas';
import { leerLista, leerUno, type Transporte } from './lectura';
import { conPermiso } from './gestion';
import type { Fallo } from './titulares';

export const RUTA_DE_CUENTAS = '/api/gestion/cuentas';
const conSesion: Transporte = (ruta) => fetch(ruta, { headers: conPermiso() });
export const leerPedidos = (camino: string): Promise<RecuperacionEnLista[]> => leerLista<RecuperacionEnLista>(camino, conSesion);
export const caminoDelPedido = (id: string): string => `${RUTA_DE_CUENTAS}/${encodeURIComponent(id)}`;
export const leerPedido = (camino: string): Promise<RecuperacionAbierta | null> => leerUno<RecuperacionAbierta>(camino, conSesion);

export const QUE_CUENTA: Record<TipoDeCuenta, string> = { modera: 'Modera', vende: 'Vende', vecino: 'Vecino o vecina' };
export const nombreDe = (p: Pick<RecuperacionEnLista, 'nombre'>): string => p.nombre ?? 'Sin nombre visible';
export const cuando = (fecha: string): string => fechaYHora(fecha) ?? 'sin fecha';

export type Etapa = 'comprobar' | 'sin_salir' | 'espera' | 'falta_otra' | 'lista' | 'no_fue';
/** En qué está. La otra persona puede confirmar sin esperar a que pasen las 24 horas. */
export function etapaDe(p: RecuperacionEnLista, ahora = Date.now()): Etapa {
  if (p.estado === 'no_fui_yo') return 'no_fue';
  if (p.estado === 'pedida') return 'comprobar';
  if (p.se_puede_desde === null) return 'sin_salir';
  if (Date.parse(p.se_puede_desde) > ahora) return 'espera';
  return p.falta_otra ? 'falta_otra' : 'lista';
}
export function enQueEsta(p: RecuperacionEnLista, ahora = Date.now()): string {
  switch (etapaDe(p, ahora)) {
    case 'comprobar':
      return `Lo pidió el ${cuando(p.pedida_en)}`;
    case 'sin_salir':
      return 'El aviso está saliendo';
    case 'espera':
      return `Avisado el ${cuando(p.aviso_salio_en!)}. Falta esperar${p.falta_otra ? ' y otra persona del equipo' : ''}`;
    case 'falta_otra':
      return 'Falta otra persona del equipo';
    case 'lista':
      return 'Ya se puede';
    case 'no_fue':
      return 'Contestó «No fui yo»';
  }
}

/** Empezó a vender o a moderar con el pedido ya avisado: el servidor no lo va a dejar sacar. */
export const yaNoAlcanza = (p: Pick<RecuperacionAbierta, 'estado' | 'tipo' | 'ok_persona'>): boolean => p.estado === 'avisada' && p.tipo !== 'vecino' && !p.ok_persona;

export type Marca = 'si' | 'no' | 'todavia';
/** Qué falta para avisar, o null. */
export function queFalta(tipo: TipoDeCuenta, m: { correo: Marca | null; persona: Marca | null }, sinRelacion: boolean): string | null {
  if (m.correo !== 'si' || (tipo !== 'vecino' && m.persona !== 'si')) return 'Todavía no alcanza para comprobarlo.';
  return sinRelacion ? null : 'Marcá que no es alguien cercano.';
}

export function porQueNoLaRecuperacion(r: Fallo): string {
  if (r.codigo === 'codigo') return 'Ese código no es. Probá con el que ves ahora.';
  if (r.codigo === 'segundo_paso') return 'Todavía no activaste el segundo paso. Activalo desde Mi cuenta y volvé.';
  switch (r.estado) {
    case 0:
      return 'Se cortó la conexión y no sabemos si llegó. Fijate cómo está antes de probar de nuevo.';
    case 401:
      return 'Tu sesión se venció y no se cambió nada. Ingresá de nuevo.';
    case 403:
      return 'Esto lo tiene que hacer otra persona del equipo.';
    case 404:
    case 409:
      return 'El pedido cambió o todavía no se puede. Volvé a la lista y abrilo de nuevo.';
    case 422:
      return r.error.includes('motivo') ? 'El motivo tiene datos de una persona. Escribilo sin eso.' : 'Todavía no alcanza para comprobarlo.';
    case 429:
      return 'Hiciste muchos intentos seguidos. Esperá unos minutos y probá de nuevo.';
    case 503:
      return 'Todavía no se pueden mandar correos, y sin avisarle a la persona no se puede sacar.';
    default:
      return 'No pudimos guardarlo. Probá de nuevo en un momento.';
  }
}

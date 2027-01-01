/**
 * Las promociones de una oferta (5.8, parte C; D-MA-2): cómo se leen, qué se
 * revisa antes de mandar y por qué no salió. El tachado lo calcula el servidor.
 */
import { PROMOCION, ataUnSorteo, type PromocionPropia } from '@delocalsoy/contracts';
import { enCentavos } from './cargarOferta';
import { conPermiso } from './gestion';
import { leerCuerpo } from './lectura';
import type { OfertaMia } from './misOfertas';
import { precio } from './ofertasFrenadas';
import { mandar, type Fallo, type Respuesta } from './titulares';

export type { PromocionPropia };

export const hashPromociones = (comercioId: string): string => `#/mi/comercio/${encodeURIComponent(comercioId)}/promociones`;
export const hashNuevaPromocion = (comercioId: string, ofertaId?: string): string => `${hashPromociones(comercioId)}/nueva${ofertaId === undefined ? '' : `/${encodeURIComponent(ofertaId)}`}`;

/** «2027-01-20» → «20/01/2027». */
export const fecha = (dia: string): string => dia.slice(0, 10).split('-').reverse().join('/');
const sumarDias = (dia: string, cuantos: number): string => new Date(Date.parse(dia) + cuantos * 86_400_000).toISOString().slice(0, 10);

// ── Lo que lee cualquiera ──

export interface PromocionALaVista {
  forma: 'precio' | 'llevas_pagas';
  lleva: number | null;
  paga: number | null;
  limite: string | null;
  desde: string;
  hasta: string;
  precio_antes_centavos: number | null;
}

/** La que está en curso, de lo que contesta una ruta pública. Si no se entiende, null: no se inventa un descuento. */
export function promocionDe(oferta: Record<string, unknown>): PromocionALaVista | null {
  const p = oferta.promocion as Partial<PromocionALaVista> | null | undefined;
  if (typeof p !== 'object' || p === null || typeof p.desde !== 'string' || typeof p.hasta !== 'string') return null;
  const antes = oferta.precio_antes_centavos;
  const comun = { limite: typeof p.limite === 'string' ? p.limite : null, desde: p.desde, hasta: p.hasta };
  if (p.forma === 'precio' && typeof antes === 'number') return { ...comun, forma: 'precio', lleva: null, paga: null, precio_antes_centavos: antes };
  if (p.forma === 'llevas_pagas' && typeof p.lleva === 'number' && typeof p.paga === 'number') return { ...comun, forma: 'llevas_pagas', lleva: p.lleva, paga: p.paga, precio_antes_centavos: null };
  return null;
}

// ── Lo que mira quien la puso ──

/** «$ 2.800» o «Llevás 3 y pagás 2». */
export const queEs = (p: Pick<PromocionPropia, 'forma' | 'precio_centavos' | 'lleva' | 'paga'>): string =>
  p.forma === 'precio' ? precio(p.precio_centavos) : `Llevás ${p.lleva} y pagás ${p.paga}`;
export const renglonDe = (p: PromocionPropia): string =>
  [p.precio_antes_centavos === null ? '' : `Antes ${precio(p.precio_antes_centavos)}`, `del ${fecha(p.desde)} al ${fecha(p.hasta)}`, p.limite ?? ''].filter(Boolean).join(' · ');

/** Sobre cuáles se puede poner. Lo decide el servidor; esto evita ofrecer las que seguro que no. */
export const puedeTenerPromocion = (o: OfertaMia): boolean =>
  o.estado === 'aprobado' && o.precio_centavos !== null && o.promocion === null && o.falta.length === 0 && o.estado_vigencia !== 'vencida';

export interface PrecioDeAntes {
  precio_antes_centavos: number | null;
  puede_desde: string | null;
}
const caminoDe = (ofertaId: string): string => `/api/productos/${encodeURIComponent(ofertaId)}`;
export const leerPrecioDeAntes = async (ofertaId: string): Promise<PrecioDeAntes> =>
  (await leerCuerpo<{ data: PrecioDeAntes }>(`${caminoDe(ofertaId)}/precio-antes`, [], (ruta) => fetch(ruta, { headers: conPermiso() }))).data;

// ── Ponerla ──

export interface FormularioDePromocion {
  forma: '' | PromocionPropia['forma'];
  precio: string;
  lleva: string;
  paga: string;
  desde: string;
  hasta: string;
  limite: string;
}
export const promocionVacia = (hoy: string): FormularioDePromocion => ({ forma: '', precio: '', lleva: '', paga: '', desde: hoy, hasta: '', limite: '' });
export interface FaltaEnPromocion {
  campo: keyof FormularioDePromocion;
  texto: string;
}

/** Lo primero que falta, o lo que se manda. */
export function revisarPromocion(f: FormularioDePromocion, oferta: Pick<OfertaMia, 'precio_centavos' | 'version'>, antes: PrecioDeAntes | null, hoy: string): FaltaEnPromocion | { cuerpo: object } {
  const no = (campo: FaltaEnPromocion['campo'], texto: string): FaltaEnPromocion => ({ campo, texto });
  if (f.forma === '') return no('forma', 'Elegí qué promoción es.');
  const entero = (t: string): number => (/^\d{1,2}$/.test(t.trim()) ? Number(t) : NaN);
  const [centavos, lleva, paga] = [enCentavos(f.precio), entero(f.lleva), entero(f.paga)];
  if (f.forma === 'precio') {
    if (antes !== null && antes.precio_antes_centavos === null) return no('forma', sinPrecioDeAntes(antes));
    if (f.precio.trim() === '') return no('precio', 'Poné el precio con la promoción.');
    if (centavos === null) return no('precio', 'Revisá el precio. Escribilo así: 1500 o 1.500,50');
    if (centavos >= (oferta.precio_centavos ?? 0)) return no('precio', 'Tiene que ser más bajo que el precio de hoy.');
    if (antes !== null && centavos >= antes.precio_antes_centavos!) return no('precio', `Tiene que ser más bajo que ${precio(antes.precio_antes_centavos)}, que es el precio que tuvo en los últimos días.`);
  } else {
    if (!(lleva >= 2 && lleva <= PROMOCION.lleva_hasta)) return no('lleva', `Contá cuántas llevan: de 2 a ${PROMOCION.lleva_hasta}.`);
    if (!(paga >= 1 && paga < lleva)) return no('paga', 'Contá cuántas pagan: al menos una, y menos de las que llevan.');
  }
  if (f.desde === '') return no('desde', 'Poné desde cuándo.');
  if (f.desde < hoy) return no('desde', 'No puede empezar antes de hoy.');
  if (f.desde > sumarDias(hoy, PROMOCION.antes)) return no('desde', `Se puede dejar lista hasta ${PROMOCION.antes} días antes.`);
  if (f.hasta === '') return no('hasta', 'Poné hasta cuándo dura. Sin fecha de fin no se publica.');
  if (f.hasta < f.desde) return no('hasta', 'Termina antes de empezar. Revisá las fechas.');
  if (f.hasta > sumarDias(f.desde, PROMOCION.dura - 1)) return no('hasta', `Dura ${PROMOCION.dura} días como mucho.`);
  if (ataUnSorteo(f.limite)) return no('limite', SORTEO);
  const limite = f.limite.trim() === '' ? null : f.limite.trim();
  const que = f.forma === 'precio' ? { forma: f.forma, precio_centavos: centavos } : { forma: f.forma, lleva, paga };
  return { cuerpo: { version: oferta.version, ...que, limite, desde: f.desde, hasta: f.hasta } };
}
const SORTEO = 'No se puede atar un sorteo a una compra.';

export const sinPrecioDeAntes = ({ puede_desde }: PrecioDeAntes): string =>
  puede_desde === null ? 'Todavía no podés poner un precio más bajo: la oferta tiene que estar 7 días a la vista al precio de siempre.' : `Podés poner un precio más bajo desde el ${fecha(puede_desde)}.`;

export const ponerPromocion = (ofertaId: string, cuerpo: object): Promise<Respuesta<PromocionPropia>> => mandar('POST', `${caminoDe(ofertaId)}/promocion`, cuerpo);
export const apagarPromocion = (ofertaId: string): Promise<Respuesta<null>> => mandar('DELETE', `${caminoDe(ofertaId)}/promocion`);

/** Por qué no salió, en palabras. Nunca repite lo que contestó el servidor. */
export function porQueNoLaPromocion({ codigo, estado }: Fallo, que: 'poner' | 'apagar'): string {
  switch (codigo) {
    case 'sorteo':
      return SORTEO;
    case 'texto':
      return 'No se publicó: el límite dice algo que no puede ir, como un teléfono, una cuenta o «sin TACC». Sacalo y probá de nuevo.';
    case 'precio':
      return 'El precio tiene que ser más bajo que el de hoy y que el que tuvo en los últimos días.';
    case 'sin_precio_de_antes':
      return 'Todavía no podés poner un precio más bajo: la oferta tiene que estar 7 días a la vista al precio de siempre.';
    case 'fecha':
      return 'Revisá las fechas: puede empezar hoy o dentro de 30 días, y dura 30 días como mucho.';
    case 'ya_hay_promocion':
      return 'Esta oferta ya tiene una promoción sin terminar. Fijate en «Promociones» cómo quedó.';
    case 'no_hay_promocion':
      return 'Esta promoción ya no estaba. Volvé a abrir «Promociones».';
    case 'cambio_en_revision':
      return 'Hay un cambio de precio de esta oferta en revisión. Cuando salga, podés poner la promoción.';
    case 'cambio_concurrente':
      return 'Esta oferta cambió en otro teléfono. Volvé a abrirla para ver a qué precio quedó.';
    case 'sin_revisar':
    case 'sin_precio':
      return 'A la oferta le falta un dato. Abrila en «Mis ofertas», completala y guardala.';
    case 'no_se_ve':
    case 'ya_termino':
      return 'Esta oferta ya no está a la vista. Fijate en «Mis ofertas».';
    case 'falta_para_publicar':
      return 'No se publicó: a tu comercio le falta algo. Fijate en «Mis ofertas».';
    case 'comercio_frenado':
      return 'No se publicó: tu comercio está frenado.';
    case 'no_es_titular':
      return 'Ya no figurás como titular de este comercio. Fijate en Mi comercio.';
  }
  switch (estado) {
    case 0:
      return que === 'poner'
        ? 'Se cortó la conexión y no sabemos si llegó. Tocá el botón de nuevo: no se publica dos veces.'
        : 'Se cortó la conexión y no sabemos si se apagó. Volvé a abrir «Promociones».';
    case 400:
      return 'Hay un dato que no podemos guardar así. Revisalos y probá de nuevo.';
    case 401:
      return 'Tu sesión se venció y no se guardó nada. Ingresá de nuevo.';
    case 403:
      return 'Tu cuenta no puede hacer esto.';
    case 404:
      return 'No encontramos esta oferta. Puede que ya no esté.';
    case 429:
      return 'Hiciste muchos cambios hoy y este no se guardó. Probá de nuevo más tarde.';
    default:
      return 'Algo salió mal de nuestro lado y no se guardó nada. Probá de nuevo en unos minutos.';
  }
}

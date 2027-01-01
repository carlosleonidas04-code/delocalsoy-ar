// Slice 4 del rediseño del territorio — «Ofertas»: lectura pública del
// catálogo del Mercado de Proximidad (GET /api/productos, MK-3b #426). Capa
// pura (sin DOM) para probar con vitest: normalización defensiva de la
// respuesta, orden fijo, y textos en lenguaje de vecino (OP-R1).
//
// Reglas que sostiene:
//  - R15: «sin precio cargado» jamás se muestra como 0 ni se estima; una
//    vigencia que no entendemos se dice «sin clasificar», no se inventa.
//  - Anti-ranking: orden alfabético fijo, sin ordenar por precio ni por
//    antigüedad; la vitrina informa, no clasifica a los comercios.
//  - Ley 25.326: la oferta no trae contacto (v1 sin datos de contacto) y la
//    pantalla no pide ni muestra datos de personas.
//  - v1 sin pagos: se dice que acá no se compra ni se paga.

import { etiquetaNodoVecino, etiquetaZonaVecino } from './comerciosVitrinaTexto';
import { promocionDe, type PromocionALaVista } from './promociones';

export type VigenciaOferta = 'sin_vigencia' | 'programada' | 'vigente' | 'vencida' | 'sin_clasificar';

export interface OfertaItem {
  id: string;
  nombre: string;
  categoria: string | null;
  /** El de hoy: con una promoción en curso, el de la promoción. */
  precio_centavos: number | null;
  promocion: PromocionALaVista | null;
  vigencia_desde: string | null;
  vigencia_hasta: string | null;
  vigencia: VigenciaOferta;
  comercio: { id: string | null; titulo: string | null; rubro: string | null; nodo_key: string | null; subnodo_key: string | null };
}

/** Límite de la paginación v1 del servidor (take 100, declarado en MK-0). */
export const LIMITE_OFERTAS_SERVIDOR = 100;

const VIGENCIAS: ReadonlySet<string> = new Set(['sin_vigencia', 'programada', 'vigente', 'vencida']);

function texto(v: unknown): string | null {
  return typeof v === 'string' && v.trim() !== '' ? v.trim() : null;
}

/** Normaliza GET /api/productos; null si la respuesta no es una lista legible. */
export function normalizarListaOfertas(payload: unknown): OfertaItem[] | null {
  if (payload === null || typeof payload !== 'object') return null;
  const base = payload as { success?: unknown; data?: unknown };
  if (base.success === false || !Array.isArray(base.data)) return null;
  const salida: OfertaItem[] = [];
  for (const crudo of base.data) {
    if (crudo === null || typeof crudo !== 'object') continue;
    const o = crudo as Record<string, unknown>;
    const id = texto(o.id);
    const nombre = texto(o.nombre);
    if (id === null || nombre === null) continue; // sin identidad no se muestra (R15)
    const c = o.comercio !== null && typeof o.comercio === 'object' ? (o.comercio as Record<string, unknown>) : {};
    const v = typeof o.estado_vigencia === 'string' ? o.estado_vigencia : '';
    salida.push({
      id,
      nombre,
      categoria: texto(o.categoria),
      precio_centavos:
        typeof o.precio_centavos === 'number' && Number.isInteger(o.precio_centavos) && o.precio_centavos >= 0 ? o.precio_centavos : null,
      promocion: promocionDe(o),
      vigencia_desde: texto(o.vigencia_desde),
      vigencia_hasta: texto(o.vigencia_hasta),
      vigencia: VIGENCIAS.has(v) ? (v as VigenciaOferta) : 'sin_clasificar',
      comercio: {
        id: texto(c.id),
        titulo: texto(c.titulo),
        rubro: texto(c.rubro),
        nodo_key: texto(c.nodo_key),
        subnodo_key: texto(c.subnodo_key),
      },
    });
  }
  return salida;
}

/** Orden fijo y neutro: alfabético por nombre y, a igualdad, por comercio. */
export function ordenarOfertas(ofertas: OfertaItem[]): OfertaItem[] {
  return [...ofertas].sort(
    (a, b) => a.nombre.localeCompare(b.nombre, 'es') || (a.comercio.titulo ?? '').localeCompare(b.comercio.titulo ?? '', 'es')
  );
}

export interface FiltrosOfertas {
  nodo: string; // '' = todos los nodos
  busqueda: string;
  soloVigentes: boolean;
}

export const FILTROS_OFERTAS_INICIALES: FiltrosOfertas = { nodo: '', busqueda: '', soloVigentes: false };

/** La búsqueda del servidor exige 2 a 60 caracteres; fuera de eso no se envía. */
export function busquedaValida(busqueda: string): boolean {
  const q = busqueda.trim();
  return q.length >= 2 && q.length <= 60;
}

export function construirConsultaOfertas(f: FiltrosOfertas): string {
  const partes: string[] = [];
  if (f.nodo !== '') partes.push('nodo=' + encodeURIComponent(f.nodo));
  if (busquedaValida(f.busqueda)) partes.push('q=' + encodeURIComponent(f.busqueda.trim()));
  if (f.soloVigentes) partes.push('vigente=true');
  return partes.length === 0 ? '' : '?' + partes.join('&');
}

export function hayFiltros(f: FiltrosOfertas): boolean {
  return f.nodo !== '' || busquedaValida(f.busqueda) || f.soloVigentes;
}

// ---- Textos -------------------------------------------------------------

export const TITULO_OFERTAS = 'Ofertas de los comercios';
export const INTRO_OFERTAS =
  'Lo que ofrecen los comercios aprobados del territorio. Acá no se compra ni se paga: las ofertas son informativas.';
export const NOTA_ORDEN_OFERTAS = 'Las ofertas se muestran en orden alfabético, sin ranking.';
export const MENSAJE_CARGANDO_OFERTAS = 'Cargando las ofertas…';
export const MENSAJE_ERROR_OFERTAS = 'No pudimos cargar las ofertas. Revisá tu conexión y probá de nuevo.';
export const MENSAJE_OFERTAS_VACIAS = 'Todavía no hay ofertas publicadas.';
export const MENSAJE_OFERTAS_SIN_RESULTADOS = 'No encontramos ofertas con esos filtros. Probá con otra búsqueda o quitá algún filtro.';
export const AVISO_LIMITE_OFERTAS =
  'Mostramos las primeras ' + String(LIMITE_OFERTAS_SERVIDOR) + ' ofertas. Afiná la búsqueda para ver otras.';
export const AVISO_BUSQUEDA_CORTA = 'Para buscar por nombre escribí al menos 2 letras.';
export const TEXTO_BOTON_BUSCAR = 'Buscar';
export const TEXTO_BOTON_REINTENTAR_OFERTAS = 'Probar de nuevo';
export const TEXTO_VER_COMERCIO = 'Ver el comercio';
export const TEXTO_BOTON_LIMPIAR = 'Quitar filtros';
export const ETIQUETA_TODOS_LOS_NODOS = 'Todos los nodos';
export const ETIQUETA_SOLO_VIGENTES = 'Mostrar solo ofertas vigentes';

export function textoCantidadOfertas(n: number): string {
  return n === 1 ? '1 oferta' : String(n) + ' ofertas';
}

/** Precio en pesos desde centavos enteros, formato es-AR; sin dato se dice. */
export function textoPrecio(centavos: number | null): string {
  if (centavos === null) return 'Sin precio cargado';
  const pesos = Math.floor(centavos / 100);
  const resto = centavos % 100;
  const enteros = String(pesos).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return '$ ' + enteros + (resto === 0 ? '' : ',' + String(resto).padStart(2, '0'));
}

/** AAAA-MM-DD → DD/MM/AAAA; null si no se puede leer. */
export function fechaLegible(iso: string | null): string | null {
  if (iso === null) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m === null ? null : m[3] + '/' + m[2] + '/' + m[1];
}

/** Vigencia con palabra (nunca solo color) y la fecha que corresponda. */
export function textoVigencia(o: Pick<OfertaItem, 'vigencia' | 'vigencia_desde' | 'vigencia_hasta'>): string {
  const desde = fechaLegible(o.vigencia_desde);
  const hasta = fechaLegible(o.vigencia_hasta);
  switch (o.vigencia) {
    case 'vigente':
      return hasta !== null ? 'Vigente hasta el ' + hasta : 'Vigente';
    case 'programada':
      return desde !== null ? 'Empieza el ' + desde : 'Programada, todavía no empezó';
    case 'vencida':
      return (hasta !== null ? 'Venció el ' + hasta : 'Vencida') + ' (sigue publicada para que se vea su fecha)';
    case 'sin_vigencia':
      return 'Sin fechas de vigencia declaradas';
    default:
      return 'Vigencia sin clasificar';
  }
}

/** «frutas_secas» → «Frutas secas»; sin dato se dice. */
export function textoCategoria(categoria: string | null): string {
  if (categoria === null) return 'Categoría sin dato';
  const legible = categoria.replace(/[-_]+/g, ' ').trim();
  return legible === '' ? 'Categoría sin dato' : legible.charAt(0).toUpperCase() + legible.slice(1);
}

/** Dónde se ofrece: comercio, rubro y zona, diciendo lo que falta. */
export function textoComercioDeOferta(c: OfertaItem['comercio']): string {
  const nombre = c.titulo ?? 'Comercio sin nombre';
  const rubro = c.rubro ?? 'rubro sin dato';
  const zona = etiquetaZonaVecino(c.subnodo_key);
  const nodo = c.nodo_key === null ? null : etiquetaNodoVecino(c.nodo_key);
  return nombre + ' · ' + rubro + (zona !== null ? ' · ' + zona : '') + (nodo !== null ? ' · ' + nodo : '');
}

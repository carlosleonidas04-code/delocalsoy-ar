// Fase 5 (#968) — textos de «Más · Cuidados» en lenguaje de vecino (OP-R1,
// épica #724). Capa pura para probar con vitest.
//  - ADR-069 / Ley 25.326: solo agregados con al menos 5 personas; nunca una
//    fila de persona; con menos de 5 no se muestra ni el número.
//  - R15: lo que no hay se dice («sin cupo declarado», «todavía no hay»); nunca
//    un cero que no se midió. Los estados los DECLARA la organización.
//  - R5 / ADR-036: orden cronológico declarado, sin ranking ni puntaje.

import type { OfertaCuidado, EstadoOfertaCuidado, ModalidadCuidado } from './cuidadosVitrina';
import { fechaCortaVecino, etiquetaNodoVecino, etiquetaZonaVecino } from './comerciosVitrinaTexto';

export const TITULO_CUIDADOS = 'Cuidados: apoyos que ofrecen las organizaciones';
export const INTRO_CUIDADOS =
  'Acá ves qué apoyos de cuidado ofrecen organizaciones y cooperativas de tu zona. Es solo para mirar: todavía no se puede pedir apoyo desde esta pantalla.';
export const NOTA_ORDEN_CUIDADOS =
  'Se muestran en el orden en que se publicaron, de la más antigua a la más reciente, sin ranking ni puntajes.';
export const NOTA_ESTADOS = 'La disponibilidad la declara cada organización; no la calculamos nosotros.';

export const MENSAJE_CARGANDO_OFERTAS = 'Cargando las ofertas de cuidado…';
export const MENSAJE_ERROR_OFERTAS = 'No pudimos cargar las ofertas de cuidado. Revisá tu conexión y probá de nuevo.';
export const MENSAJE_OFERTAS_VACIAS = 'Todavía no hay ofertas de cuidado publicadas.';
export const MENSAJE_OFERTAS_SIN_RESULTADOS = 'No hay ofertas con esos filtros. Probá con otro nodo u otro tipo de apoyo.';
export const AVISO_TOPE_OFERTAS = 'Mostramos las primeras 200 ofertas. Elegí un nodo o un tipo de apoyo para ver otras.';
export const TEXTO_BOTON_REINTENTAR = 'Probar de nuevo';
export const TEXTO_BOTON_LIMPIAR = 'Quitar filtros';
export const ETIQUETA_TODOS_NODOS = 'Todos los nodos';
export const ETIQUETA_TODAS_CATEGORIAS = 'Todos los tipos de apoyo';
export const TEXTO_PUBLICADA_POR = 'Publicada por una organización o cooperativa.';
export const TEXTO_REGISTRO_OFICIAL = 'Tiene un registro oficial enlazado.';

export const TITULO_DEMANDAS = 'Cuántas personas pidieron apoyo';
export const INTRO_DEMANDAS =
  'Siempre en total y nunca con datos de personas. Solo mostramos totales cuando hay al menos 5 personas, para cuidar la privacidad.';
export const MENSAJE_CARGANDO_DEMANDAS = 'Cargando el total de pedidos de apoyo…';
export const MENSAJE_ERROR_DEMANDAS = 'No pudimos cargar el total de pedidos de apoyo. Probá de nuevo.';
export const MENSAJE_DEMANDAS_INSUFICIENTES =
  'Todavía no hay suficientes pedidos para mostrar un total. Lo mostramos recién cuando hay al menos 5 personas.';
export const NOTA_DESGLOSE_OCULTO =
  'No mostramos el desglose porque alguna parte tiene menos de 5 personas y podría identificarlas.';

const CATEGORIAS: Record<string, string> = {
  movilidad_desplazamientos: 'Movilidad y desplazamientos',
  tareas_del_hogar: 'Tareas del hogar',
  compras_y_gestiones: 'Compras y gestiones',
  compania_y_participacion: 'Compañía y participación',
  comunicacion_apoyada: 'Comunicación con apoyo',
  apoyo_educativo: 'Apoyo educativo',
  apoyo_laboral: 'Apoyo laboral',
  cuidado_de_ninos: 'Cuidado de niñas y niños',
  tramites_digitales: 'Trámites digitales',
  transporte_acompanado: 'Transporte acompañado',
};

/** Tipo de apoyo en llano; un código desconocido no se muestra crudo. */
export function etiquetaCategoriaCuidado(categoria: string): string {
  return CATEGORIAS[categoria] ?? 'Tipo de apoyo sin clasificar';
}

const MODALIDADES: Record<ModalidadCuidado, string> = {
  presencial: 'En un lugar fijo (presencial)',
  domiciliaria: 'En el domicilio de la persona',
  remota: 'A distancia',
  sin_clasificar: 'Modalidad sin clasificar',
};
export function etiquetaModalidad(m: ModalidadCuidado): string {
  return MODALIDADES[m];
}

const ESTADOS: Record<EstadoOfertaCuidado, string> = {
  activa: '✓ Disponible',
  saturada: '✕ Sin cupo por ahora',
  pausada: 'Pausada por la organización',
  sin_clasificar: 'Disponibilidad sin clasificar',
};
/** Estado con palabra (nunca solo color); lo declara la organización. */
export function etiquetaEstadoOferta(e: EstadoOfertaCuidado): string {
  return ESTADOS[e];
}

export function textoCupo(cupo: number | null): string {
  if (cupo === null) return 'Cupo sin declarar';
  return 'Cupo declarado: ' + String(cupo) + (cupo === 1 ? ' persona' : ' personas');
}

export function textoFormacion(acreditada: boolean, fuente: string | null): string {
  if (!acreditada) return 'No declara formación acreditada';
  return fuente === null ? 'Formación acreditada' : 'Formación acreditada, según: ' + fuente;
}

export function textoPublicada(iso: string | null): string {
  const corta = iso === null ? null : fechaCortaVecino(iso);
  return corta === null ? 'Fecha de publicación sin dato' : 'Publicada el ' + corta.slice(8, 10) + '/' + corta.slice(5, 7) + '/' + corta.slice(0, 4);
}

export function textoDondeCuidados(o: Pick<OfertaCuidado, 'nodo_key' | 'subnodo_key'>): string {
  const nodo = o.nodo_key === null ? 'Nodo sin dato' : etiquetaNodoVecino(o.nodo_key);
  const zona = etiquetaZonaVecino(o.subnodo_key);
  return zona === null ? nodo : nodo + ' · ' + zona;
}

export function textoCantidadOfertasCuidado(n: number): string {
  return n === 1 ? '1 oferta' : String(n) + ' ofertas';
}

export function textoTotalDemandas(total: number): string {
  return String(total) + ' personas pidieron apoyo';
}

export function textoGrupoDemandas(etiqueta: string, total: number): string {
  return etiqueta + ': ' + String(total);
}

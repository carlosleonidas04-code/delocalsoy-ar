// Slice 5 del rediseño del territorio — «Pedidos a Vialidad y seguimiento» en
// lenguaje de vecino. Capa de textos pura (sin DOM) para probar con vitest el
// criterio OP-R1 (nada de siglas ni jerga) y las reglas de honestidad:
//  - R15: «sin respuesta» es un estado DERIVADO por el servidor (plazo vencido
//    sin respuesta registrada); la pantalla lo muestra tal como llega, no lo
//    calcula. Un estado desconocido se dice «sin clasificar», no se muestra crudo.
//  - Sin puntaje ni ranking: solo cantidades y estados; el orden es fijo (por
//    fecha de presentación y, a igualdad, por tema).
//  - «X de 15 presentados» honesto el primer día: «0 de 15», no una lista
//    inventada. Los 15 pedidos de la nota son contenido documental, no filas.
//  - ADR-027 / Ley 25.326: sin firmantes ni nombres; no se muestran la fuente
//    interna ni los identificadores técnicos (clave del pedido, claves de tema).
// Los textos libres del servidor (cobertura, fuente) NO se muestran: se arman
// acá a partir de las cantidades.

import { fechaCortaVecino } from './comerciosVitrinaTexto';
import type { PedidoPublico, TableroPedidosDPV } from './pedidosDPV';

export const TITULO_PEDIDOS = 'Pedidos a Vialidad — Valle de Iglesia (piloto)';

export const INTRO_PEDIDOS =
  'Qué le pide la comunidad a Vialidad Provincial y qué respondió. Cada pedido muestra su estado y su historia. ' +
  '«Sin respuesta» quiere decir que venció el plazo y todavía no hay una respuesta registrada.';

export const NOTA_SIN_PUNTAJE = 'Mostramos cantidades y estados, sin puntajes ni comparaciones.';

export const MENSAJE_CARGANDO_PEDIDOS = 'Cargando los pedidos del Valle de Iglesia…';
export const MENSAJE_ERROR_PEDIDOS = 'No pudimos cargar los pedidos. Revisá tu conexión y probá de nuevo.';
export const MENSAJE_PEDIDOS_VACIO =
  'Todavía no se presentó ningún pedido. Cuando se presente el primero, va a aparecer acá con su fecha.';

export const MENSAJE_CARGANDO_SEGUIMIENTO = 'Cargando el seguimiento del pedido…';
export const MENSAJE_ERROR_SEGUIMIENTO = 'No pudimos cargar el seguimiento de este pedido. Probá de nuevo.';
export const MENSAJE_SEGUIMIENTO_NO_DISPONIBLE = 'Este pedido ya no está disponible.';

export const TEXTO_BOTON_REINTENTAR = 'Probar de nuevo';
export const TEXTO_BOTON_VER_SEGUIMIENTO = 'Ver el seguimiento';
export const TEXTO_BOTON_CARGANDO = 'Cargando…';

export const TITULO_LINEA_DE_TIEMPO = 'Cómo avanzó';
export const NOTA_LINEA_DE_TIEMPO = 'Cada paso sale de los registros fechados del pedido.';
export const TEXTO_SIN_PASOS = 'Todavía no hay pasos registrados.';
export const TITULO_EVIDENCIA = 'Lo que reportaron los vecinos';
export const TEXTO_SIN_EVIDENCIA = 'Este pedido todavía no tiene reportes de vecinos asociados.';

const ESTADOS: Record<string, string> = {
  presentado: 'En espera de respuesta',
  sin_respuesta: '✕ Sin respuesta: venció el plazo',
  respondido_en_plazo: '✓ Respondido en plazo',
  respondido_tardio: 'Respondido fuera de plazo',
};

/** Estado en llano, con palabra (nunca solo color); un código desconocido no se muestra crudo. */
export function etiquetaEstadoPedidoVecino(estado: string): string {
  return ESTADOS[estado] ?? 'Estado sin clasificar';
}

/** «3 de 15 pedidos presentados»; sin total esperado se dice solo lo presentado. */
export function textoPresentados(presentados: number, esperados: number): string {
  if (esperados > 0) return String(presentados) + ' de ' + String(esperados) + ' pedidos presentados';
  return String(presentados) + (presentados === 1 ? ' pedido presentado' : ' pedidos presentados');
}

/** Cantidades por estado, en un orden fijo; la fecha de corte se dice si existe. */
export function textosResumenPedidos(t: Pick<TableroPedidosDPV, 'en_espera' | 'respondidos_en_plazo' | 'respondidos_tardio' | 'sin_respuesta' | 'fecha_corte'>): string[] {
  return [
    'En espera de respuesta: ' + String(t.en_espera),
    '✓ Respondidos en plazo: ' + String(t.respondidos_en_plazo),
    'Respondidos fuera de plazo: ' + String(t.respondidos_tardio),
    '✕ Sin respuesta (venció el plazo): ' + String(t.sin_respuesta),
  ];
}

/** AAAA-MM-DD (o instante ISO) → DD/MM/AAAA; null si no se puede leer. */
export function fechaPedido(iso: string): string | null {
  const corta = fechaCortaVecino(iso);
  if (corta === null) return null;
  return corta.slice(8, 10) + '/' + corta.slice(5, 7) + '/' + corta.slice(0, 4);
}

export function textoCorte(fechaCorte: string): string {
  const f = fechaPedido(fechaCorte);
  return f === null ? 'Datos sin fecha de corte' : 'Datos al ' + f;
}

export function textoPresentadoEl(fecha: string): string {
  const f = fechaPedido(fecha);
  return f === null ? 'Fecha de presentación sin dato' : 'Presentado el ' + f;
}

export function textoPlazo(dias: number): string {
  if (!Number.isFinite(dias) || dias <= 0) return 'Plazo sin dato';
  return 'Plazo: ' + String(dias) + (dias === 1 ? ' día' : ' días');
}

export function textoRespondidoEl(fecha: string | null): string | null {
  if (fecha === null) return null;
  const f = fechaPedido(fecha);
  return f === null ? null : 'Respondido el ' + f;
}

/** «Grupo A» solo si el bloque es una letra A–E de la nota; si no, no se muestra. */
export function textoGrupo(bloque: string): string | null {
  return /^[A-E]$/.test(bloque) ? 'Grupo ' + bloque : null;
}

/** Quién recibe el pedido y a qué grupo pertenece, diciendo lo que falta. */
export function textoDestino(p: Pick<PedidoPublico, 'bloque' | 'destinatario'>): string {
  const partes = [p.destinatario.trim() === '' ? 'Destinatario sin dato' : p.destinatario.trim()];
  const g = textoGrupo(p.bloque);
  if (g !== null) partes.push(g);
  return partes.join(' · ');
}

export function tituloSeguimiento(tema: string): string {
  return 'Seguimiento: ' + (tema.trim() === '' ? 'pedido sin título' : tema.trim());
}

export function textoPaso(estado: string, ocurrio: string): string {
  const f = fechaPedido(ocurrio);
  return (f === null ? 'Fecha sin dato' : f) + ' — ' + etiquetaEstadoPedidoVecino(estado);
}

export function textoEvidenciaCantidad(n: number): string {
  return n === 1 ? '1 reporte de vecinos asociado' : String(n) + ' reportes de vecinos asociados';
}

/** Título del reporte; sin título se dice, nunca se muestra la clave técnica. */
export function textoTituloEvidencia(titulo: string | null): string {
  return titulo !== null && titulo.trim() !== '' ? titulo.trim() : 'Reporte sin título';
}

/** Orden fijo y neutro: por fecha de presentación y, a igualdad, por tema. */
export function ordenarPedidos<T extends Pick<PedidoPublico, 'fecha_presentacion' | 'tema' | 'key'>>(pedidos: T[]): T[] {
  return [...pedidos].sort(
    (a, b) =>
      a.fecha_presentacion.localeCompare(b.fecha_presentacion) ||
      a.tema.localeCompare(b.tema, 'es') ||
      a.key.localeCompare(b.key)
  );
}

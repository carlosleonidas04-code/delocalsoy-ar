import { createHash } from 'node:crypto';
import type { Prisma } from '@delocalsoy/db';
import { DIAS_PARA_REVISAR_TEXTOS, TODO_SACADO, type DondeLoEscribio } from '@delocalsoy/contracts';
import { seudonimo, type Tx } from '../nucleo/index.js';
import { enDiasHabiles } from './segundasRevisiones.js';

/**
 * Lo que una persona escribió y queda al borrar su cuenta (8.4). Un modelo nuevo con
 * autor y texto va acá, en `borrarLoPropio` o en la lista de textos-propios.test.ts.
 */
interface Fuente {
  donde: DondeLoEscribio;
  tabla: Prisma.ModelName;
  /** La columna que dice de quién es. Las que terminan en «hash» guardan el seudónimo. */
  autor: string;
  campos: readonly string[];
  /** Cuando no todo lo de esa persona sigue siendo suyo. */
  ademas?: object;
}

/** Si otra persona comprobó que el comercio es suyo, lo que dice es de ella. */
const SIN_TITULAR = { titulares: { none: { estado: 'comprobado' } } };

export const TEXTOS_QUE_QUEDAN: readonly Fuente[] = [
  { donde: 'reporte', tabla: 'reportes', autor: 'created_by_hash', campos: ['descripcion'] },
  { donde: 'alias_de_reporte', tabla: 'reportes', autor: 'created_by_hash', campos: ['reportado_por'] },
  { donde: 'respuesta_a_reporte', tabla: 'confirmaciones', autor: 'confirmante_hash', campos: ['nota'] },
  { donde: 'aporte_a_lugar', tabla: 'lugar_aportes', autor: 'created_by_hash', campos: ['texto'] },
  { donde: 'observacion_patrimonio', tabla: 'patrimonio_observaciones', autor: 'created_by_hash', campos: ['nota'] },
  { donde: 'lugar', tabla: 'activos', autor: 'created_by_hash', campos: ['titulo', 'descripcion'], ademas: SIN_TITULAR },
  { donde: 'oferta', tabla: 'productos', autor: 'created_by_hash', campos: ['nombre', 'descripcion'], ademas: { activo: SIN_TITULAR } },
  { donde: 'mural', tabla: 'murales', autor: 'sumado_por', campos: ['nombre', 'donde', 'artista_dicho'] },
  { donde: 'aviso_de_contenido', tabla: 'avisos_de_contenido', autor: 'usuario_id', campos: ['detalle'] },
  { donde: 'aviso_de_mural', tabla: 'mural_avisos', autor: 'usuario_id', campos: ['detalle'] },
  { donde: 'mensaje_a_comercio', tabla: 'comercio_relay', autor: 'creado_por_hash', campos: ['mensaje'] },
  { donde: 'pregunta', tabla: 'consultas_asistente', autor: 'consultada_por_hash', campos: ['pregunta'] },
  { donde: 'oportunidad', tabla: 'oportunidades', autor: 'created_by_hash', campos: ['titulo', 'descripcion'] },
  { donde: 'organizacion', tabla: 'actores_sociales', autor: 'created_by_hash', campos: ['nombre_publico', 'descripcion'] },
  { donde: 'referencia', tabla: 'referencias_externas', autor: 'created_by_hash', campos: ['descripcion'] },
  { donde: 'conexion', tabla: 'conexiones', autor: 'propuesta_por_hash', campos: ['descripcion'] },
  { donde: 'decidir_juntos', tabla: 'procesos_participacion', autor: 'abierto_por_hash', campos: ['titulo', 'descripcion', 'resolucion'] },
  { donde: 'decidir_juntos', tabla: 'participacion_afirmaciones', autor: 'agregada_por_hash', campos: ['texto'] },
  { donde: 'decidir_juntos', tabla: 'participacion_aportes', autor: 'aportado_por_hash', campos: ['texto'] },
  { donde: 'decidir_juntos', tabla: 'mesas_redactoras', autor: 'abierta_por_hash', campos: ['titulo', 'descripcion'] },
  { donde: 'decidir_juntos', tabla: 'decisiones_ratif', autor: 'abierta_por_hash', campos: ['titulo', 'descripcion'] },
  { donde: 'oferta_de_apoyo', tabla: 'cuidado_ofertas', autor: 'created_by_hash', campos: ['descripcion', 'formacion_fuente'] },
  { donde: 'voluntariado', tabla: 'voluntariado_convocatorias', autor: 'publicador_hash', campos: ['titulo', 'descripcion', 'organizacion_nombre'] },
  { donde: 'voluntariado', tabla: 'voluntariado_postulaciones', autor: 'postulante_hash', campos: ['mensaje'] },
  { donde: 'compra_conjunta', tabla: 'ciclos_pedidos', autor: 'titular_hash', campos: ['nombre', 'descripcion', 'motivo_cancelacion'] },
  { donde: 'compra_conjunta', tabla: 'mercado_pedidos', autor: 'productor_hash', campos: ['titulo', 'descripcion', 'motivo_cancelacion', 'evidencia_liquidacion'] },
  { donde: 'compra_conjunta', tabla: 'mercado_anclas', autor: 'publicador_hash', campos: ['titulo', 'descripcion', 'motivo_cancelacion'] },
  { donde: 'compra_conjunta', tabla: 'mercado_anclas_respuestas', autor: 'respondedor_hash', campos: ['propuesta'] },
  { donde: 'compra_conjunta', tabla: 'sellos_ess', autor: 'solicitante_hash', campos: ['organizacion_nombre', 'descripcion'] },
  { donde: 'canje', tabla: 'tiempo_sumideros', autor: 'publicado_por_hash', campos: ['nombre', 'descripcion', 'motivo_estado'] },
  { donde: 'alerta', tabla: 'alertas_red', autor: 'registrada_por_hash', campos: ['descripcion', 'acta_resumen'] },
  { donde: 'decidir_juntos', tabla: 'asamblea_metrica_sesiones', autor: 'abierta_por_hash', campos: ['propuesta', 'resolucion'] },
  { donde: 'voluntariado', tabla: 'voluntariado_revisiones_sosten', autor: 'realizada_por_hash', campos: ['motivo'] },
  { donde: 'otro', tabla: 'taller_transitos', autor: 'created_by_hash', campos: ['nombre', 'descripcion'] },
  { donde: 'otro', tabla: 'comision_emisoras', autor: 'created_by_hash', campos: ['titulo', 'contenido', 'motivo_estado'] },
  { donde: 'otro', tabla: 'capacidades_asistente', autor: 'registrada_por_hash', campos: ['descripcion', 'motivo_estado'] },
  { donde: 'otro', tabla: 'evaluaciones_capacidad', autor: 'evaluada_por_hash', campos: ['nota'] },
  { donde: 'otro', tabla: 'evaluaciones_antiadversariales', autor: 'evaluada_por_hash', campos: ['nota'] },
  { donde: 'otro', tabla: 'respuestas_asistente', autor: 'respondida_por_hash', campos: ['texto'] },
  { donde: 'otro', tabla: 'adaptaciones_lectura_facil', autor: 'publicada_por_hash', campos: ['texto_facil'] },
  { donde: 'otro', tabla: 'avisos', autor: 'created_by_hash', campos: ['titulo', 'cuerpo'] },
];

type Filas = {
  findMany: (a: object) => Promise<Array<Record<string, string | null>>>;
  updateMany: (a: object) => Promise<{ count: number }>;
};
/** Se elige por nombre, y los nombres salen solo de la lista de arriba. */
const filasDe = (tx: Tx, tabla: string): Filas => (tx as unknown as Record<string, Filas>)[tabla];

const diaEnSanJuan = (d: Date): string => new Date(d.getTime() - 3 * 3_600_000).toISOString().slice(0, 10);
export const hoyEnSanJuan = (): string => diaEnSanJuan(new Date());

/**
 * Anota lo que quedó escrito. Va adentro de la transacción que borra la cuenta: después de
 * borrar lo propio y antes de borrar la cuenta, que es cuando algunos pierden de quién son.
 */
export async function pedirQueRevisenLosTextos(tx: Tx, usuarioId: string, ahora = new Date()): Promise<number> {
  const yo = seudonimo(usuarioId);
  const vence_el = diaEnSanJuan(enDiasHabiles(ahora, DIAS_PARA_REVISAR_TEXTOS));
  const data: Prisma.textos_a_revisarCreateManyInput[] = [];
  for (const { donde, tabla, autor, campos, ademas } of TEXTOS_QUE_QUEDAN) {
    const filas = await filasDe(tx, tabla).findMany({
      where: { [autor]: autor.endsWith('hash') ? yo : usuarioId, ...ademas },
      select: { id: true, ...Object.fromEntries(campos.map((c) => [c, true])) },
    });
    for (const f of filas) for (const campo of campos) if (f[campo]?.trim()) data.push({ donde, tabla, fila_id: f.id as string, campo, vence_el });
  }
  if (data.length > 0) await tx.textos_a_revisar.createMany({ data, skipDuplicates: true });
  return data.length;
}

export type PedidoFila = { id: string; donde: string; tabla: string; fila_id: string; campo: string; vence_el: string };

/** Lo que dice hoy, o null si eso ya no está. */
export async function textoDe(tx: Tx, p: PedidoFila): Promise<string | null> {
  const [fila] = await filasDe(tx, p.tabla).findMany({ where: { id: p.fila_id }, select: { [p.campo]: true } });
  return fila?.[p.campo]?.trim() ? (fila[p.campo] as string) : null;
}

export const vistoDelTexto = (texto: string): string => createHash('sha256').update(texto).digest('hex').slice(0, 32);

/** Lo cambia solo si sigue diciendo `antes`. Con `null`, sacarlo entero. */
export async function cambiarTexto(tx: Tx, p: PedidoFila, antes: string, sin: string | null): Promise<boolean> {
  let data: Record<string, string | null> = { [p.campo]: sin ?? TODO_SACADO };
  // Dos firmas iguales contarían como la misma persona al juntar reportes: la de este queda vacía.
  if (p.campo === 'reportado_por') data = { reportado_por: null };
  // El tope de la base para estas respuestas.
  if (p.tabla === 'confirmaciones') data = { nota: (sin ?? TODO_SACADO).slice(0, 280) };
  // El nombre de una oferta también está en su identificador.
  if (p.tabla === 'productos' && p.campo === 'nombre') data.slug = 'oferta-' + p.fila_id;
  const { count } = await filasDe(tx, p.tabla).updateMany({ where: { id: p.fila_id, [p.campo]: antes }, data });
  return count === 1;
}

import { createHash } from 'node:crypto';
import { recomputeRagIndexForNode, type Prisma } from '@delocalsoy/db';
import { DIAS_PARA_REVISAR_TEXTOS, TODO_SACADO, type DondeLoEscribio } from '@delocalsoy/contracts';
import { seudonimo, type Tx } from '../nucleo/index.js';
import { leyendaDelMural } from './murales.js';
import { enDiasHabiles } from './segundasRevisiones.js';

/**
 * Lo que una persona escribió y queda al borrar su cuenta (8.4). Un modelo nuevo con
 * autor y texto va acá, en `borrarLoPropio` o en la lista de textos-propios.test.ts.
 */
interface Fuente {
  donde: DondeLoEscribio;
  tabla: Prisma.ModelName;
  campos: readonly string[];
  /** La columna que dice de quién es (las que terminan en «hash» guardan el seudónimo) o cómo encontrar lo suyo. */
  autor: string | ((yo: string) => object);
  /** Cuando no todo lo de esa persona sigue siendo suyo. */
  ademas?: object;
  /** La columna que identifica la fila, si no es `id`. */
  clave?: string;
}

/** Si otra persona comprobó que el comercio es suyo, lo que dice es de ella. */
const SIN_TITULAR = { titulares: { none: { estado: 'comprobado' } } };
/** Lo que un titular puede cambiar: es de quien lo escribió último y, si nadie lo cambió, de quien sumó el lugar. */
const escritoPor = (columna: 'descripcion_por' | 'horario_por') => (yo: string) => ({
  ...SIN_TITULAR,
  OR: [
    { comercio_ficha: { is: { [columna]: yo } } },
    { created_by_hash: yo, OR: [{ comercio_ficha: { is: null } }, { comercio_ficha: { is: { [columna]: null } } }] },
  ],
});

export const TEXTOS_QUE_QUEDAN: readonly Fuente[] = [
  { donde: 'reporte', tabla: 'reportes', autor: 'created_by_hash', campos: ['descripcion'] },
  { donde: 'alias_de_reporte', tabla: 'reportes', autor: 'created_by_hash', campos: ['reportado_por'] },
  { donde: 'respuesta_a_reporte', tabla: 'confirmaciones', autor: 'confirmante_hash', campos: ['nota'] },
  { donde: 'aporte_a_lugar', tabla: 'lugar_aportes', autor: 'created_by_hash', campos: ['texto'] },
  { donde: 'observacion_patrimonio', tabla: 'patrimonio_observaciones', autor: 'created_by_hash', campos: ['nota'] },
  { donde: 'lugar', tabla: 'activos', autor: 'created_by_hash', campos: ['titulo'], ademas: SIN_TITULAR },
  { donde: 'lugar', tabla: 'activos', autor: escritoPor('descripcion_por'), campos: ['descripcion'] },
  { donde: 'lugar', tabla: 'lugares_publicos', autor: (yo) => ({ activo: { created_by_hash: yo } }), campos: ['donde'], clave: 'activo_id' },
  { donde: 'horario', tabla: 'activos_operativa', autor: (yo) => ({ activo: escritoPor('horario_por')(yo) }), campos: ['horario'], clave: 'activo_id' },
  { donde: 'oferta', tabla: 'productos', autor: 'created_by_hash', campos: ['nombre', 'descripcion'], ademas: { activo: SIN_TITULAR } },
  { donde: 'foto', tabla: 'fotos', autor: (yo) => ({ producto: { created_by_hash: yo, activo: SIN_TITULAR } }), campos: ['que_se_ve'] },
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
  { donde: 'voluntariado', tabla: 'voluntariado_participaciones', autor: 'persona_hash', campos: ['comentario_persona'] },
  { donde: 'voluntariado', tabla: 'voluntariado_participaciones', autor: 'organizacion_hash', campos: ['comentario_organizacion'] },
  { donde: 'compra_conjunta', tabla: 'ciclos_pedidos', autor: 'titular_hash', campos: ['nombre', 'descripcion', 'motivo_cancelacion'] },
  { donde: 'compra_conjunta', tabla: 'mercado_pedidos', autor: 'productor_hash', campos: ['titulo', 'descripcion', 'motivo_cancelacion', 'evidencia_liquidacion'] },
  { donde: 'compra_conjunta', tabla: 'mercado_anclas', autor: 'publicador_hash', campos: ['titulo', 'descripcion', 'motivo_cancelacion'] },
  { donde: 'compra_conjunta', tabla: 'mercado_anclas_respuestas', autor: 'respondedor_hash', campos: ['propuesta'] },
  { donde: 'compra_conjunta', tabla: 'sellos_ess', autor: 'solicitante_hash', campos: ['organizacion_nombre', 'descripcion'] },
  { donde: 'canje', tabla: 'tiempo_sumideros', autor: 'publicado_por_hash', campos: ['nombre', 'descripcion', 'motivo_estado'] },
  { donde: 'alerta', tabla: 'alertas_red', autor: 'registrada_por_hash', campos: ['descripcion', 'acta_resumen'] },
  { donde: 'decidir_juntos', tabla: 'asamblea_metrica_sesiones', autor: 'abierta_por_hash', campos: ['propuesta', 'resolucion'] },
  { donde: 'voluntariado', tabla: 'voluntariado_revisiones_sosten', autor: 'realizada_por_hash', campos: ['motivo'] },
  { donde: 'otro', tabla: 'taller_transitos', autor: 'created_by_hash', campos: ['nombre', 'descripcion', 'plan_transito'] },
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
const claveDe = (tabla: string): string => TEXTOS_QUE_QUEDAN.find((f) => f.tabla === tabla)?.clave ?? 'id';
export const loDe = (f: Fuente, usuarioId: string): object => {
  const yo = seudonimo(usuarioId);
  return { ...(typeof f.autor === 'function' ? f.autor(yo) : { [f.autor]: f.autor.endsWith('hash') ? yo : usuarioId }), ...f.ademas };
};

/** La descripción que la moderación ocultó o sacó: está guardada y puede volver a verse. */
async function guardada(tx: Tx, activoId: string): Promise<string | null> {
  const caso = await tx.casos_de_contenido.findFirst({
    where: { objeto_tipo: 'comercio', objeto_id: activoId, guardado: { not: null } },
    orderBy: [{ creado_en: 'desc' }, { id: 'desc' }],
    select: { guardado: true },
  });
  return caso?.guardado ?? null;
}

const diaEnSanJuan = (d: Date): string => new Date(d.getTime() - 3 * 3_600_000).toISOString().slice(0, 10);
export const hoyEnSanJuan = (): string => diaEnSanJuan(new Date());

/**
 * Anota lo que quedó escrito. Va adentro de la transacción que borra la cuenta: después de
 * borrar lo propio y antes de borrar la cuenta, que es cuando algunos pierden de quién son.
 */
export async function pedirQueRevisenLosTextos(tx: Tx, usuarioId: string, ahora = new Date()): Promise<number> {
  const vence_el = diaEnSanJuan(enDiasHabiles(ahora, DIAS_PARA_REVISAR_TEXTOS));
  const data: Prisma.textos_a_revisarCreateManyInput[] = [];
  for (const f of TEXTOS_QUE_QUEDAN) {
    const clave = f.clave ?? 'id';
    const filas = await filasDe(tx, f.tabla).findMany({ where: loDe(f, usuarioId), select: { [clave]: true, ...Object.fromEntries(f.campos.map((c) => [c, true])) } });
    for (const fila of filas) {
      for (const campo of f.campos) {
        const p = { donde: f.donde, tabla: f.tabla, fila_id: fila[clave] as string, campo, vence_el };
        if (fila[campo]?.trim() || (esDescripcion(p) && (await guardada(tx, p.fila_id))?.trim())) data.push(p);
      }
    }
  }
  if (data.length > 0) await tx.textos_a_revisar.createMany({ data, skipDuplicates: true });
  return data.length;
}

export type PedidoFila = { id: string; donde: string; tabla: string; fila_id: string; campo: string; vence_el: string };

const esDescripcion = (p: Pick<PedidoFila, 'tabla' | 'campo'>): boolean => p.tabla === 'activos' && p.campo === 'descripcion';

/** Lo que dice hoy, aunque esté oculto, o null si eso ya no está. */
export async function textoDe(tx: Tx, p: PedidoFila): Promise<string | null> {
  const [fila] = await filasDe(tx, p.tabla).findMany({ where: { [claveDe(p.tabla)]: p.fila_id }, select: { [p.campo]: true } });
  const texto = fila?.[p.campo] ?? (fila && esDescripcion(p) ? await guardada(tx, p.fila_id) : null);
  return texto?.trim() ? texto : null;
}

export const vistoDelTexto = (texto: string): string => createHash('sha256').update(texto).digest('hex').slice(0, 32);

/**
 * Lo cambia, con sus copias, solo si sigue diciendo `antes`. Con `null`, sacarlo entero.
 * Una copia nueva de un texto de la lista tiene que sumarse acá.
 */
export async function cambiarTexto(tx: Tx, p: PedidoFila, antes: string, sin: string | null): Promise<boolean> {
  const queda = sin ?? TODO_SACADO;
  let data: Record<string, string | null> = { [p.campo]: queda };
  // Dos firmas iguales contarían como la misma persona al juntar reportes: la de este queda vacía.
  if (p.campo === 'reportado_por') data = { reportado_por: null };
  // El tope de la base para estas respuestas.
  if (p.tabla === 'confirmaciones') data = { nota: queda.slice(0, 280) };
  // El nombre de una oferta también está en su identificador.
  if (p.tabla === 'productos' && p.campo === 'nombre') data.slug = 'oferta-' + p.fila_id;
  let { count } = await filasDe(tx, p.tabla).updateMany({ where: { [claveDe(p.tabla)]: p.fila_id, [p.campo]: antes }, data });
  if (esDescripcion(p)) {
    count += (await tx.casos_de_contenido.updateMany({ where: { objeto_tipo: 'comercio', objeto_id: p.fila_id, guardado: antes }, data: { guardado: queda } })).count;
  }
  if (p.tabla === 'murales' && p.campo === 'donde') {
    await tx.fotos.updateMany({ where: { mural_id: p.fila_id, que_se_ve: leyendaDelMural(antes) }, data: { que_se_ve: leyendaDelMural(queda) } });
  }
  // Lo que el asistente contesta de este lugar: se va ahora y `rehacerElIndice` lo arma de nuevo.
  if (EN_EL_INDICE.includes(p.tabla)) await tx.rag_index.deleteMany({ where: { source_id: p.fila_id } });
  return count > 0;
}

const EN_EL_INDICE = ['activos', 'activos_operativa'];
/** Después de guardar. Si falla no queda el texto viejo: el lugar falta en el asistente hasta que el worker lo rehaga. */
export async function rehacerElIndice(tx: Tx, p: PedidoFila): Promise<void> {
  if (!EN_EL_INDICE.includes(p.tabla)) return;
  const activo = await tx.activos.findUnique({ where: { id: p.fila_id }, select: { nodo_key: true } });
  if (activo !== null) await recomputeRagIndexForNode(activo.nodo_key);
}

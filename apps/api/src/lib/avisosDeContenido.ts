import { LIMITES_DE_AVISO, type DecisionDeAviso, type ObjetoDeAviso } from '@delocalsoy/contracts';
import { hashContenido, turno, type Tx } from '../nucleo/index.js';

/** Los casos que abren los avisos de la gente (5.13, parte B): qué se avisó, qué se ve y qué se decidió. */

export type AccionDeAviso = DecisionDeAviso['accion'];

export interface CasoFila {
  id: string;
  objeto_tipo: ObjetoDeAviso;
  objeto_id: string;
  activo_id: string;
  estado: 'espera' | 'a_corregir' | 'cerrado';
  grave: boolean;
  oculto: boolean;
  guardado: string | null;
  /** La frase de la vidriera que se ocultó o se sacó: se vence, y el caso la tiene que seguir mostrando. */
  frase: string | null;
  accion: AccionDeAviso | null;
  motivo: string | null;
  huella: string | null;
  decidido_en: Date | null;
  creado_en: Date;
}

/** Lo que se avisa, como está ahora. */
export interface Objeto {
  tipo: ObjetoDeAviso;
  id: string;
  activo_id: string;
  comercio: string;
  /** Lo que se puede leer: de una oferta, nombre, categoría y descripción; de un comercio, la descripción y la frase de la vidriera, si tiene. */
  texto: Array<string | null>;
  estado: string;
  /** De una oferta: producto, comida o trabajo, si lo dice. */
  que_es: string | null;
  /** Cualquiera lo puede ver ahora. */
  seVe: boolean;
  /** La retiró quien vende: lo que se decida no la vuelve a publicar. */
  retirada: boolean;
}

type Lector = Pick<Tx, 'productos' | 'activos' | 'casos_de_contenido'>;

/** Uno a la vez por comercio: cuántas de sus ofertas están ocultas se cuenta adentro. Va antes que el de la oferta. */
export const turnoDeLosAvisos = (tx: Tx, activoId: string): Promise<void> => turno(tx, 'avisos:' + activoId);

export async function objetoDe(base: Lector, tipo: ObjetoDeAviso, id: string): Promise<Objeto | null> {
  const producto = tipo === 'oferta' ? await base.productos.findUnique({ where: { id } }) : null;
  if (tipo === 'oferta' && producto === null) return null;
  const activoId = producto?.activo_id ?? id;
  const activo = await base.activos.findFirst({
    where: { id: activoId, comercio_ficha: { isNot: null } },
    select: { titulo: true, descripcion: true, estado: true, visibilidad: true, vidriera: { select: { frase: true, frase_hasta: true } } },
  });
  if (activo === null) return null;
  const seVeElComercio = activo.estado === 'aprobado' && activo.visibilidad === 'public';
  return {
    tipo,
    id,
    activo_id: activoId,
    comercio: activo.titulo,
    texto: producto === null ? [activo.descripcion, fraseDeHoy(activo.vidriera)] : [producto.nombre, producto.categoria, producto.descripcion],
    estado: producto?.estado ?? activo.estado,
    que_es: producto?.tipo ?? null,
    seVe: seVeElComercio && (producto === null || producto.estado === 'aprobado'),
    retirada: producto !== null && producto.retirada_en !== null,
  };
}

export const casoAbierto = async (base: Pick<Tx, 'casos_de_contenido'>, tipo: ObjetoDeAviso, id: string): Promise<CasoFila | null> =>
  (await base.casos_de_contenido.findFirst({ where: { objeto_tipo: tipo, objeto_id: id, estado: { not: 'cerrado' } } })) as CasoFila | null;

/** La frase de la vidriera, si no pasaron sus 7 días. */
export const fraseDeHoy = (v: { frase: string | null; frase_hasta: Date | null } | null | undefined, ahora = new Date()): string | null =>
  v?.frase != null && v.frase_hasta !== null && v.frase_hasta > ahora ? v.frase : null;


export const huellaDe = (texto: Objeto['texto']): string => hashContenido(JSON.stringify(texto));

/**
 * Cambia si cambia lo que se lee, en qué está o si avisan de algo distinto: nadie
 * cierra un motivo que no vio. Otro aviso por lo mismo no lo cambia, así juntar
 * avisos no traba a quien decide.
 */
export const vistoDelCaso = (caso: CasoFila, o: Objeto, avisos: Array<{ que_tiene: string }>): string =>
  hashContenido(
    JSON.stringify([caso.estado, caso.oculto, caso.guardado, caso.frase, o.estado, o.texto, [...new Set(avisos.map((a) => a.que_tiene))].sort()]),
  ).slice(0, 40);

/** De lo que dice un comercio, lo que ninguna persona miró y dejó. Cada cosa por su lado: cambiar la frase no vuelve a ocultar la descripción. */
export async function sinMirar(tx: Pick<Tx, 'casos_de_contenido'>, o: Objeto): Promise<{ descripcion: string | null; frase: string | null }> {
  const falta = async (campo: 'huella' | 'huella_frase', texto: string | null | undefined): Promise<string | null> => {
    if (!texto) return null;
    const dejado = { objeto_tipo: 'comercio', objeto_id: o.id, estado: 'cerrado', accion: 'dejar', [campo]: huellaDe([texto]) };
    return (await tx.casos_de_contenido.count({ where: dejado })) > 0 ? null : texto;
  };
  return { descripcion: await falta('huella', o.texto[0]), frase: await falta('huella_frase', o.texto[1]) };
}

/**
 * Si este aviso la saca de la vista (§8). Solo el que dice que muestra datos de
 * una persona, de alguien con cuenta, y con un tope por cuenta y por comercio.
 */
export async function seOculta(tx: Tx, o: Objeto, usuarioId: string): Promise<boolean> {
  if (!o.seVe) return false;
  if (o.tipo === 'comercio' && !Object.values(await sinMirar(tx, o)).some(Boolean)) return false;
  const anterior = o.tipo === 'comercio' ? null : await tx.casos_de_contenido.findFirst({
    where: { objeto_tipo: o.tipo, objeto_id: o.id, estado: 'cerrado' },
    orderBy: { decidido_en: 'desc' },
    select: { accion: true, huella: true },
  });
  // Una persona ya la miró y la dejó: hasta que cambie el texto, otro aviso no la oculta.
  if (anterior?.accion === 'dejar' && anterior.huella === huellaDe(o.texto)) return false;
  const deEstaCuenta = await tx.avisos_de_contenido.count({
    where: { usuario_id: usuarioId, oculto: true, creado_en: { gt: new Date(Date.now() - 86_400_000) } },
  });
  if (deEstaCuenta >= LIMITES_DE_AVISO.oculta_por_cuenta_y_dia) return false;
  if (o.tipo === 'comercio') return true;
  const ocultas = await tx.casos_de_contenido.count({
    where: { activo_id: o.activo_id, objeto_tipo: 'oferta', oculto: true, estado: { not: 'cerrado' } },
  });
  return ocultas < LIMITES_DE_AVISO.ocultas_por_comercio;
}

/** Quien vende cambió el texto que le pidieron corregir: vuelve a la lista de quien modera. */
export const seCorrigio = (tx: Tx, productoId: string) =>
  tx.casos_de_contenido.updateMany({
    where: { objeto_tipo: 'oferta', objeto_id: productoId, estado: 'a_corregir' },
    data: { estado: 'espera' },
  });

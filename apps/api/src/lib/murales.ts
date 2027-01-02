import type { Request, Response } from 'express';
import { prisma, type Prisma } from '@delocalsoy/db';
import { DIAS_PARA_REVISAR, type LugarRef, type UsoDeUnaFoto } from '@delocalsoy/contracts';
import { hashContenido, Rechazo, turno, type Tx } from '../nucleo/index.js';
import { esGestion, type UsuarioJWT } from './auth.js';
import { loQueNoSeGuarda, loQueNoSeManda } from './controlOferta.js';
import { caminoDeClaves, ref, sinAcentos, type Unidad } from './territorio.js';
import { sinDatos } from './titular.js';

/**
 * Lo que comparten las rutas de murales (3.10). Si la foto se ve y si el alias se
 * ve se calcula acá, cada vez que se lee: no se guarda en ningún lado, así que
 * sacar un permiso vale en el momento.
 */
export const yo = (res: Response): string => (res.locals.usuario as { id: string }).id;

/** Un `Rechazo` que además dice de qué tipo es, para que la web sepa qué mostrar. */
export class RechazoConCodigo extends Rechazo {
  constructor(status: number, readonly codigo: string, mensaje: string) {
    super(status, mensaje);
  }
}

export const rutaDeMurales =
  (nombre: string, atender: (req: Request, res: Response) => Promise<void>) =>
  async (req: Request, res: Response): Promise<void> => {
    res.set('Cache-Control', 'no-store');
    try {
      // La base no guarda ese carácter: nada lo puede tener en su código.
      if (Object.values(req.params).some((p) => String(p).includes('\0'))) throw new Rechazo(404, 'mural no encontrado');
      await atender(req, res);
    } catch (err) {
      if (err instanceof Rechazo) {
        res.status(err.status).json({ success: false, ...(err instanceof RechazoConCodigo ? { codigo: err.codigo } : {}), error: err.message });
        return;
      }
      console.error('[murales] ' + nombre + ':', sinDatos(err));
      res.status(500).json({ success: false, error: 'fallo con los murales' });
    }
  };

/** Lo que se lee de un pedido, sin repetir lo que se escribió. */
export function leerPedido<T>(esquema: { safeParse: (x: unknown) => { success: true; data: T } | { success: false; error: { issues: Array<{ path: PropertyKey[]; message: string }> } } }, cuerpo: unknown): T {
  const pedido = esquema.safeParse(cuerpo);
  if (pedido.success) return pedido.data;
  const { path, message } = pedido.error.issues[0];
  throw new RechazoConCodigo(400, 'datos', 'revisá ' + (path.length === 0 ? 'lo que mandaste' : String(path[path.length - 1]).replace(/_/g, ' ')) + ': ' + message);
}

/** Nombres y datos que quedan a la vista: ni teléfonos, ni correos, ni enlaces, ni cuentas. */
export function sinContacto(textos: Array<string | null | undefined>): void {
  const que = loQueNoSeGuarda(textos);
  if (que !== null) throw new RechazoConCodigo(400, 'texto', 'lo que escribiste tiene ' + que + ': escribilo sin eso');
}
// Una red se nombra con arroba: «seguime en @alguien».
const ARROBA = /(?<![\w.])@[a-z0-9_.]{3,}/i;
/** Un mensaje, una respuesta o un motivo. */
export function sinContactoEnMensaje(texto: string): void {
  const que = ARROBA.test(texto) ? 'una cuenta de una red' : loQueNoSeManda(texto);
  if (que !== null) throw new RechazoConCodigo(400, 'texto', 'lo que escribiste tiene ' + que + ': escribilo sin eso');
}

/** De a uno por mural: se pide adentro de la transacción, antes de leer. */
export const turnoDelMural = (tx: Tx, id: string): Promise<void> => turno(tx, 'mural:' + id);

const DIA = 86_400_000;
export const enDias = (dias: number, desde = new Date()): Date => new Date(desde.getTime() + dias * DIA);

// ── La foto ──

export const VISTA_DE_LA_FOTO = {
  estado: true,
  dominio_publico: true,
  sin_foto: true,
  reclamos: { where: { estado: 'comprobado' }, select: { usuario_id: true, muestra_foto: true } },
} satisfies Prisma.muralesSelect;
export interface MuralDeLaFoto {
  estado: string;
  dominio_publico: boolean;
  sin_foto: boolean;
  /** Solo los comprobados. */
  reclamos: Array<{ usuario_id?: string; muestra_foto: boolean }>;
}

/** Con el sí de todos los que lo pintaron, o de dominio público. Nadie comprobado: no se ve. */
export const seVeLaFoto = (m: MuralDeLaFoto): boolean =>
  m.estado === 'publicado' && !m.sin_foto && (m.dominio_publico || (m.reclamos.length > 0 && m.reclamos.every((r) => r.muestra_foto)));

interface FotoDeUnMural {
  uso: UsoDeUnaFoto;
  estado: string;
  usuario_id: string | null;
  reclamo_id: string | null;
  mural: MuralDeLaFoto | null;
}
/**
 * La que no ve cualquiera. La del mural: quien modera y su artista. Una prueba:
 * solo quien modera, y solo si en el último día quedó anotado que la abrió. Suelta, quien la subió.
 */
export async function puedeVerLaDeUnMural(quien: UsuarioJWT, f: FotoDeUnMural): Promise<boolean> {
  if (f.estado === 'suelta') return f.usuario_id === quien.id;
  if (f.estado !== 'en_revision' && f.estado !== 'puesta') return false;
  if (f.uso === 'mural') return esGestion(quien) || (f.mural?.reclamos.some((r) => r.usuario_id === quien.id) ?? false);
  if (!esGestion(quien) || f.reclamo_id === null) return false;
  return (await prisma.accesos_a_datos.count({ where: { usuario_id: quien.id, objeto_tipo: 'mural_pruebas', objeto_id: f.reclamo_id, en: { gt: enDias(-1) } } })) > 0;
}

/** Las que subió esa cuenta y todavía no son de nada pasan a esperar que alguien las mire. */
export async function usarFotos(tx: Tx, ids: string[], deQuien: string, uso: 'mural' | 'prueba_mural', para: { mural_id: string } | { reclamo_id: string }): Promise<void> {
  const { count } = await tx.fotos.updateMany({
    where: { id: { in: ids }, uso, usuario_id: deQuien, estado: 'suelta', borrar_en: { gt: new Date() } },
    data: { ...para, estado: 'en_revision', borrar_en: null },
  });
  if (count !== ids.length) throw new RechazoConCodigo(409, 'foto', 'una foto ya no está: subila de nuevo');
}
export const borrarFotosDe = async (tx: Tx, cuales: Prisma.fotosWhereInput, cuando = new Date()): Promise<void> => {
  await tx.fotos.updateMany({ where: cuales, data: { estado: 'borrada', borrar_en: cuando } });
};
/** La que vale: la última que se mandó. */
export const LA_FOTO = {
  where: { uso: 'mural', estado: { in: ['en_revision', 'puesta'] } },
  orderBy: [{ creada_en: 'desc' }, { id: 'desc' }],
  take: 1,
  select: { id: true },
} satisfies Prisma.murales$fotosArgs;

// ── El alias ──

export interface ConAlias {
  estado: string;
  recibe_aportes: boolean;
  alias: string | null;
  alias_estado: string | null;
  alias_visible_desde: Date | null;
}
/** Comprobado a su nombre, pasada la espera, de un artista comprobado que quiere recibir aportes. */
export const aliasALaVista = (r: ConAlias, ahora = new Date()): string | null =>
  r.estado === 'comprobado' && r.recibe_aportes && r.alias_estado === 'comprobado' && r.alias_visible_desde !== null && r.alias_visible_desde <= ahora ? r.alias : null;

// ── El lugar ──

export const claveDe = (m: { nodo_key: string; subnodo_key: string | null }): string => m.subnodo_key ?? m.nodo_key;
/** Un barrio que se dio de baja no deja sin lugar a su mural. */
export function lugarDe(unidades: Map<string, Unidad>, m: { nodo_key: string; subnodo_key: string | null }): LugarRef {
  const u = unidades.get(claveDe(m)) ?? unidades.get(m.nodo_key);
  return u === undefined ? { clave: m.nodo_key, nombre: m.nodo_key, escalon: 'departamento' } : ref(u);
}
/** El centro del lugar o, si no lo tiene, el del que lo contiene. */
export function centroDe(unidades: Map<string, Unidad>, clave: string): { lat: number; lng: number } | null {
  for (const c of caminoDeClaves(unidades, clave)) {
    const u = unidades.get(c);
    if (u !== undefined && u.lat !== null && u.lng !== null) return { lat: u.lat, lng: u.lng };
  }
  return null;
}

const NO_DISTINGUEN = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'y', 'e', 'en', 'esquina', 'calle', 'av', 'avenida']);
/** «Mendoza y Laprida» y «esquina Laprida y Mendoza» son la misma. */
export const mismaEsquina = (donde: string): string =>
  sinAcentos(donde).split(/[^a-z0-9ñ]+/).filter((p) => p !== '' && !NO_DISTINGUEN.has(p)).sort().join(' ');

// ── Decidir ──

/** Cambia si cambia algo de lo que se está mirando. */
export const vistoDe = (que: unknown): string => hashContenido(JSON.stringify(que)).slice(0, 40);

/** Quien lo sumó o lo reclama no decide sobre él, aunque modere. */
export const esParte = async (base: Pick<Tx, 'murales'>, quien: string, muralId: string): Promise<boolean> =>
  (await base.murales.count({ where: { id: muralId, OR: [{ sumado_por: quien }, { reclamos: { some: { usuario_id: quien } } }] } })) > 0;

/** Hay alguien más que modere, con su segundo paso, y que no sea parte. Si no hay nadie, decide la misma persona: si no, no se resuelve nunca. */
export const hayOtraPersona = async (base: Pick<Tx, 'usuarios'>, quien: string, muralId: string): Promise<boolean> =>
  (await base.usuarios.count({
    where: {
      id: { not: quien },
      rol: { in: ['moderador', 'admin'] },
      segundo_paso: { activo_en: { not: null } },
      murales_sumados: { none: { id: muralId } },
      murales_reclamados: { none: { mural_id: muralId } },
    },
  })) > 0;

export interface ParaOtraRevision {
  estado: string;
  otra_revision_en: Date | null;
  decidido_en: Date | null;
  mural: { estado: string; decidido_en: Date | null };
}
/** Una sola vez, mientras se guardan las pruebas. También si la moderación sacó el mural. */
export function puedePedirOtra(r: ParaOtraRevision, ahora = new Date()): boolean {
  if (r.otra_revision_en !== null || r.mural.estado === 'sacado') return false;
  const cuando = r.mural.estado === 'no_publicado' ? r.mural.decidido_en : r.estado === 'no_comprobado' ? r.decidido_en : null;
  return cuando !== null && enDias(DIAS_PARA_REVISAR, cuando) > ahora;
}

// ── Irse ──

/**
 * Su artista se va de un mural, o borra su cuenta. Si era el único, del mural no
 * queda nada que mostrar; si lo pintó con otras personas, sigue con ellas y sin
 * la foto, porque ya no está el sí de todas.
 */
export async function sacarArtista(tx: Tx, r: { id: string; mural_id: string; estado: string }): Promise<{ solo: boolean }> {
  await borrarFotosDe(tx, { reclamo_id: r.id });
  await tx.mural_avisos.deleteMany({ where: { mensaje: { reclamo_id: r.id } } });
  await tx.mural_reclamos.delete({ where: { id: r.id } });
  const solo = (await tx.mural_reclamos.count({ where: { mural_id: r.mural_id, estado: 'comprobado' } })) === 0;
  if (r.estado === 'comprobado') {
    if (solo) await tx.mural_gracias.deleteMany({ where: { mural_id: r.mural_id } });
    else await tx.murales.update({ where: { id: r.mural_id }, data: { sin_foto: true } });
  }
  return { solo };
}

/** Lo que dice la foto de un mural para quien no la ve. Repite dónde está. */
export const leyendaDelMural = (donde: string): string => 'Mural en ' + donde;

/** Adentro de la transacción que borra la cuenta (8.4). Lo que sumó queda sin su nombre, como lo demás que es de todos. */
export async function soltarMurales(tx: Tx, usuarioId: string): Promise<void> {
  const mios = (await tx.mural_reclamos.findMany({
    where: { usuario_id: usuarioId },
    select: { id: true, mural_id: true, estado: true, mural: { select: { estado: true, sumado_por: true } } },
    orderBy: { mural_id: 'asc' },
  })) as Array<{ id: string; mural_id: string; estado: string; mural: { estado: string; sumado_por: string | null } }>;
  for (const r of mios) {
    await turnoDelMural(tx, r.mural_id);
    await sacarArtista(tx, r);
    // La foto que subió se va con su cuenta, también si el mural sigue.
    if (r.estado === 'comprobado') await borrarFotosDe(tx, { mural_id: r.mural_id, usuario_id: usuarioId });
    // El que sumó para reclamarlo y nadie llegó a mirar.
    if (r.mural.sumado_por === usuarioId && ['espera', 'otra_foto', 'no_publicado'].includes(r.mural.estado)) {
      await borrarFotosDe(tx, { mural_id: r.mural_id });
      await tx.murales.delete({ where: { id: r.mural_id } });
    }
  }
  await borrarFotosDe(tx, { usuario_id: usuarioId, estado: 'suelta' });
}

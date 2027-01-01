import { FRENO_ABIERTO, type ClaseDeAviso } from '@delocalsoy/contracts';
import { Rechazo, seudonimo, type Sello, type Tx } from '../nucleo/index.js';
import { avisar } from './avisar.js';
import { huellaDe, type AccionDeAviso, type CasoFila, type Objeto } from './avisosDeContenido.js';
import { exigirHabilitacion } from './comidaHabilitada.js';
import { fueraPorModeracion } from './frenosDeOfertas.js';
import { sinQuienResponda } from './titular.js';

/** Lo que se decide sobre un aviso de la gente (5.13, parte B), la primera vez y al mirarlo de nuevo. */

export async function avisarAlTitular(tx: Tx, o: Pick<Objeto, 'activo_id'>, clase: ClaseDeAviso, hecho: string): Promise<void> {
  const titular = await tx.comercio_titulares.findFirst({
    where: { activo_id: o.activo_id, estado: 'comprobado' },
    select: { usuario_id: true },
  });
  await avisar(tx, { para: [titular?.usuario_id ?? null], clase, objeto: { tipo: 'comercio', id: o.activo_id }, hecho });
}

/**
 * Antes de escribir nada: si alguien a quien hay que avisarle está borrando su cuenta, se espera a que
 * termine; si no, espera la otra. Borrar toma la cuenta primero, así que acá también.
 */
export async function esperarCuentas(tx: Tx, activoId: string, casoId: string | null, ademas: Array<string | null> = []): Promise<void> {
  const titulares = (await tx.comercio_titulares.findMany({ where: { activo_id: activoId, estado: 'comprobado' }, select: { usuario_id: true } })) as Array<{ usuario_id: string | null }>;
  const avisaron = casoId === null ? [] : ((await tx.avisos_de_contenido.findMany({ where: { caso_id: casoId }, select: { usuario_id: true } })) as Array<{ usuario_id: string | null }>);
  const ids = [...titulares.map((t) => t.usuario_id), ...avisaron.map((a) => a.usuario_id), ...ademas].filter((id): id is string => id !== null);
  if (ids.length > 0) await tx.$queryRaw`SELECT 1 FROM usuarios WHERE id = ANY(${ids}) ORDER BY id FOR KEY SHARE`;
}

export interface Decidido {
  o: Objeto;
  /** El estado nuevo de la oferta, si cambió. */
  estado: string | null;
}

export async function decidirAviso(tx: Tx, caso: CasoFila, o: Objeto, accion: AccionDeAviso, motivo: string, quien: string): Promise<Decidido> {
  const ahora = new Date();
  // Una segunda revisión la devuelve: el caso ya estaba cerrado.
  const seSaco = caso.estado === 'cerrado' && caso.accion === 'sacar';
  const hecho = caso.id + ':' + ahora.toISOString();
  const cerrar = (mas: object = {}) =>
    tx.casos_de_contenido.update({
      where: { id: caso.id },
      data: { estado: 'cerrado', oculto: false, accion, motivo, decidido_por: quien, decidido_en: ahora, ...mas },
    });
  const decidida = { motivo, decidido_por: quien, decidido_en: ahora };
  const quienesAvisaron = (await tx.avisos_de_contenido.findMany({ where: { caso_id: caso.id }, select: { usuario_id: true } })) as Array<{ usuario_id: string | null }>;
  await avisar(tx, { para: quienesAvisaron.map((a) => a.usuario_id), clase: 'aviso_contestado', objeto: { tipo: 'comercio', id: o.activo_id }, hecho });

  if (o.tipo === 'comercio') {
    if (accion === 'corregir') throw new Rechazo(400, 'a un comercio no se le pide que corrija: se saca o se deja');
    // Al mirarlo de nuevo se contesta por lo que se sacó, no por lo que haya escrito después.
    const descripcion = caso.guardado ?? (seSaco ? null : o.texto[0]);
    const frase = caso.frase ?? (seSaco ? null : o.texto[1]);
    if (accion === 'sacar') {
      if (descripcion === null && frase === null) throw new Rechazo(400, 'el comercio no tiene descripción ni frase');
      if (frase !== null) await tx.comercio_vidrieras.updateMany({ where: { activo_id: o.id }, data: { frase: null, frase_hasta: null } });
      await tx.activos.update({ where: { id: o.id }, data: { descripcion: null } });
      await cerrar({ guardado: descripcion, frase });
      await avisarAlTitular(tx, o, 'descripcion_fuera', hecho);
      return { o, estado: null };
    }
    // Si después de sacarla el titular escribió otra, no se pisa.
    const vuelve = caso.guardado !== null && o.texto[0] === null;
    if (vuelve) await tx.activos.update({ where: { id: o.id }, data: { descripcion } });
    // La frase que se había sacado no vuelve sola, porque dura días, pero se puede escribir de nuevo.
    if (vuelve || (caso.oculto && caso.frase !== null && o.texto[1] !== null)) await avisarAlTitular(tx, o, 'descripcion_se_ve', hecho);
    await cerrar({ guardado: null, frase: null, huella: descripcion && huellaDe([descripcion]), huella_frase: frase && huellaDe([frase]) });
    return { o, estado: null };
  }

  const fuera = await fueraPorModeracion(tx, o.id);
  const porAviso = fuera?.causa === 'avisada' ? fuera : null;
  if (accion === 'corregir') {
    if ((await tx.comercio_titulares.count({ where: { activo_id: o.activo_id, estado: 'comprobado' } })) === 0) {
      throw new Rechazo(400, 'no hay titular comprobado que la pueda corregir');
    }
    // Si está oculta, sigue oculta hasta que se mire corregida.
    if (porAviso !== null) await tx.oferta_frenos.update({ where: { id: porAviso.id }, data: decidida });
    await tx.casos_de_contenido.update({ where: { id: caso.id }, data: { estado: 'a_corregir', accion, ...decidida } });
    await avisarAlTitular(tx, o, 'oferta_a_corregir', hecho);
    return { o, estado: null };
  }
  if (accion === 'dejar') {
    await cerrar({ huella: huellaDe(o.texto) });
    if (porAviso === null || (o.estado !== (seSaco ? 'archivado' : 'pausado') && !o.retirada)) return { o, estado: null };
    await tx.oferta_frenos.update({ where: { id: porAviso.id }, data: { estado: 'aprobada', ...decidida } });
    if (o.retirada) return { o, estado: null };
    if (await sinQuienResponda(tx, o)) {
      await tx.productos.update({ where: { id: o.id }, data: { estado: 'archivado', retirada_en: ahora } });
      return { o, estado: o.estado === 'archivado' ? null : 'archivado' };
    }
    await exigirHabilitacion(tx, o.activo_id, o.que_es);
    await tx.productos.update({ where: { id: o.id }, data: { estado: 'aprobado' } });
    await avisarAlTitular(tx, o, 'oferta_se_ve', hecho);
    return { o, estado: 'aprobado' };
  }
  await cerrar();
  if (fuera !== null) await tx.oferta_frenos.update({ where: { id: fuera.id }, data: { estado: 'sacada', ...decidida } });
  else await tx.oferta_frenos.create({ data: { producto_id: o.id, causa: 'avisada', estado: 'sacada', ...decidida } });
  // El cambio que esperaba tampoco sale.
  await tx.oferta_frenos.updateMany({
    where: { producto_id: o.id, estado: { in: [...FRENO_ABIERTO] } },
    data: { estado: 'no_se_publica', ...decidida },
  });
  await tx.productos.update({ where: { id: o.id }, data: { estado: 'archivado' } });
  await avisarAlTitular(tx, o, 'oferta_fuera', hecho);
  return { o, estado: 'archivado' };
}

export function selloDelAviso({ o, estado }: Decidido, accion: AccionDeAviso, quien: string, lugar: { nodo_key: string; subnodo_key: string | null }): Sello {
  if (estado === null) return { tipo: 'contenido.avisado', payload: { objeto_tipo: o.tipo, accion } };
  return {
    tipo: 'producto.estado_cambiado',
    // El motivo lo leen quien la publicó y quien avisó. No va al libro.
    payload: { producto_id: o.id, activo_id: o.activo_id, ...lugar, estado, motivo: null, moderador_hash: seudonimo(quien) },
  };
}

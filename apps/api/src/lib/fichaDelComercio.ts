import { CAMPOS_DE_LA_FICHA, ataUnSorteo, type CampoDeLaFicha, type ComercioAtributos, type ComercioEdicionSchema } from '@delocalsoy/contracts';
import type { z } from 'zod';
import { seudonimo, type Tx } from '../nucleo/index.js';
import { casoAbierto, turnoDeLosAvisos } from './avisosDeContenido.js';
import { porQueEspera } from './controlOferta.js';
import { NoSeGuarda, sinFreno } from './ofertasDelTitular.js';
import { turnoDelComercio } from './titular.js';

/** Lo que el titular cambia de la ficha de su comercio (5.8, parte D). */

export type EdicionDeFicha = z.infer<typeof ComercioEdicionSchema>;

export async function elTitularDe(base: Pick<Tx, 'comercio_titulares'>, activoId: string, usuarioId: string): Promise<void> {
  if ((await base.comercio_titulares.count({ where: { activo_id: activoId, usuario_id: usuarioId, estado: 'comprobado' } })) === 0) {
    throw new NoSeGuarda(403, { codigo: 'no_es_titular', error: 'solo el titular verificado puede editar la ficha' });
  }
}

/** Nadie mira la descripción antes de que se vea: lo que en una oferta espera, acá no se guarda. */
async function revisarLaDescripcion(tx: Tx, activoId: string, descripcion: string): Promise<void> {
  if (porQueEspera({ nombre: descripcion, categoria: null }, false) !== null) {
    throw new NoSeGuarda(400, { codigo: 'texto', error: 'no se guardó: la descripción dice algo que tendría que mirar una persona. Sacalo y probá de nuevo' });
  }
  if (ataUnSorteo(descripcion)) throw new NoSeGuarda(400, { codigo: 'sorteo', error: 'no se guardó: no se puede atar un sorteo a una compra' });
  const sacada = await tx.casos_de_contenido.findFirst({
    where: { objeto_tipo: 'comercio', objeto_id: activoId, estado: 'cerrado', accion: 'sacar', guardado: descripcion },
    select: { id: true },
  });
  if (sacada !== null) throw new NoSeGuarda(403, { codigo: 'la_saco_moderacion', error: 'esa descripción la sacó la moderación: escribí otra' });
}

export async function cambiarLaFicha(
  tx: Tx,
  activoId: string,
  usuarioId: string,
  pedido: EdicionDeFicha,
): Promise<{ campos: CampoDeLaFicha[]; local_a_la_calle_por: string | null }> {
  await turnoDelComercio(tx, activoId);
  await turnoDeLosAvisos(tx, activoId);
  await elTitularDe(tx, activoId, usuarioId);
  const antes = await tx.activos.findUniqueOrThrow({
    where: { id: activoId },
    select: { descripcion: true, comercio_ficha: { select: { atributos: true, local_a_la_calle_por: true } }, operativa: { select: { horario: true } } },
  });
  const ficha = antes.comercio_ficha!;
  const campos: CampoDeLaFicha[] = [];

  const descripcion = pedido.descripcion === undefined ? antes.descripcion : pedido.descripcion || null;
  if (descripcion !== antes.descripcion) {
    if ((await casoAbierto(tx, 'comercio', activoId))?.oculto === true) {
      throw new NoSeGuarda(409, { codigo: 'en_revision', error: 'la moderación está mirando lo que dice tu comercio: esperá a que conteste' });
    }
    if (descripcion !== null) await sinFreno(tx, activoId);
    if (descripcion !== null) await revisarLaDescripcion(tx, activoId, descripcion);
    campos.push('descripcion');
    await tx.activos.update({ where: { id: activoId }, data: { descripcion } });
  }

  const horarioDeAntes = antes.operativa?.horario ?? null;
  const horario = pedido.horario === undefined ? horarioDeAntes : pedido.horario || null;
  if (horario !== horarioDeAntes) {
    campos.push('horario');
    await tx.activos_operativa.upsert({ where: { activo_id: activoId }, create: { activo_id: activoId, horario, temporada_meses: [] }, update: { horario } });
  }

  const deAntes = (ficha.atributos ?? {}) as Partial<ComercioAtributos>;
  if (pedido.atributos !== undefined) {
    const { accesibilidad, delivery } = pedido.atributos;
    if (accesibilidad === 'verificada' && deAntes.accesibilidad !== 'verificada') {
      throw new NoSeGuarda(400, { codigo: 'datos', error: 'lo que cuenta el comercio no queda como comprobado: poné que sí o que no' });
    }
    if (delivery && deAntes.delivery !== true && (await tx.comercio_contacto.count({ where: { activo_id: activoId } })) === 0) {
      throw new NoSeGuarda(409, { codigo: 'falta_telefono', error: 'para hacer envíos, cargá un teléfono' });
    }
    const nuevos = pedido.atributos as Record<string, unknown>;
    const viejos = deAntes as Record<string, unknown>;
    // Lo que no está es lo mismo que lo que no se contestó.
    const llano = (v: unknown) => JSON.stringify(v === undefined || v === false || v === 'unknown' ? null : Array.isArray(v) ? [...v].sort() : v);
    const igual = (a: unknown, b: unknown) => llano(a ?? (Array.isArray(b) ? [] : null)) === llano(b ?? (Array.isArray(a) ? [] : null));
    campos.push(...CAMPOS_DE_LA_FICHA.filter((c) => (c in nuevos || c in viejos) && !igual(nuevos[c], viejos[c])));
  }

  const marcaba = ficha.local_a_la_calle_por ?? null;
  const local_a_la_calle_por = pedido.local_a_la_calle === undefined ? marcaba : pedido.local_a_la_calle ? seudonimo(usuarioId) : null;
  if (local_a_la_calle_por !== marcaba) campos.push('local_a_la_calle');
  await tx.comercio_ficha.update({
    where: { activo_id: activoId },
    data: {
      ...(pedido.atributos === undefined ? {} : { atributos: pedido.atributos }),
      local_a_la_calle_por,
      // De quién es cada texto, para poder revisarlo si borra su cuenta (lib/textosPropios.ts).
      ...(campos.includes('descripcion') ? { descripcion_por: seudonimo(usuarioId) } : {}),
      ...(campos.includes('horario') ? { horario_por: seudonimo(usuarioId) } : {}),
    },
  });
  return { campos, local_a_la_calle_por };
}

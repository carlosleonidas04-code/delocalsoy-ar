import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { prisma, Prisma } from '@delocalsoy/db';
import { FRENO_ABIERTO, LETRAS_DEL_PASE, type FaltaParaPublicar, type FaltaParaRecibirPedidos } from '@delocalsoy/contracts';
import { Rechazo, seudonimo, turno, type Tx } from '../nucleo/index.js';
import { avisar } from './avisar.js';
import { turnoDeLosAvisos } from './avisosDeContenido.js';
import { cuentasVivas, seMuestra, sinDato, VIVAS } from './cuentaCobro.js';
import { frenosQueLeTocan } from './frenosDeLugar.js';
import { habilitado, lugarAbierto, rubroHabilitado, vendeComida } from './mercadoApertura.js';

/**
 * Quién es titular de un comercio, y si ese comercio puede vender (5.7, §5).
 * Las demás rutas preguntan acá: ninguna compara por su cuenta.
 */

export interface TitularFila {
  id: string;
  activo_id: string;
  usuario_id: string | null;
  estado: string;
  metodo: string;
  expediente_huella: string | null;
  nombre_legal: string | null;
  cuit: string | null;
  domicilio: string | null;
  domicilio_es_para_reclamos: boolean;
  correo_atencion: string | null;
  data_fiscal_url: string | null;
  ok_cuit: boolean | null;
  ok_comercio: boolean | null;
  ok_persona: boolean | null;
  persona_como: string | null;
  motivo: string | null;
  por_revisar_desde: Date | null;
  /** A un titular comprobado le pidieron corregir algo: no vende hasta que se revise. */
  correccion_pedida: boolean;
  /** Entró con el código de quien es titular. */
  con_codigo: boolean;
  creado_en: Date;
  comprobado_en: Date | null;
  terminado_en: Date | null;
  borrar_en: Date | null;
}

type Lector = Pick<Tx, 'comercio_titulares' | 'activos' | 'segundo_paso' | 'frenos_pedidos' | '$queryRaw'>;

export const ABIERTOS = ['reclamado', 'a_corregir'];

export async function esTitular(usuarioId: string, activoId: string): Promise<boolean> {
  const fila = await prisma.comercio_titulares.findFirst({
    where: { activo_id: activoId, usuario_id: usuarioId, estado: 'comprobado' },
    select: { id: true },
  });
  return fila !== null;
}

/** Se puede reclamar, recibir y ver quién vende. */
export const comercioQueSeVe = {
  estado: { in: ['propuesto', 'aprobado'] },
  visibilidad: { not: 'restricted' },
  comercio_ficha: { isNot: null },
};

/** La fila del titular comprobado, si es esta cuenta; para los demás, el comercio no está. */
export async function miTitularidad(base: Pick<Tx, 'comercio_titulares'>, activoId: string, usuarioId: string): Promise<TitularFila> {
  const fila = await base.comercio_titulares.findFirst({
    where: {
      activo_id: activoId,
      usuario_id: usuarioId,
      estado: 'comprobado',
      activo: { estado: { in: ['propuesto', 'aprobado'] }, visibilidad: { not: 'restricted' } },
    },
  });
  if (fila === null) throw new Rechazo(404, 'comercio no encontrado');
  return fila as TitularFila;
}

/** Uno a la vez por comercio: se pide adentro de la transacción, antes de leer. */
export const turnoDelComercio = (tx: Tx, activoId: string): Promise<void> => turno(tx, 'titular:' + activoId);

export const datosCompletos = (t: TitularFila): boolean =>
  Boolean(t.nombre_legal && t.cuit && t.domicilio && t.correo_atencion);

export const todoComprobado = (t: TitularFila): boolean =>
  t.ok_cuit === true && t.ok_comercio === true && t.ok_persona === true;

/** Hay titular, sus cuatro datos están, moderación los vio y no queda nada por corregir ni por revisar. */
export const aLaVista = (t: TitularFila | null): t is TitularFila =>
  t !== null &&
  t.usuario_id !== null &&
  datosCompletos(t) &&
  todoComprobado(t) &&
  !t.correccion_pedida &&
  t.por_revisar_desde === null;

export async function segundoPasoActivo(usuarioId: string, base: Lector = prisma): Promise<boolean> {
  const fila = await base.segundo_paso.findUnique({ where: { usuario_id: usuarioId }, select: { activo_en: true } });
  return Boolean(fila?.activo_en);
}

async function queFalta(base: Lector, activoId: string): Promise<{ falta: FaltaParaPublicar[]; nodo: string | null; subnodo: string | null }> {
  const activo = await base.activos.findUnique({
    where: { id: activoId },
    select: {
      estado: true,
      visibilidad: true,
      nodo_key: true,
      subnodo_key: true,
      comercio_ficha: { select: { rubro_id: true, habilitacion: true } },
      titulares: { where: { OR: [{ estado: 'comprobado' }, { estado: { in: ABIERTOS }, con_codigo: true }] } },
    },
  });
  const filas = (activo?.titulares ?? []) as TitularFila[];
  const titular = filas.find((t) => t.estado === 'comprobado') ?? null;
  const falta: FaltaParaPublicar[] = [];
  if (titular === null || titular.usuario_id === null) falta.push('titular');
  else {
    if (!aLaVista(titular)) falta.push('datos_legales');
    if (!(await segundoPasoActivo(titular.usuario_id, base))) falta.push('segundo_paso');
    // Lo está pasando con su código. Un reclamo ajeno no frena a un comercio que ya vende.
    if (filas.length > 1) falta.push('cambio_de_titular');
  }
  if (activo?.estado !== 'aprobado' || activo.visibilidad !== 'public') falta.push('comercio_no_visible');
  if (!rubroHabilitado(activo?.comercio_ficha?.rubro_id ?? '')) falta.push('rubro_en_espera');
  else if (vendeComida(activo?.comercio_ficha?.rubro_id ?? '') && !habilitado(activo?.comercio_ficha?.habilitacion)) falta.push('habilitacion');
  if (activo !== null && (await base.frenos_pedidos.count({ where: { alcance: 'comercio', clave: activoId, sacado_en: null } })) > 0) falta.push('comercio_frenado');
  return { falta, nodo: activo?.nodo_key ?? null, subnodo: activo?.subnodo_key ?? null };
}

/** Vacío: puede publicar. La usa el 5.8. */
export const faltaParaPublicar = async (activoId: string, base: Lector = prisma): Promise<FaltaParaPublicar[]> =>
  (await queFalta(base, activoId)).falta;

/**
 * Vacío: puede recibir un pedido. La usa el 5.11, adentro de la transacción. El
 * 5.13 le suma los frenos, que también miran quién compra.
 */
export async function faltaParaRecibirPedidos(
  tx: Lector,
  activoId: string,
): Promise<FaltaParaRecibirPedidos[]> {
  const { falta, nodo, subnodo } = await queFalta(tx, activoId);
  if (nodo === null || !lugarAbierto(nodo)) return [...falta, 'lugar_sin_abrir'];
  return (await frenosQueLeTocan(tx, nodo, subnodo)).length === 0 ? falta : [...falta, 'lugar_frenado'];
}

/**
 * null: se cobra en efectivo. Mira solo la más nueva: durante un cambio no se
 * muestra ninguna. Es para un pedido aceptado (5.11), no para la ficha.
 */
export async function cuentaVisible(
  activoId: string,
  base: Pick<Tx, 'comercio_titulares' | 'comercio_cuentas_cobro'> = prisma,
): Promise<{ tipo: 'alias' | 'cbu'; valor: string; a_nombre_de: string; enlace_pago: string | null } | null> {
  const titular = (await base.comercio_titulares.findFirst({
    where: { activo_id: activoId, estado: 'comprobado' },
  })) as TitularFila | null;
  if (!aLaVista(titular)) return null;
  const [cuenta] = await cuentasVivas(base, titular.id);
  if (!seMuestra(cuenta)) return null;
  return {
    tipo: cuenta.tipo as 'alias' | 'cbu',
    valor: cuenta.valor as string,
    a_nombre_de: titular.nombre_legal as string,
    enlace_pago: cuenta.enlace_pago,
  };
}

/** El WhatsApp, si el titular lo prendió. Para «Datos de quien vende» y para ningún listado. */
export async function whatsappALaVista(activoId: string): Promise<string | null> {
  const fila = await prisma.comercio_contacto.findFirst({
    where: { activo_id: activoId, mostrar_whatsapp: true, titular: { estado: 'comprobado' } },
    select: { telefono: true },
  });
  return fila?.telefono ?? null;
}

// ── Las palabras de siempre ──

const COMO_SE_LLAMABA: Record<string, string> = {
  reclamado: 'reclamada',
  a_corregir: 'reclamada',
  comprobado: 'verificada',
  no_comprobado: 'rechazada',
  desistido: 'desistida',
  terminado: 'sin_reclamo',
};
export const estadoDeSiempre = (estado: string): string => COMO_SE_LLAMABA[estado] ?? 'sin_reclamo';

/**
 * Deja en `comercio_ficha.titularidad` el reflejo que leen las listas públicas:
 * el estado y cómo se comprobó, sin datos. El seudónimo va solo con titular
 * comprobado, porque la regla del punto exacto lo compara (lib/punto-publico.ts).
 */
export async function reflejar(tx: Tx, activoId: string): Promise<void> {
  const filas = (await tx.comercio_titulares.findMany({
    where: { activo_id: activoId },
    orderBy: [{ creado_en: 'desc' }, { id: 'desc' }],
  })) as TitularFila[];
  const fila =
    filas.find((f) => f.estado === 'comprobado') ?? filas.find((f) => ABIERTOS.includes(f.estado)) ?? filas[0];
  const estado = estadoDeSiempre(fila?.estado ?? '');
  const titularidad = {
    estado,
    ...(fila === undefined || estado === 'sin_reclamo' ? {} : { metodo: fila.metodo }),
    ...(estado === 'verificada' && fila?.comprobado_en ? { verificado_at: fila.comprobado_en.toISOString().slice(0, 10) } : {}),
    ...(estado === 'verificada' && fila?.usuario_id ? { reclamado_por_hash: seudonimo(fila.usuario_id) } : {}),
  };
  await tx.comercio_ficha.update({ where: { activo_id: activoId }, data: { titularidad: titularidad as Prisma.InputJsonObject } });
}

// ── Decidir ──

/**
 * Quien decide reclamó este comercio alguna vez, o es su titular. Se mira el
 * comercio y no solo el reclamo que se decide: rechazar a otra persona también
 * es decidir sobre lo propio. No lo impide (lo decidió la DH el 24-dic-2026):
 * hace que quede dicho.
 */
export const tieneRelacion = async (base: Pick<Tx, 'comercio_titulares'>, usuarioId: string, activoId: string): Promise<boolean> =>
  (await base.comercio_titulares.count({ where: { activo_id: activoId, usuario_id: usuarioId } })) > 0;

const DIA = 86_400_000;
export const enDias = (dias: number): Date => new Date(Date.now() + dias * DIA);
/** Quien venga después no lee los mensajes de antes, ni ve a quién había bloqueado el anterior, su teléfono, su vidriera ni las fotos que no llegó a poner. */
async function empezarDeCero(tx: Tx, activoId: string, ahora: Date): Promise<void> {
  await tx.comercio_ficha.update({ where: { activo_id: activoId }, data: { mensajes_desde: ahora, recibe_mensajes: true } });
  await tx.comercio_contacto.deleteMany({ where: { activo_id: activoId } });
  await tx.comercio_vidrieras.deleteMany({ where: { activo_id: activoId } });
  await tx.bloqueos.deleteMany({ where: { activo_id: activoId, lo_puso: 'comercio' } });
  await tx.fotos.updateMany({ where: { activo_id: activoId, estado: 'suelta' }, data: { estado: 'borrada', borrar_en: ahora } });
}

/** Lo que no llegó a comprobarse (5.7, §3). */
export const DIAS_SIN_COMPROBAR = 90;
/** Los datos de quien fue titular: 3 años (D-MA-23). */
const DIAS_TERMINADO = 3 * 365 + 1;

/** Una decisión sobre un reclamo: el mismo se puede volver a mirar, y cada vez se avisa. */
export const hechoDe = (fila: { id: string }, ahora = new Date()): string => fila.id + ':' + ahora.toISOString();

/**
 * `fila` pasa a ser la titular comprobada. Quien lo era antes termina, y los
 * otros reclamos abiertos quedan sin comprobar. A cada uno le llega su aviso, y
 * la cuenta para cobrar de quien termina se borra. Devuelve si cambió de persona.
 */
export async function comprobarTitular(tx: Tx, fila: TitularFila, datos: Prisma.comercio_titularesUncheckedUpdateInput): Promise<boolean> {
  const ahora = new Date();
  const otros = (await tx.comercio_titulares.findMany({
    where: { activo_id: fila.activo_id, estado: { in: ['comprobado', ...ABIERTOS] }, id: { not: fila.id } },
    select: { id: true, usuario_id: true, estado: true },
  })) as Array<{ id: string; usuario_id: string | null; estado: string }>;
  const cuentasDe = (comprobado: boolean) =>
    otros.filter((o) => (o.estado === 'comprobado') === comprobado && o.usuario_id !== fila.usuario_id).map((o) => o.usuario_id);
  await tx.comercio_cuentas_cobro.updateMany({
    where: { titular_id: { in: otros.map((o) => o.id) }, estado: { in: VIVAS } },
    data: sinDato('quitada'),
  });
  const { count } = await tx.comercio_titulares.updateMany({
    where: { activo_id: fila.activo_id, estado: 'comprobado', id: { not: fila.id } },
    data: { estado: 'terminado', terminado_en: ahora, por_revisar_desde: null, borrar_en: enDias(DIAS_TERMINADO) },
  });
  // En el comercio y no en la fila de quien termina: esa se borra a los 3 años, y los mensajes no.
  if (count > 0) await empezarDeCero(tx, fila.activo_id, ahora);
  // El código que hubiera creado quien termina ya no sirve.
  await tx.comercio_pases.deleteMany({ where: { activo_id: fila.activo_id } });
  await tx.comercio_titulares.updateMany({
    where: { activo_id: fila.activo_id, estado: { in: ABIERTOS }, id: { not: fila.id } },
    data: {
      estado: 'no_comprobado',
      motivo: 'Se comprobó a otra persona como titular de este comercio.',
      por_revisar_desde: null,
      borrar_en: enDias(DIAS_SIN_COMPROBAR),
    },
  });
  await tx.comercio_titulares.update({
    where: { id: fila.id },
    data: { ...datos, estado: 'comprobado', comprobado_en: ahora, por_revisar_desde: null, correccion_pedida: false, borrar_en: null },
  });
  await reflejar(tx, fila.activo_id);
  const aviso = { objeto: { tipo: 'comercio' as const, id: fila.activo_id }, hecho: hechoDe(fila, ahora) };
  await avisar(tx, { ...aviso, para: [fila.usuario_id], clase: 'titular_comprobado' });
  await avisar(tx, { ...aviso, para: cuentasDe(true), clase: 'titular_terminado' });
  await avisar(tx, { ...aviso, para: cuentasDe(false), clase: 'titular_no_comprobado' });
  return count > 0;
}

/** Un reclamo abierto se cierra sin comprobar: se desiste, o moderación dice que no. */
export async function cerrarReclamo(tx: Tx, fila: TitularFila, estado: 'desistido' | 'no_comprobado', motivo?: string): Promise<void> {
  await tx.comercio_titulares.update({
    where: { id: fila.id },
    data: { estado, por_revisar_desde: null, borrar_en: enDias(DIAS_SIN_COMPROBAR), ...(motivo === undefined ? {} : { motivo }) },
  });
  await reflejar(tx, fila.activo_id);
  if (estado === 'no_comprobado') {
    await avisar(tx, { para: [fila.usuario_id], clase: 'titular_no_comprobado', objeto: { tipo: 'comercio', id: fila.activo_id }, hecho: hechoDe(fila) });
  }
  // El comercio vuelve a vender: quien lo estaba pasando tiene que saberlo.
  if (fila.con_codigo) await avisarAlTitular(tx, fila, 'pase_sin_terminar');
}

/** A quien es titular hoy, de lo que pasa con el código que creó. */
export async function avisarAlTitular(tx: Tx, reclamo: { id: string; activo_id: string }, clase: 'pase_usado' | 'pase_sin_terminar'): Promise<void> {
  const titular = await tx.comercio_titulares.findFirst({
    where: { activo_id: reclamo.activo_id, estado: 'comprobado' },
    select: { usuario_id: true },
  });
  await avisar(tx, { para: [titular?.usuario_id ?? null], clase, objeto: { tipo: 'comercio', id: reclamo.activo_id }, hecho: reclamo.id });
}

/**
 * La oferta estaba cuando quien era titular dejó el comercio, y nadie ocupó su
 * lugar: ninguna decisión la vuelve a mostrar. La que propone un vecino después,
 * o en un comercio que nunca tuvo titular, sigue como siempre.
 */
export async function sinQuienResponda(tx: Tx, oferta: { activo_id: string; id: string }): Promise<boolean> {
  const [fila] = (await tx.$queryRaw`
    SELECT 1 FROM "productos" p JOIN "comercio_titulares" t ON t."activo_id" = p."activo_id" AND t."estado" = 'terminado' AND t."terminado_en" >= p."created_at"
    WHERE p."id" = ${oferta.id} AND NOT EXISTS (SELECT 1 FROM "comercio_titulares" c WHERE c."activo_id" = p."activo_id" AND c."estado" = 'comprobado')
    LIMIT 1`) as unknown[];
  return fila !== undefined;
}

/**
 * Deja de ser titular y no viene nadie (5.8, §6): se borran el teléfono, la
 * cuenta para cobrar y el código para pasarlo, y se retiran las ofertas, porque
 * ya nadie responde por ellas. Las promociones las apaga la base. Se llama con
 * los dos turnos tomados: el del comercio y el de los avisos.
 */
export async function dejarDeSerTitular(tx: Tx, fila: TitularFila): Promise<void> {
  const ahora = new Date();
  const suyas = { activo_id: fila.activo_id };
  await tx.comercio_cuentas_cobro.updateMany({ where: { titular_id: fila.id, estado: { in: VIVAS } }, data: sinDato('quitada') });
  await tx.comercio_pases.deleteMany({ where: suyas });
  await tx.comercio_titulares.update({
    where: { id: fila.id },
    data: { estado: 'terminado', terminado_en: ahora, por_revisar_desde: null, borrar_en: enDias(DIAS_TERMINADO) },
  });
  const aLaVistaOEsperando = { ...suyas, estado: { in: ['aprobado', 'propuesto'] } };
  await tx.oferta_frenos.updateMany({ where: { producto: aLaVistaOEsperando, estado: { in: [...FRENO_ABIERTO] } }, data: { estado: 'corregida', decidido_en: ahora } });
  await tx.productos.updateMany({ where: aLaVistaOEsperando, data: { estado: 'archivado', retirada_en: ahora } });
  // La que está mirando la moderación también: decida lo que decida, no vuelve a salir sin nadie que responda.
  await tx.productos.updateMany({ where: { ...suyas, estado: 'pausado' }, data: { estado: 'archivado', retirada_en: ahora } });
  await empezarDeCero(tx, fila.activo_id, ahora);
  // Sin teléfono no hay envíos: quien venga después lo vuelve a contar.
  const ficha = await tx.comercio_ficha.findUniqueOrThrow({ where: { activo_id: fila.activo_id }, select: { atributos: true } });
  const atributos = ficha.atributos as { delivery?: boolean } | null;
  if (atributos?.delivery === true) await tx.comercio_ficha.update({ where: { activo_id: fila.activo_id }, data: { atributos: { ...atributos, delivery: false } } });
  await reflejar(tx, fila.activo_id);
}

/**
 * La persona borra su cuenta. Lo que tenía comprobado termina: el comercio queda
 * sin titular y sus datos legales esperan los 3 años de siempre (D-MA-23), ya
 * sin la cuenta. Los reclamos que no llegaron a comprobarse se borran.
 */
export async function soltarComercios(tx: Tx, usuarioId: string): Promise<void> {
  const mias = async () => (await tx.comercio_titulares.findMany({ where: { usuario_id: usuarioId, estado: { not: 'terminado' } } })) as TitularFila[];
  const turnos = [...new Set((await mias()).map((f) => f.activo_id))].sort();
  for (const activoId of turnos) {
    await turnoDelComercio(tx, activoId);
    await turnoDeLosAvisos(tx, activoId);
  }
  // Desde acá, un reclamo nuevo de esta cuenta espera y no entra.
  await tx.$queryRaw`SELECT 1 FROM usuarios WHERE id = ${usuarioId} FOR UPDATE`;
  const filas = await mias();
  if (filas.some((f) => !turnos.includes(f.activo_id))) throw new Rechazo(409, 'tus comercios cambiaron en este momento: probá de nuevo');
  for (const fila of filas) {
    if (fila.estado === 'comprobado') {
      await dejarDeSerTitular(tx, fila);
    } else {
      if (ABIERTOS.includes(fila.estado) && fila.con_codigo) await avisarAlTitular(tx, fila, 'pase_sin_terminar');
      await tx.comercio_titulares.delete({ where: { id: fila.id } });
      await reflejar(tx, fila.activo_id);
    }
  }
}

// ── El número de expediente ──

/** null si falta TITULARES_KEY (32 caracteres o más): no se reclama con expediente. */
export const huellaDeExpediente = (expediente: string): string | null =>
  huella('expediente', expediente.replace(/\s+/g, '').toUpperCase());

function huella(de: 'expediente' | 'pase', limpio: string): string | null {
  const llave = process.env.TITULARES_KEY;
  if (!llave || llave.length < 32) return null;
  return createHmac('sha256', llave).update(de + '|' + limpio).digest('hex');
}

export const mismaHuella = (a: string, b: string): boolean =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// ── El código para pasar un comercio ──

export const DIAS_DEL_PASE = 7;
export const nuevoPase = (): string => Array.from({ length: 6 }, () => LETRAS_DEL_PASE[randomInt(LETRAS_DEL_PASE.length)]).join('');
/** Como la del expediente. Sin llave, seis letras se adivinan probando. */
export const huellaDePase = (codigo: string): string | null => huella('pase', codigo);

/**
 * El mensaje de un error de base puede traer lo que se quiso guardar. En estas
 * rutas eso es un CUIT o un domicilio: al registro del servidor va solo el tipo.
 */
export const sinDatos = (err: unknown): string => {
  const e = err as { code?: unknown; name?: unknown } | null;
  return String(e?.code ?? e?.name ?? 'error');
};

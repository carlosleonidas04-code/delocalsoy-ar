import { prisma } from '@delocalsoy/db';

/**
 * Borrado de cada hora (D-MA-23): los datos de quien reclamó o fue titular de un
 * comercio, cuando vence su plazo; la cuenta para cobrar que ya se reemplazó; el
 * registro de quién miró un dato, al año; los
 * códigos vencidos para pasar un comercio; los avisos propios, a los 90 días; y
 * lo que decidió la moderación sobre una oferta, un aviso, una segunda revisión o un freno de pedidos, a los 3 años (5.13).
 * Quién avisó que algo estaba mal se borra a los 90 días de la decisión, y la
 * descripción que se sacó, a los 45: hasta ahí se puede pedir otra revisión.
 * De los murales (3.10), a los 90 días: quien dijo que era suyo y no se comprobó,
 * lo que se avisó y ya se decidió, y el que no se publicó.
 * Los enlaces que se mandaron por correo, apenas vencen; y el correo que en un día no salió (8.2).
 * Un pedido de sacar el segundo paso que nadie terminó, a los 30 días; cerrado, al año (8.1).
 * Se puede repetir sin efecto. Dice cuántos borró, nunca cuáles.
 */
const UN_ANIO_MS = 365 * 86_400_000;
const AVISOS_MS = 90 * 86_400_000;
const FRENOS_MS = 3 * UN_ANIO_MS;
const QUIEN_AVISO_MS = 90 * 86_400_000;
const DESCRIPCION_MS = 45 * 86_400_000;
const MURALES_MS = 90 * 86_400_000;
const CORREOS_MS = 86_400_000;
const RECUPERACIONES_MS = 30 * 86_400_000;

export interface Limpieza {
  titulares: number;
  accesos: number;
  cuentas: number;
  avisos: number;
  pases: number;
  frenos: number;
  quienes_avisaron: number;
  descripciones: number;
  casos: number;
  revisiones: number;
  frenos_de_comercios: number;
  reclamos_de_murales: number;
  avisos_de_murales: number;
  murales: number;
  correos: number;
  recuperaciones: number;
}

export async function limpiarVencidos(ahora = new Date()): Promise<Limpieza> {
  const hace = (ms: number) => ({ lt: new Date(ahora.getTime() - ms) });
  const [titulares, , accesos, cuentas, avisos, pases, frenos, quienes, descripciones, casos, revisiones, deComercios, reclamosDeMurales, avisosDeMurales, murales, correos, recuperaciones] = await prisma.$transaction([
    prisma.comercio_titulares.deleteMany({ where: { borrar_en: { lte: ahora } } }),
    // Un reclamo que quedó sin corregir: el comercio vuelve a no tener ninguno.
    prisma.$executeRaw`
      UPDATE comercio_ficha cf SET titularidad = '{"estado": "sin_reclamo"}'::jsonb
       WHERE cf.titularidad ->> 'estado' = 'reclamada'
         AND NOT EXISTS (SELECT 1 FROM comercio_titulares t
                          WHERE t.activo_id = cf.activo_id AND t.estado IN ('reclamado', 'a_corregir'))`,
    prisma.accesos_a_datos.deleteMany({ where: { en: { lt: new Date(ahora.getTime() - UN_ANIO_MS) } } }),
    // La de antes se guarda por si se frena el cambio. Cuando la nueva ya se ve, no hace falta.
    prisma.$executeRaw`
      UPDATE comercio_cuentas_cobro vieja SET estado = 'quitada', valor = NULL, enlace_pago = NULL
       WHERE vieja.estado IN ('por_comprobar', 'comprobada')
         AND EXISTS (SELECT 1 FROM comercio_cuentas_cobro nueva
                      WHERE nueva.titular_id = vieja.titular_id AND nueva.estado = 'comprobada'
                        AND nueva.visible_desde <= ${ahora}
                        AND (nueva.creada_en, nueva.id) > (vieja.creada_en, vieja.id))`,
    prisma.avisos_propios.deleteMany({ where: { creado_en: { lt: new Date(ahora.getTime() - AVISOS_MS) } } }),
    prisma.comercio_pases.deleteMany({ where: { vence_en: { lte: ahora } } }),
    // La que sigue fuera de la vista no se borra: con ella el titular la podría volver a publicar.
    prisma.oferta_frenos.deleteMany({
      where: { decidido_en: { lt: new Date(ahora.getTime() - FRENOS_MS) }, estado: { notIn: ['pausada', 'sacada'] } },
    }),
    // También si se pidió corregir y nadie lo corrigió: la decisión ya se le contó.
    prisma.avisos_de_contenido.updateMany({
      where: { usuario_id: { not: null }, caso: { estado: { not: 'espera' }, decidido_en: hace(QUIEN_AVISO_MS) } },
      data: { usuario_id: null },
    }),
    // Mientras alguien la espera, no: la segunda revisión puede devolverla. Con el comercio sacado, nadie la contesta.
    prisma.$executeRaw`
      UPDATE casos_de_contenido c SET guardado = NULL, frase = NULL
       WHERE c.estado = 'cerrado' AND (c.guardado IS NOT NULL OR c.frase IS NOT NULL) AND c.decidido_en < ${new Date(ahora.getTime() - DESCRIPCION_MS)}
         AND NOT EXISTS (SELECT 1 FROM segundas_revisiones r JOIN activos a ON a.id = r.activo_id AND a.visibilidad <> 'restricted'
                          WHERE r.decision_tipo = 'aviso' AND r.decision_id = c.id AND r.estado = 'espera')`,
    prisma.casos_de_contenido.deleteMany({ where: { estado: 'cerrado', decidido_en: hace(FRENOS_MS) } }),
    prisma.segundas_revisiones.deleteMany({ where: { OR: [{ contestada_en: hace(FRENOS_MS) }, { estado: 'espera', contestar_hasta: hace(FRENOS_MS) }] } }),
    prisma.frenos_pedidos.deleteMany({ where: { sacado_en: hace(FRENOS_MS) } }),
    prisma.mural_reclamos.deleteMany({ where: { estado: { in: ['no_comprobado', 'pide_mas'] }, movido_en: hace(MURALES_MS) } }),
    prisma.mural_avisos.deleteMany({ where: { estado: 'decidido', decidido_en: hace(MURALES_MS) } }),
    prisma.murales.deleteMany({ where: { estado: { in: ['no_publicado', 'otra_foto'] }, movido_en: hace(MURALES_MS) } }),
    prisma.correos.deleteMany({ where: { OR: [{ vence_en: { lte: ahora } }, { mandado_en: null, creado_en: hace(CORREOS_MS) }] } }),
    prisma.recuperaciones.deleteMany({ where: { OR: [{ cerrada_en: null, pedida_en: hace(RECUPERACIONES_MS) }, { cerrada_en: hace(UN_ANIO_MS) }] } }),
  ]);
  return {
    titulares: titulares.count,
    accesos: accesos.count,
    cuentas,
    avisos: avisos.count,
    pases: pases.count,
    frenos: frenos.count,
    quienes_avisaron: quienes.count,
    descripciones,
    casos: casos.count,
    revisiones: revisiones.count,
    frenos_de_comercios: deComercios.count,
    reclamos_de_murales: reclamosDeMurales.count,
    avisos_de_murales: avisosDeMurales.count,
    murales: murales.count,
    correos: correos.count,
    recuperaciones: recuperaciones.count,
  };
}

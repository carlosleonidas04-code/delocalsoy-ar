import { GRUPOS_DE_OFERTAS, grupoDeOferta, type GrupoDeOfertas, type ResumenDeComercio } from '@delocalsoy/contracts';
import { prisma } from '@delocalsoy/db';
import { cuentasVivas, enEspera } from './cuentaCobro.js';
import { mensajesDe } from './mensajesDeComercio.js';
import { ofertasDeUnComercio } from './ofertasPropias.js';
import type { TitularFila } from './titular.js';

/** «Mi comercio · resumen» (5.8, §6): cada cantidad sale de la misma consulta que su pestaña. */
export async function resumenDe(titular: TitularFila): Promise<ResumenDeComercio> {
  const id = titular.activo_id;
  const [activo, contacto, mensajes, ofertas, [nueva, anterior], ultima] = await Promise.all([
    prisma.activos.findUniqueOrThrow({ where: { id }, select: { titulo: true, nodo_key: true, subnodo_key: true, comercio_ficha: { select: { habilitacion: true } } } }),
    prisma.comercio_contacto.findUnique({ where: { activo_id: id }, select: { mostrar_whatsapp: true } }),
    mensajesDe(id),
    ofertasDeUnComercio(id),
    cuentasVivas(prisma, titular.id),
    prisma.comercio_cuentas_cobro.findFirst({ where: { titular_id: titular.id }, orderBy: [{ creada_en: 'desc' }, { id: 'desc' }], select: { estado: true } }),
  ]);
  const cuantas = Object.fromEntries(GRUPOS_DE_OFERTAS.map((g) => [g, 0])) as Record<GrupoDeOfertas, number>;
  for (const o of ofertas) cuantas[grupoDeOferta(o)] += 1;
  const promociones = ofertas.flatMap((o) => (o.promocion === null ? [] : [o.promocion.hasta])).sort();
  // La que vale: durante un cambio, la de antes.
  const cuenta = nueva !== undefined && enEspera(nueva) ? (anterior ?? nueva) : nueva;
  const habilitacion = (activo.comercio_ficha?.habilitacion ?? {}) as { estado?: string; fecha_verificacion?: string };
  return {
    comercio_id: id,
    titulo: activo.titulo,
    nodo_key: activo.nodo_key,
    subnodo_key: activo.subnodo_key,
    mensajes: { cuantos: mensajes.length, ultimo: mensajes.at(-1)?.created_at.toISOString() ?? null },
    ofertas: cuantas,
    sin_confirmar: ofertas.filter((o) => grupoDeOferta(o) === 'a_la_vista' && !o.hoy_confirmado).length,
    promociones: { cuantas: promociones.length, termina_la_ultima: promociones.at(-1) ?? null },
    cuenta_cobro: cuenta !== undefined ? (cuenta.estado as 'por_comprobar' | 'comprobada') : ultima?.estado === 'no_coincide' ? 'no_coincide' : 'sin_cuenta',
    cuenta_comprobada_en: cuenta?.estado === 'comprobada' ? (cuenta.comprobada_en?.toISOString() ?? null) : null,
    habilitacion: { estado: habilitacion.estado ?? 'sin_dato', fecha: habilitacion.fecha_verificacion ?? null },
    telefono: contacto !== null,
    muestra_whatsapp: contacto?.mostrar_whatsapp === true,
  };
}

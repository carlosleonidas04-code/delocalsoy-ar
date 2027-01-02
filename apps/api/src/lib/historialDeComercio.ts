import { COMERCIO_SELLOS_HISTORIAL, ComercioHistorialSchema, type ComercioHistorial } from '@delocalsoy/contracts';
import { prisma } from '@delocalsoy/db';
import { EN_RUBRO_ABIERTO } from './ofertasPublicas.js';
import { motivoVisible } from './ofertasPropias.js';

/**
 * El historial público de una ficha, derivado de los sellos (ADR-032): qué
 * cambió y cuándo, y el motivo de lo que decidió la moderación. Ningún renglón
 * dice quién lo hizo, tampoco con seudónimo: el de un titular es el mismo de sus
 * reportes.
 */

interface SelloFila {
  type: string;
  payload: Record<string, unknown>;
  occurred_at: Date;
}
/** Los más nuevos. Un comercio que publica todos los días junta cientos. */
export const CUANTOS = 200;

export async function historialDe(comercioId: string): Promise<ComercioHistorial> {
  const [sellos, aLaVista] = await Promise.all([
    prisma.events_raw.findMany({
      where: {
        OR: [
          { type: { in: COMERCIO_SELLOS_HISTORIAL.filter((t) => t.startsWith('comercio.')) }, payload: { path: ['comercio_id'], equals: comercioId } },
          { type: 'producto.publicado', payload: { path: ['activo_id'], equals: comercioId } },
          // Una que se rechazó o está en pausa no se cuenta: no se vio, o todavía no se decidió.
          { type: 'producto.estado_cambiado', AND: [{ payload: { path: ['activo_id'], equals: comercioId } }, { OR: [{ payload: { path: ['estado'], equals: 'aprobado' } }, { payload: { path: ['estado'], equals: 'archivado' } }] }] },
        ],
      },
      orderBy: [{ occurred_at: 'desc' }, { id: 'desc' }],
      take: CUANTOS,
    }) as Promise<SelloFila[]>,
    prisma.$queryRaw`SELECT "id", "nombre" FROM "ofertas_publicas" WHERE ${EN_RUBRO_ABIERTO} AND "activo_id" = ${comercioId}` as Promise<Array<{ id: string; nombre: string }>>,
  ]);
  const nombres = new Map(aLaVista.map((o) => [o.id, o.nombre]));

  const entradas = sellos.reverse().flatMap((s): Array<Record<string, unknown>> => {
    const p = s.payload;
    const comun = { type: s.type, occurred_at: s.occurred_at.toISOString() };
    const oferta = nombres.get(String(p.producto_id)) ?? null;
    switch (s.type) {
      case 'comercio.ingestado':
      case 'comercio.titular_cambiado':
      case 'comercio.titular_dejado':
      case 'comercio.vidriera':
        return [comun];
      case 'comercio.estado_cambiado':
        return [{ ...comun, estado_anterior: p.estado_anterior, estado_nuevo: p.estado_nuevo, justificacion: p.justificacion }];
      case 'comercio.titularidad_reclamada':
        // SIN identificador_hash y SIN reclamado_por_hash (DH §7.2, H1).
        return [{ ...comun, metodo: p.metodo }];
      case 'comercio.titularidad_verificada':
        return [{ ...comun, metodo: p.metodo, ...(typeof p.motivo === 'string' ? { motivo: p.motivo } : {}) }];
      case 'comercio.titularidad_rechazada':
        return [{ ...comun, metodo: p.metodo, motivo: p.motivo }];
      case 'comercio.titularidad_desistida':
        return [{ ...comun, metodo: p.metodo ?? null }];
      case 'comercio.habilitacion_actualizada':
        return [{ ...comun, estado_anterior: p.estado_anterior, estado_nuevo: p.estado_nuevo, fuente_key: p.fuente_key ?? null, justificacion: p.justificacion }];
      case 'comercio.atributos_editados':
        return [{ ...comun, ...(Array.isArray(p.campos) ? { campos: p.campos } : {}) }];
      case 'comercio.promocion': {
        const { accion, forma, precio_centavos = null, lleva = null, paga = null, precio_antes_centavos = null, desde, hasta } = p;
        return [{ ...comun, oferta, accion, forma, precio_centavos, lleva, paga, precio_antes_centavos, desde, hasta }];
      }
      case 'producto.publicado':
        return [{ ...comun, oferta }];
      case 'producto.estado_cambiado':
        return [{ ...comun, oferta, estado: p.estado, motivo: motivoVisible(p) }];
      default:
        return []; // lista blanca: un sello futuro NO se expone por omisión (R15)
    }
  });
  return ComercioHistorialSchema.parse(entradas);
}

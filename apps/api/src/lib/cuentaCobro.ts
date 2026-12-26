import type { Tx } from '../nucleo/index.js';

/**
 * La cuenta para cobrar (5.7, parte B). Una cuenta «viva» es la que conserva su
 * dato: por comprobar o comprobada. Hay a lo sumo dos: la de antes y la nueva.
 * Qué se ve se calcula al leer, con el reloj del servidor.
 */

export interface CuentaFila {
  id: string;
  activo_id: string;
  titular_id: string;
  tipo: string;
  valor: string | null;
  enlace_pago: string | null;
  estado: string;
  visible_desde: Date | null;
  creada_en: Date;
  comprobada_en: Date | null;
}

type Lector = Pick<Tx, 'comercio_cuentas_cobro'>;

/** Una cuenta que cambia se muestra recién a las 24 horas (D-MA-3). */
export const ESPERA_MS = 24 * 3_600_000;
export const VIVAS = ['por_comprobar', 'comprobada'];

/** De la más nueva a la más vieja. */
export const cuentasVivas = async (base: Lector, titularId: string): Promise<CuentaFila[]> =>
  (await base.comercio_cuentas_cobro.findMany({
    where: { titular_id: titularId, estado: { in: VIVAS } },
    orderBy: [{ creada_en: 'desc' }, { id: 'desc' }],
  })) as CuentaFila[];

/**
 * Todavía no se mostró a nadie: se puede frenar. Una que nunca se comprobó sigue
 * en espera aunque pasen las 24 horas: no reemplaza a la de antes.
 */
export const enEspera = (c: CuentaFila, ahora = Date.now()): boolean =>
  c.comprobada_en === null || c.visible_desde === null || c.visible_desde.getTime() > ahora;

/** Se muestra: comprobada y pasadas las 24 horas si fue un cambio. */
export const seMuestra = (c: CuentaFila | undefined, ahora = Date.now()): c is CuentaFila =>
  c !== undefined && c.estado === 'comprobada' && !enEspera(c, ahora);

/** Deja de servir: el dato se borra en la misma escritura. */
export const sinDato = (estado: 'quitada' | 'frenada' | 'no_coincide') => ({ estado, valor: null, enlace_pago: null });

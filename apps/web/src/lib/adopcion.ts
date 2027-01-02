import { conPermiso } from './gestion';
import { leerCuerpo } from './lectura';

/**
 * El panel de adopción (9.4): las cinco medidas del piloto, sin datos de
 * personas. `docs/pantallas/ESPECIFICACION_PANTALLAS_PANEL_ADOPCION.md`.
 */
export interface MedidaDeAdopcion {
  /** Lo de hoy (null: «sin dato», R15). */
  hoy: number | null;
  /** El total. */
  total: number | null;
  /** La serie por semana: solo las semanas que pasaron. */
  serie: { semana: number; valor: number }[];
}

export interface PanelDeAdopcion {
  /** El primer día con un reporte real, o null si todavía no hay datos. */
  inicio: string | null;
  /** Cuántas semanas van desde el inicio, con la que está corriendo. */
  semanas: number;
  medidas: {
    cuentas: MedidaDeAdopcion;
    reportes: MedidaDeAdopcion;
    corroboradores: MedidaDeAdopcion;
    avanzaron: MedidaDeAdopcion;
    resueltos: MedidaDeAdopcion;
  };
}

export const leerAdopcion = async (): Promise<PanelDeAdopcion> =>
  (await leerCuerpo<{ data: PanelDeAdopcion }>('/api/gestion/adopcion', [], (ruta) => fetch(ruta, { headers: conPermiso() }))).data;

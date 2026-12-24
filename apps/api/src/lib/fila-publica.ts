// Lo que una lectura sin sesión muestra de una fila (ADR-027, Ley 25.326). El
// seudónimo de quien la cargó es siempre el mismo para la misma persona:
// publicado, permitía juntar todo lo que hizo sin tener cuenta. La base lo
// conserva y las rutas con sesión lo siguen usando.

/** La fila sin el seudónimo de quien la cargó ni el hash que se calcula con su cuenta. */
export function sinAutor<T extends object>(fila: T): Omit<T, 'created_by_hash' | 'hash'> {
  const { created_by_hash: _autor, hash: _hash, ...resto } = fila as T & { created_by_hash?: unknown; hash?: unknown };
  return resto as Omit<T, 'created_by_hash' | 'hash'>;
}

/**
 * Columnas de un reporte que se publican. Es una lista de lo que sale y no de lo
 * que se quita: una columna nueva no se publica por omisión. Quedan afuera
 * created_by_hash, hash, reportado_por, mediador_ref y consentimiento.
 */
export const REPORTE_PUBLICO = {
  id: true,
  nodo_id: true,
  categoria: true,
  descripcion: true,
  estado: true,
  lat: true,
  lng: true,
  is_synthetic: true,
  created_at: true,
  updated_at: true,
  subnodo_key: true,
  dominio: true,
  tipo: true,
  canal_ingreso: true,
  precision: true,
  riesgo_inmediato: true,
  observado_en: true,
  cluster_key: true,
  relevamiento: true,
} as const;

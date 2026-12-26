import { prisma } from './index.js';

/**
 * WP-3.3 (D-AR-4): deja las señales igual que lo que dicen los reportes y sus
 * sellos. Con un reporte, solo la suya; sin ninguno, todas (el control que
 * repara). Siempre vuelve a calcular desde cero, así que repetirla o recibir los
 * eventos desordenados da lo mismo. Cómo se calcula cada fila está en la vista
 * `senales_calculadas`.
 *
 * La pasada completa recorre todos los reportes: si algún día pesa, se acota
 * por fecha de cambio.
 */
export async function proyectarSenales(reporteId: string | null = null): Promise<{ escritas: number; borradas: number }> {
  const escritas: number = await prisma.$executeRaw`
    INSERT INTO senales AS s
    SELECT * FROM senales_calculadas WHERE ${reporteId}::text IS NULL OR reporte_id = ${reporteId}
    ON CONFLICT (reporte_id) DO UPDATE SET
      categoria = excluded.categoria, estado = excluded.estado, nodo_key = excluded.nodo_key,
      clave = excluded.clave, ancestros = excluded.ancestros, creado_en = excluded.creado_en,
      cambio_en = excluded.cambio_en, corroboraciones = excluded.corroboraciones
    WHERE s IS DISTINCT FROM excluded`;
  const borradas: number = await prisma.$executeRaw`
    DELETE FROM senales s
     WHERE (${reporteId}::text IS NULL OR s.reporte_id = ${reporteId})
       AND NOT EXISTS (SELECT 1 FROM reportes r
                        WHERE r.id = s.reporte_id AND r.is_synthetic = false AND r.estado <> 'descartado')`;
  return { escritas, borradas };
}

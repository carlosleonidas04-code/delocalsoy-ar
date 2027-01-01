// Un reporte que se sacó de la vista tampoco se lee en el libro de sellos: los
// motivos de sus cambios pueden repetir el dato que se sacó, y los sellos no se
// reescriben (ADR-032), así que se tapan al leer (EV-364, auditoría del #1218).
import { prisma } from '@delocalsoy/db';

const LO_TAPADO: ReadonlySet<string> = new Set(['reporte_id', 'justificacion']);

const deQueReporte = (payload: unknown): string | null => {
  const id = ((payload ?? {}) as Record<string, unknown>).reporte_id;
  return typeof id === 'string' ? id : null;
};

/** De los reportes que nombran estos sellos, cuáles ya no se muestran. */
export async function reportesSacados(payloads: readonly unknown[]): Promise<ReadonlySet<string>> {
  const ids = [...new Set(payloads.map(deQueReporte).filter((id) => id !== null))];
  if (ids.length === 0) return new Set();
  const filas = await prisma.reportes.findMany({ where: { id: { in: ids }, estado: 'descartado' }, select: { id: true } });
  return new Set(filas.map((f: { id: string }) => f.id));
}

/** El payload sin decir de qué reporte es ni por qué cambió, y los nombres de lo que se tapó. */
export function sinElReporte(payload: unknown, sacados: ReadonlySet<string>): { payload: unknown; tapados: string[] } {
  const id = deQueReporte(payload);
  if (id === null || !sacados.has(id)) return { payload, tapados: [] };
  const campos = Object.entries(payload as Record<string, unknown>);
  return {
    payload: Object.fromEntries(campos.filter(([clave]) => !LO_TAPADO.has(clave))),
    tapados: campos.map(([clave]) => clave).filter((clave) => LO_TAPADO.has(clave)),
  };
}

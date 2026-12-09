/**
 * DELocalSoy.AR — Tablero PPS (issue #792, mapa de las rutas P3): proyectos
 * de práctica supervisada del OBJE-CAMPUS (RFC-009 #579, épica #531), lado
 * estudiante sobre la red de convenios LIC-R9 (#456).
 *
 * GET /api/pps?estado=&convenio_id= — lectura pública honesta con orden
 * DECLARADO anti-ranking (cronológico por alta, jamás score — R5/ADR-036).
 * convenio_id null = 'sin_instrumento' honesto (null ≠ 0, R15). Los writes
 * (POST alta y PATCH transición, curaduría SOLO admin con matriz
 * TRANSICIONES_PPS) quedan sin pantalla por diseño (patrón POST /api/pedidos).
 */

export interface ProyectoPps {
  id: string;
  titulo: string;
  descripcion: string | null;
  estado: string;
  institucion: { nombre: string; rol: string };
  convenio_id: string | null;
  horas_declaradas: number | null;
  referencia_corpus: string | null;
  creado_en: string;
}

export interface PpsPagina {
  items: ProyectoPps[];
  total: number;
  orden: string;
}

export const ETIQUETAS_ESTADO: Record<string, string> = {
  propuesto: 'Propuesto',
  en_curso: 'En curso',
  finalizado: 'Finalizado',
  suspendido: 'Suspendido',
};

export function etiquetaEstado(estado: string): string {
  return ETIQUETAS_ESTADO[estado] ?? estado;
}

export function etiquetaConvenio(convenioId: string | null): string {
  // null ≠ 0 (R15): sin convenio declarado es 'sin instrumento', no cero.
  if (convenioId === null) return 'sin instrumento';
  return 'convenio ' + convenioId;
}

function comoTexto(v: unknown): string | null {
  return typeof v === 'string' && v.trim() !== '' ? v : null;
}

function comoInstitucion(v: unknown): { nombre: string; rol: string } {
  if (v === null || typeof v !== 'object') return { nombre: 'institución sin dato', rol: 'rol sin dato' };
  const i = v as { nombre?: unknown; rol?: unknown };
  return {
    nombre: comoTexto(i.nombre) ?? 'institución sin dato',
    rol: comoTexto(i.rol) ?? 'rol sin dato',
  };
}

function comoNumero(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

export function normalizarProyectosPps(payload: unknown): PpsPagina {
  if (payload === null || typeof payload !== 'object') return { items: [], total: 0, orden: '' };
  const base = payload as { success?: unknown; data?: unknown; total?: unknown; meta?: unknown };
  if (base.success === false) return { items: [], total: 0, orden: '' };
  if (!Array.isArray(base.data)) return { items: [], total: 0, orden: '' };
  const orden =
    base.meta !== null && typeof base.meta === 'object'
      ? comoTexto((base.meta as { orden?: unknown }).orden) ?? ''
      : '';
  const items = base.data
    .filter((p): p is Record<string, unknown> => p !== null && typeof p === 'object')
    .map((p) => {
      const id = comoTexto(p.id);
      if (id === null) return null;
      return {
        id,
        titulo: comoTexto(p.titulo) ?? 'proyecto sin título',
        descripcion: comoTexto(p.descripcion),
        estado: comoTexto(p.estado) ?? 'estado sin dato',
        institucion: comoInstitucion(p.institucion),
        convenio_id: comoTexto(p.convenio_id),
        horas_declaradas: comoNumero(p.horas_declaradas),
        referencia_corpus: comoTexto(p.referencia_corpus),
        creado_en: comoTexto(p.creado_en) ?? '',
      } satisfies ProyectoPps;
    })
    .filter((p): p is ProyectoPps => p !== null);
  const total = typeof base.total === 'number' && Number.isFinite(base.total) ? base.total : items.length;
  return { items, total, orden };
}

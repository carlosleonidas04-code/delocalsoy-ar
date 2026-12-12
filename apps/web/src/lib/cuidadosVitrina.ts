/**
 * DELocalSoy.AR — Fase 5 (#968, épica #964): «Más · Cuidados», lectura pública
 * de las ofertas de cuidado y del agregado de demandas. Capa pura (sin DOM).
 *
 * Contrato verificado contra apps/api/src/routes/cuidados.ts y
 * packages/contracts/src/social.ts (NO se tocan):
 *   GET /api/cuidados/ofertas?categoria=&nodo=  (público) → {data:[fila], count}
 *        orden cronológico por publicación declarado por el servidor (R5/ADR-036),
 *        tope 200. La fila trae el id interno de la organización y una referencia
 *        externa: esta capa NO los conserva.
 *   GET /api/cuidados/demandas/agregado?nodo=  (público) → {data:{k, suficiente,
 *        por_categoria:[{categoria,count}], por_nodo:[{nodo_key,count}]}}.
 *        Con k<5 el servidor responde suficiente:false y sin parciales.
 *
 * Privacidad (ADR-069, Ley 25.326): ninguna fila de persona, jamás. Las
 * demandas solo se usan como agregado con al menos 5 personas. Además de lo que
 * hace el servidor, esta capa aplica el piso de 5 a CADA desglose: si algún
 * grupo tiene menos de 5, el desglose entero se omite (supresión
 * complementaria: mostrar los demás permitiría restar y deducir el chico).
 * Con k<5 no se conserva ni el número.
 */

export const K_MINIMO = 5;
export const TOPE_OFERTAS_SERVIDOR = 200;

export const CATEGORIAS_CUIDADO = [
  'movilidad_desplazamientos',
  'tareas_del_hogar',
  'compras_y_gestiones',
  'compania_y_participacion',
  'comunicacion_apoyada',
  'apoyo_educativo',
  'apoyo_laboral',
  'cuidado_de_ninos',
  'tramites_digitales',
  'transporte_acompanado',
] as const;

export const NODOS_CUIDADO = ['capital', 'caucete', 'iglesia'] as const;

export type EstadoOfertaCuidado = 'activa' | 'saturada' | 'pausada' | 'sin_clasificar';
export type ModalidadCuidado = 'presencial' | 'domiciliaria' | 'remota' | 'sin_clasificar';

export interface OfertaCuidado {
  id: string;
  nodo_key: string | null;
  subnodo_key: string | null;
  categoria: string;
  modalidad: ModalidadCuidado;
  cupo: number | null;
  formacion_acreditada: boolean;
  formacion_fuente: string | null;
  tiene_registro_oficial: boolean;
  estado: EstadoOfertaCuidado;
  descripcion: string | null;
  publicada: string | null;
}

function texto(v: unknown): string | null {
  return typeof v === 'string' && v.trim() !== '' ? v.trim() : null;
}

/** Normaliza GET /ofertas; null si no es una lista legible. Descarta el id de la organización. */
export function normalizarOfertasCuidado(payload: unknown): OfertaCuidado[] | null {
  if (payload === null || typeof payload !== 'object') return null;
  const base = payload as { success?: unknown; data?: unknown };
  if (base.success === false || !Array.isArray(base.data)) return null;
  const salida: OfertaCuidado[] = [];
  for (const crudo of base.data) {
    if (crudo === null || typeof crudo !== 'object') continue;
    const o = crudo as Record<string, unknown>;
    const id = texto(o.id);
    const categoria = texto(o.categoria);
    if (id === null || categoria === null) continue; // sin identidad no se muestra (R15)
    const estado = o.estado === 'activa' || o.estado === 'saturada' || o.estado === 'pausada' ? o.estado : 'sin_clasificar';
    const modalidad = o.modalidad === 'presencial' || o.modalidad === 'domiciliaria' || o.modalidad === 'remota' ? o.modalidad : 'sin_clasificar';
    salida.push({
      id,
      nodo_key: texto(o.nodo_key),
      subnodo_key: texto(o.subnodo_key),
      categoria,
      modalidad,
      cupo: typeof o.cupo_declarado === 'number' && Number.isInteger(o.cupo_declarado) && o.cupo_declarado >= 1 ? o.cupo_declarado : null,
      formacion_acreditada: o.formacion_acreditada === true,
      formacion_fuente: texto(o.formacion_fuente),
      tiene_registro_oficial: texto(o.referencia_externa_id) !== null,
      estado,
      descripcion: texto(o.descripcion),
      publicada: texto(o.created_at),
    });
  }
  return salida;
}

/** Orden fijo y neutro: cronológico por publicación (la más antigua primero) y, a igualdad, por id. Sin puntaje. */
export function ordenarOfertasCuidado(ofertas: OfertaCuidado[]): OfertaCuidado[] {
  return [...ofertas].sort((a, b) => (a.publicada ?? '').localeCompare(b.publicada ?? '') || a.id.localeCompare(b.id));
}

export interface FiltrosCuidado {
  nodo: string; // '' = todos
  categoria: string; // '' = todas
}

export const FILTROS_CUIDADO_INICIALES: FiltrosCuidado = { nodo: '', categoria: '' };

function esCategoria(c: string): boolean {
  return (CATEGORIAS_CUIDADO as readonly string[]).includes(c);
}
function esNodo(n: string): boolean {
  return (NODOS_CUIDADO as readonly string[]).includes(n);
}

export function consultaOfertas(f: FiltrosCuidado): string {
  const partes: string[] = [];
  if (f.nodo !== '' && esNodo(f.nodo)) partes.push('nodo=' + encodeURIComponent(f.nodo));
  if (f.categoria !== '' && esCategoria(f.categoria)) partes.push('categoria=' + encodeURIComponent(f.categoria));
  return partes.length === 0 ? '' : '?' + partes.join('&');
}

/** Las demandas solo se consultan por nodo: filtrar también por categoría achica el grupo y casi siempre cae bajo 5. */
export function consultaDemandas(f: FiltrosCuidado): string {
  return f.nodo !== '' && esNodo(f.nodo) ? '?nodo=' + encodeURIComponent(f.nodo) : '';
}

export interface Desglose {
  clave: string;
  total: number;
}

export type AgregadoDemandas =
  | { suficiente: false }
  | { suficiente: true; total: number; porCategoria: Desglose[] | null; porNodo: Desglose[] | null };

function desglose(v: unknown, claveCampo: string): Desglose[] | null {
  if (!Array.isArray(v)) return null;
  const filas: Desglose[] = [];
  for (const f of v) {
    if (f === null || typeof f !== 'object') return null;
    const o = f as Record<string, unknown>;
    const clave = texto(o[claveCampo]);
    if (clave === null || typeof o.count !== 'number' || !Number.isInteger(o.count) || o.count < 0) return null;
    filas.push({ clave, total: o.count });
  }
  // Supresión complementaria: un solo grupo por debajo del piso anula el desglose entero.
  return filas.length > 0 && filas.every((x) => x.total >= K_MINIMO) ? filas : null;
}

/** Normaliza GET /demandas/agregado; null si no es legible. Con menos de 5 no conserva ni el número. */
export function normalizarAgregadoDemandas(payload: unknown): AgregadoDemandas | null {
  if (payload === null || typeof payload !== 'object') return null;
  const base = payload as { success?: unknown; data?: unknown };
  if (base.success === false || base.data === null || typeof base.data !== 'object') return null;
  const d = base.data as Record<string, unknown>;
  if (typeof d.suficiente !== 'boolean' || typeof d.k !== 'number') return null;
  if (!d.suficiente || d.k < K_MINIMO) return { suficiente: false };
  return {
    suficiente: true,
    total: d.k,
    porCategoria: desglose(d.por_categoria, 'categoria'),
    porNodo: desglose(d.por_nodo, 'nodo_key'),
  };
}

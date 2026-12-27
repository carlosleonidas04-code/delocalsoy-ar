import { describe, expect, it } from 'vitest';

// Tablero PPS (#792): lectura pública de proyectos de práctica RFC-009 contra
// la forma real de la API (apps/api/src/routes/pps.ts, main @ f3ca17e2).
// Orden declarado anti-ranking (cronológico por alta, jamás score — R5);
// convenio_id null = 'sin_instrumento' honesto (null ≠ 0, R15).

import { etiquetaConvenio, etiquetaEstado, normalizarProyectosPps } from './pps';

const FILA_REAL = {
  id: 'pps-001',
  titulo: 'Taller de huerta comunitaria',
  descripcion: 'Práctica en activo aprobado del nodo Iglesia',
  estado: 'propuesto',
  institucion: { nombre: 'Escuela técnica', rol: 'sede de práctica' },
  convenio_id: null,
  horas_declaradas: 160,
  referencia_corpus: 'perfil de egreso DLUI',
  creado_en: '2026-12-01T10:00:00.000Z',
};

describe('normalizarProyectosPps (Tablero PPS #792 — GET /api/pps)', () => {
  it('normaliza la lista real con institución, convenio y orden declarado', () => {
    const p = normalizarProyectosPps({
      success: true,
      data: [FILA_REAL],
      count: 1,
      total: 1,
      limit: 50,
      offset: 0,
      meta: { orden: 'creado_en desc — orden declarado por fecha de alta, jamás score (R5/ADR-036)' },
    });
    expect(p.items).toHaveLength(1);
    expect(p.total).toBe(1);
    expect(p.orden).toContain('jamás score');
    expect(p.items[0]?.estado).toBe('propuesto');
    expect(p.items[0]?.institucion.rol).toBe('sede de práctica');
    // null ≠ 0: sin convenio sigue null, jamás se convierte en cero o texto falso
    expect(p.items[0]?.convenio_id).toBeNull();
  });

  it('lista nacida vacía → página vacía honesta (0 real, R15)', () => {
    expect(normalizarProyectosPps({ success: true, data: [], count: 0, total: 0, limit: 50, offset: 0, meta: { orden: 'creado_en desc' } })).toEqual({
      items: [],
      total: 0,
      orden: 'creado_en desc',
    });
    expect(normalizarProyectosPps({ success: false, error: 'fallo al leer los proyectos de práctica' })).toEqual({
      items: [],
      total: 0,
      orden: '',
    });
    expect(normalizarProyectosPps(null)).toEqual({ items: [], total: 0, orden: '' });
    expect(normalizarProyectosPps({})).toEqual({ items: [], total: 0, orden: '' });
  });

  it('descarta filas sin id sin inventar datos', () => {
    expect(normalizarProyectosPps({ success: true, data: [{ titulo: 'sin id' }] }).items).toEqual([]);
  });

  it('campos incompletos → etiquetas de vacío honestas, jamás ceros', () => {
    const p = normalizarProyectosPps({
      success: true,
      data: [{ id: 'pps-002', titulo: 'Otro proyecto', estado: 'en_curso', horas_declaradas: null, convenio_id: null, institucion: {} }],
      total: 1,
    });
    const fila = p.items[0];
    expect(fila?.horas_declaradas).toBeNull();
    expect(fila?.convenio_id).toBeNull();
    expect(etiquetaConvenio(fila?.convenio_id ?? null)).toBe('sin instrumento');
    expect(fila?.institucion.nombre).toBe('institución sin dato');
    expect(fila?.institucion.rol).toBe('rol sin dato');
  });

  it('etiquetas de estado en claro (estados, jamás puntajes — R5)', () => {
    expect(etiquetaEstado('propuesto')).toBe('Propuesto');
    expect(etiquetaEstado('en_curso')).toBe('En curso');
    expect(etiquetaEstado('finalizado')).toBe('Finalizado');
    expect(etiquetaEstado('suspendido')).toBe('Suspendido');
    expect(etiquetaEstado('estado_desconocido')).toBe('estado_desconocido');
  });
});

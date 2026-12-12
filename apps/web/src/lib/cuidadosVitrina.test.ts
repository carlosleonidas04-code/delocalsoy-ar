// Fase 5 (#968) — «Más · Cuidados». Prueba pura (sin DOM): normalización
// defensiva, privacidad (ninguna fila de persona, agregado k≥5 por desglose,
// con menos de 5 ni el número), orden cronológico sin ranking, ausencia dicha
// (R15) y lenguaje de vecino (OP-R1, épica #724).

import { describe, expect, it } from 'vitest';
import {
  CATEGORIAS_CUIDADO,
  consultaDemandas,
  consultaOfertas,
  normalizarAgregadoDemandas,
  normalizarOfertasCuidado,
  ordenarOfertasCuidado,
} from './cuidadosVitrina';
import * as T from './cuidadosVitrinaTexto';

function fila(extra: Record<string, unknown> = {}) {
  return {
    id: 'o1', actor_social_id: 'actor-secreto-123', nodo_key: 'caucete', subnodo_key: 'centro',
    categoria: 'tareas_del_hogar', modalidad: 'domiciliaria', cupo_declarado: 4,
    formacion_acreditada: true, formacion_fuente: 'INAES', referencia_externa_id: 'ref-123456789',
    estado: 'activa', descripcion: 'Acompañamiento por la mañana', created_at: '2026-11-02T10:00:00.000Z',
    ...extra,
  };
}

describe('Cuidados — ofertas: normalización y privacidad', () => {
  it('lee la lista y NO conserva el id de la organización ni el id de la referencia', () => {
    const r = normalizarOfertasCuidado({ success: true, data: [fila()], count: 1 });
    expect(r).toHaveLength(1);
    expect(JSON.stringify(r)).not.toContain('actor-secreto-123');
    expect(JSON.stringify(r)).not.toContain('ref-123456789');
    expect(r?.[0].tiene_registro_oficial).toBe(true);
    expect(Object.keys(r?.[0] ?? {})).not.toContain('actor_social_id');
  });

  it('una respuesta que no es lista devuelve null (error, no vacío)', () => {
    expect(normalizarOfertasCuidado(null)).toBeNull();
    expect(normalizarOfertasCuidado({ success: false })).toBeNull();
    expect(normalizarOfertasCuidado({ success: true, data: {} })).toBeNull();
  });

  it('descarta filas sin identidad y no inventa datos que faltan', () => {
    const r = normalizarOfertasCuidado({ data: [fila({ id: '' }), fila({ id: 'a', categoria: null }), 3, null, fila({ id: 'b', cupo_declarado: null, descripcion: null, referencia_externa_id: null, formacion_acreditada: false, formacion_fuente: null })] });
    expect(r?.map((x) => x.id)).toEqual(['b']);
    expect(r?.[0]).toMatchObject({ cupo: null, descripcion: null, tiene_registro_oficial: false, formacion_acreditada: false });
  });

  it('un estado o modalidad desconocidos quedan «sin clasificar», no crudos', () => {
    const r = normalizarOfertasCuidado({ data: [fila({ estado: 'rarisimo', modalidad: 'xx' })] });
    expect(r?.[0].estado).toBe('sin_clasificar');
    expect(r?.[0].modalidad).toBe('sin_clasificar');
    expect(T.etiquetaEstadoOferta('sin_clasificar')).toBe('Disponibilidad sin clasificar');
  });

  it('un cupo inválido queda sin declarar, nunca en 0', () => {
    const r = normalizarOfertasCuidado({ data: [fila({ id: 'a', cupo_declarado: 0 }), fila({ id: 'b', cupo_declarado: -2 }), fila({ id: 'c', cupo_declarado: 2.5 })] });
    expect(r?.every((x) => x.cupo === null)).toBe(true);
  });
});

describe('Cuidados — orden cronológico sin ranking', () => {
  it('ordena por publicación (la más antigua primero), no por cupo ni disponibilidad, sin tocar la entrada', () => {
    const base = normalizarOfertasCuidado({ data: [
      fila({ id: 'c', created_at: '2026-12-01T00:00:00Z', cupo_declarado: 1, estado: 'activa' }),
      fila({ id: 'a', created_at: '2026-10-01T00:00:00Z', cupo_declarado: 500, estado: 'saturada' }),
      fila({ id: 'b', created_at: '2026-11-01T00:00:00Z', cupo_declarado: 50, estado: 'pausada' }),
    ] }) ?? [];
    expect(ordenarOfertasCuidado(base).map((x) => x.id)).toEqual(['a', 'b', 'c']);
    expect(base.map((x) => x.id)).toEqual(['c', 'a', 'b']);
  });
});

describe('Cuidados — demandas: solo agregado con al menos 5 personas (ADR-069)', () => {
  const ok = (k: number, cat: Array<[string, number]>, nodo: Array<[string, number]>) => ({
    success: true,
    data: { k, suficiente: true, por_categoria: cat.map(([categoria, count]) => ({ categoria, count })), por_nodo: nodo.map(([nodo_key, count]) => ({ nodo_key, count })) },
  });

  it('con menos de 5 no se conserva ni el número', () => {
    const r = normalizarAgregadoDemandas({ success: true, data: { k: 3, suficiente: false, por_categoria: [], por_nodo: [] } });
    expect(r).toEqual({ suficiente: false });
    expect(JSON.stringify(r)).not.toContain('3');
  });

  it('un servidor que dice «suficiente» con k<5 se trata como insuficiente (defensa propia)', () => {
    expect(normalizarAgregadoDemandas({ data: { k: 4, suficiente: true, por_categoria: [{ categoria: 'apoyo_laboral', count: 4 }], por_nodo: [] } })).toEqual({ suficiente: false });
  });

  it('con 5 o más muestra el total y los desgloses cuyos grupos llegan a 5', () => {
    const r = normalizarAgregadoDemandas(ok(12, [['apoyo_laboral', 7], ['tareas_del_hogar', 5]], [['capital', 12]]));
    expect(r).toEqual({ suficiente: true, total: 12, porCategoria: [{ clave: 'apoyo_laboral', total: 7 }, { clave: 'tareas_del_hogar', total: 5 }], porNodo: [{ clave: 'capital', total: 12 }] });
  });

  it('si un solo grupo tiene menos de 5, el desglose entero se omite (supresión complementaria)', () => {
    const r = normalizarAgregadoDemandas(ok(8, [['apoyo_laboral', 5], ['tareas_del_hogar', 3]], [['capital', 8]]));
    expect(r).toMatchObject({ suficiente: true, total: 8, porCategoria: null });
    expect(JSON.stringify(r)).not.toContain('tareas_del_hogar');
  });

  it('un desglose ilegible se omite y una respuesta inválida devuelve null', () => {
    expect(normalizarAgregadoDemandas(ok(9, [], []))).toMatchObject({ porCategoria: null, porNodo: null });
    expect(normalizarAgregadoDemandas({ data: { k: 9, suficiente: true, por_categoria: [{ categoria: 'x', count: 'a' }], por_nodo: 5 } })).toMatchObject({ porCategoria: null, porNodo: null });
    expect(normalizarAgregadoDemandas(null)).toBeNull();
    expect(normalizarAgregadoDemandas({ success: false })).toBeNull();
    expect(normalizarAgregadoDemandas({ data: { k: 'x' } })).toBeNull();
  });

  it('las demandas solo se consultan por nodo', () => {
    expect(consultaDemandas({ nodo: 'iglesia', categoria: 'apoyo_laboral' })).toBe('?nodo=iglesia');
    expect(consultaDemandas({ nodo: '', categoria: 'apoyo_laboral' })).toBe('');
    expect(consultaDemandas({ nodo: 'marte', categoria: '' })).toBe('');
  });
});

describe('Cuidados — filtros de ofertas', () => {
  it('arma la consulta solo con valores válidos', () => {
    expect(consultaOfertas({ nodo: '', categoria: '' })).toBe('');
    expect(consultaOfertas({ nodo: 'caucete', categoria: 'apoyo_educativo' })).toBe('?nodo=caucete&categoria=apoyo_educativo');
    expect(consultaOfertas({ nodo: 'marte', categoria: 'inventada' })).toBe('');
  });
});

describe('Cuidados — lenguaje de vecino (OP-R1, R15)', () => {
  const PROHIBIDAS = ['ADR', 'R15', 'R5', 'k≥', 'k-anón', 'HITUB', 'null', 'HTTP', 'API', 'hash', 'actor_social', 'sin_clasificar', 'saturada', 'INAES', 'CDPD'];

  it('ningún texto visible contiene jerga de ingeniería', () => {
    const fijos = (Object.values(T) as unknown[]).filter((v): v is string => typeof v === 'string');
    const dinamicos = [
      ...CATEGORIAS_CUIDADO.map(T.etiquetaCategoriaCuidado), T.etiquetaCategoriaCuidado('xx'),
      ...(['presencial', 'domiciliaria', 'remota', 'sin_clasificar'] as const).map(T.etiquetaModalidad),
      ...(['activa', 'saturada', 'pausada', 'sin_clasificar'] as const).map(T.etiquetaEstadoOferta),
      T.textoCupo(null), T.textoCupo(1), T.textoCupo(5), T.textoFormacion(false, null), T.textoFormacion(true, null),
      T.textoPublicada(null), T.textoPublicada('2026-11-02T10:00:00Z'), T.textoDondeCuidados({ nodo_key: null, subnodo_key: null }),
      T.textoCantidadOfertasCuidado(2), T.textoTotalDemandas(12), T.textoGrupoDemandas('Apoyo laboral', 7),
    ];
    for (const t of [...fijos, ...dinamicos]) for (const p of PROHIBIDAS) expect(t.includes(p), 'jerga "' + p + '" en: ' + t).toBe(false);
  });

  it('los diez tipos de apoyo tienen etiqueta llana y uno desconocido no se muestra crudo', () => {
    for (const c of CATEGORIAS_CUIDADO) expect(T.etiquetaCategoriaCuidado(c)).not.toContain('_');
    expect(T.etiquetaCategoriaCuidado('codigo_raro')).toBe('Tipo de apoyo sin clasificar');
  });

  it('lo que no hay se dice, sin ceros inventados', () => {
    expect(T.textoCupo(null)).toBe('Cupo sin declarar');
    expect(T.textoFormacion(false, null)).toBe('No declara formación acreditada');
    expect(T.textoPublicada('mal')).toBe('Fecha de publicación sin dato');
    expect(T.MENSAJE_OFERTAS_VACIAS).toContain('Todavía no hay');
    expect(T.MENSAJE_DEMANDAS_INSUFICIENTES).toContain('al menos 5 personas');
  });

  it('el estado lleva palabra y marca, y declara que lo informa la organización', () => {
    expect(T.etiquetaEstadoOferta('activa')).toBe('✓ Disponible');
    expect(T.etiquetaEstadoOferta('saturada')).toContain('✕');
    expect(T.etiquetaEstadoOferta('saturada')).toContain('Sin cupo');
    expect(T.NOTA_ESTADOS).toContain('la declara cada organización');
  });

  it('declara que es solo lectura, el orden sin ranking y la privacidad', () => {
    expect(T.INTRO_CUIDADOS).toContain('Es solo para mirar');
    expect(T.NOTA_ORDEN_CUIDADOS).toContain('sin ranking');
    expect(T.INTRO_DEMANDAS).toContain('nunca con datos de personas');
    expect(T.NOTA_DESGLOSE_OCULTO).toContain('menos de 5 personas');
  });
});

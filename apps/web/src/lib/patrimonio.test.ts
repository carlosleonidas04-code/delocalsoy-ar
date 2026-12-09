import { describe, expect, it } from 'vitest';

// Tablero 9 (#778): lógica del dominio «patrimonio» contra las formas reales
// de la API (apps/api/src/routes/patrimonio.ts y activos.ts, main @ 335e884).
// R15: nada se inventa — la ficha jamás lleva sensible (ADR-036), la bandeja
// declara estado global null SIEMPRE y el checklist false es «no lo observó»,
// jamás «está sano».

import {
  etiquetaNivelProteccion,
  etiquetaSensibleStatus,
  etiquetaTipoEvidencia,
  ETIQUETAS_CHECKLIST_OBSERVACION,
  ETIQUETAS_NIVEL_PROTECCION,
  ETIQUETAS_SENSIBLE_STATUS,
  ETIQUETAS_TIPO_EVIDENCIA,
  normalizarAltaObservacion,
  normalizarFichaPatrimonio,
  normalizarListaActivos,
  normalizarObservaciones,
  NODOS_PATRIMONIO,
} from './patrimonio';

describe('normalizarListaActivos (Tablero 9 #778 — GET /api/activos?estado=aprobado&nodo=)', () => {
  const LISTA = {
    success: true,
    data: [
      {
        id: 'act-001',
        titulo: 'Iglesia de Achango',
        tipo: 'patrimonio',
        estado: 'aprobado',
        nodo_key: 'iglesia',
        subnodo_key: 'achango',
        lat: -30.2,
        lng: -69.4,
        visibilidad: 'public',
      },
      {
        id: 'act-002',
        titulo: 'Capilla de Rodeo',
        tipo: 'local',
        estado: 'aprobado',
        nodo_key: 'iglesia',
        subnodo_key: null,
        lat: -30.18,
        lng: -69.42,
        visibilidad: 'generalized',
      },
    ],
    count: 2,
  };

  it('normaliza la lista pública sin perder filas', () => {
    const lista = normalizarListaActivos(LISTA);
    expect(lista).not.toBeNull();
    expect(lista).toHaveLength(2);
    expect(lista?.[0]?.id).toBe('act-001');
    expect(lista?.[1]?.subnodo_key).toBeNull();
  });

  it('404/500 o cuerpo sin data → null honesto', () => {
    expect(normalizarListaActivos({ success: false, error: 'fallo al obtener activos' })).toBeNull();
    expect(normalizarListaActivos(null)).toBeNull();
    expect(normalizarListaActivos({})).toBeNull();
  });
});

describe('normalizarFichaPatrimonio (Tablero 9 #778 — GET /api/patrimonio/:activoId)', () => {
  const FICHA = {
    success: true,
    data: {
      activo_id: 'act-001',
      titulo: 'Iglesia de Achango',
      tipo: 'patrimonio',
      estado: 'aprobado',
      nodo_key: 'iglesia',
      subnodo_key: 'achango',
      visibilidad: 'public',
      proteccion_nivel: 'provincial_ley',
      proteccion_norma: 'Ley provincial 6.834 — inventario de patrimonio',
      conservacion_estado: null,
      acceso_lat: -30.2,
      acceso_lng: -69.4,
      reglas_acceso: [
        { regla: 'Visitas en horario de culto', fuente: 'Parroquia de Rodeo, 2026' },
      ],
      sensible_status: 'sin_relevamiento',
      consentimientos: {
        vigentes: 1,
        revocados: 0,
        alcances: ['rol'],
        nota: 'el portador no se identifica (Ley 25.326, DL-12)',
      },
    },
  };

  it('normaliza la ficha con declaratoria, reglas y consentimientos', () => {
    const f = normalizarFichaPatrimonio(FICHA);
    expect(f).not.toBeNull();
    expect(f?.proteccion_nivel).toBe('provincial_ley');
    expect(f?.reglas_acceso).toHaveLength(1);
    expect(f?.reglas_acceso[0]?.fuente).toContain('Parroquia');
    expect(f?.consentimientos.vigentes).toBe(1);
    expect(f?.conservacion_estado).toBeNull();
  });

  it('la ficha normalizada JAMÁS contiene sensible ni sensible_nota (ADR-036)', () => {
    const conCustodia = {
      ...FICHA,
      data: { ...FICHA.data, sensible: { nota_interna: 'x' }, sensible_nota: 'nota de gestores' },
    };
    const f = normalizarFichaPatrimonio(conCustodia);
    const crudo = JSON.stringify(f);
    expect(crudo).not.toContain('sensible_nota');
    expect(crudo).not.toContain('nota_interna');
    expect(f?.sensible_status).toBe('sin_relevamiento');
  });

  it('404 «el activo no tiene ficha patrimonial» → null honesto (sin eco)', () => {
    expect(
      normalizarFichaPatrimonio({ success: false, error: 'el activo no tiene ficha patrimonial' })
    ).toBeNull();
    expect(normalizarFichaPatrimonio(null)).toBeNull();
  });
});

describe('normalizarObservaciones (Tablero 9 #778 — GET …/observaciones)', () => {
  const BANDEJA = {
    success: true,
    data: [
      {
        id: 'obs-001',
        activo_id: 'act-001',
        fecha_observacion: '2026-11-20',
        checklist: { grietas: true, cornisas: false, techos: true, maderos: false, muros: false },
        nota: 'grietas en el contrafrente norte',
        evidencia: {
          evidence_type: 'field_observation',
          descripcion: 'fotografía del observador en visita pública',
          reference_url: null,
        },
        created_by_hash: 'a1b2c3d4e5f6a7b8a1b2c3d4e5f6a7b8',
        created_at: '2026-11-20T15:00:00.000Z',
      },
    ],
    count: 1,
    estado_conservacion_global: null,
    estado_conservacion_nota: 'estado global no verificado: requiere informe técnico oficial (R15, VIG-009 R1)',
  };

  it('normaliza la bandeja con checklist mixto y hash del observador', () => {
    const b = normalizarObservaciones(BANDEJA);
    expect(b).not.toBeNull();
    expect(b?.count).toBe(1);
    expect(b?.observaciones[0]?.checklist.grietas).toBe(true);
    expect(b?.observaciones[0]?.checklist.cornisas).toBe(false);
    expect(b?.observaciones[0]?.created_by_hash).toHaveLength(32);
    expect(b?.observaciones[0]?.evidencia.evidence_type).toBe('field_observation');
  });

  it('estado_conservacion_global es null SIEMPRE (R15: sin informe técnico no hay estado verificado)', () => {
    const b = normalizarObservaciones(BANDEJA);
    expect(b?.estado_conservacion_global).toBeNull();
    expect(b?.estado_conservacion_nota).toContain('no verificado');
  });

  it('404/500 → null honesto', () => {
    expect(
      normalizarObservaciones({ success: false, error: 'fallo al obtener las observaciones' })
    ).toBeNull();
    expect(normalizarObservaciones(null)).toBeNull();
  });
});

describe('normalizarAltaObservacion (Tablero 9 #778 — POST …/observaciones)', () => {
  it('201 con fila nueva → duplicada false', () => {
    const a = normalizarAltaObservacion({
      success: true,
      data: { observacion_id: 'obs-002', activo_id: 'act-001', duplicada: false },
    });
    expect(a?.duplicada).toBe(false);
    expect(a?.observacion_id).toBe('obs-002');
  });

  it('200 idempotente por hash → duplicada true (jamás se inventa una fila nueva)', () => {
    const a = normalizarAltaObservacion({
      success: true,
      data: { observacion_id: 'obs-001', activo_id: 'act-001', duplicada: true },
    });
    expect(a?.duplicada).toBe(true);
  });

  it('400 PII / 404 → null honesto (el mensaje lo arma el panel, sin eco del valor)', () => {
    expect(
      normalizarAltaObservacion({ error: 'payload rechazado: contiene datos personales identificables' })
    ).toBeNull();
    expect(normalizarAltaObservacion(null)).toBeNull();
  });
});

describe('etiquetas en lenguaje de vecino (R15: el valor llega de la API)', () => {
  it('niveles de protección: 5 valores del enum sin inventar ninguno', () => {
    expect(Object.keys(ETIQUETAS_NIVEL_PROTECCION).sort()).toEqual([
      'municipal',
      'nacional_decreto',
      'nacional_ley',
      'provincial_ley',
      'sin_declaratoria',
    ]);
    expect(etiquetaNivelProteccion('sin_declaratoria')).toContain('no significa sin valor');
    expect(etiquetaNivelProteccion('otro_nivel')).toBe('otro_nivel');
  });

  it('sensible_status: los 2 estados honestos del contrato (ADR-036)', () => {
    expect(Object.keys(ETIQUETAS_SENSIBLE_STATUS).sort()).toEqual([
      'relevado_restringido',
      'sin_relevamiento',
    ]);
    expect(etiquetaSensibleStatus('relevado_restringido')).toContain('no se publica');
    expect(etiquetaSensibleStatus('desconocido')).toBe('desconocido');
  });

  it('checklist: exactamente las 5 dimensiones de VIG-009 R1', () => {
    expect(Object.keys(ETIQUETAS_CHECKLIST_OBSERVACION).sort()).toEqual([
      'cornisas',
      'grietas',
      'maderos',
      'muros',
      'techos',
    ]);
  });

  it('tipos de evidencia: los 7 del contrato sin inventar ninguno', () => {
    expect(Object.keys(ETIQUETAS_TIPO_EVIDENCIA).sort()).toEqual([
      'community_input',
      'field_observation',
      'institutional_document',
      'news_source',
      'platform_data',
      'statistical_source',
      'survey',
    ]);
    expect(etiquetaTipoEvidencia('community_input')).toContain('comunidad');
    expect(etiquetaTipoEvidencia('tipo_nuevo')).toBe('tipo_nuevo');
  });
});

describe('nodos de la pantalla (patrón D6: selector real del vocabulario)', () => {
  it('los 3 nodos del vocabulario del repo, sin Caucete fijo', () => {
    expect(NODOS_PATRIMONIO).toEqual(['capital', 'caucete', 'iglesia']);
    expect(NODOS_PATRIMONIO).toHaveLength(3);
  });
});

import { describe, expect, it } from 'vitest';
import {
  ACTORES_CUENCA,
  BALANCE_HIDRICO,
  CONFLICTOS_CUENCA,
  CRITERIOS_ZONIFICACION,
  ETIQUETAS_CATEGORIA_ZONIFICACION,
  FASES_METODO_CUENCAS,
  FICHAS_CARACTERIZACION_CUENCA,
  FUNCIONES_TERRITORIALES_CUENCA,
  JERARQUIA_CUENCA,
  MATRIZ_DECISION_APTITUD,
  OBJETIVOS_OT_CUENCA,
  PIE_FUENTE_MODULO,
  REGLAS_MCUEN,
  SERVICIOS_ECOSISTEMICOS,
  SIN_INGESTA_DE_SERVIDOR,
  SIN_CARTOGRAFIA_PROPIA,
  USOS_SUELO_APTITUD,
  ZONAS_APTITUD_HIDRICA,
  type EstadoEstructuraCuen,
} from './cuen';

// CUEN-R1 (épica #854) — la lib es fuente única de verdad, sin servidor.
// R15: los vacíos se declaran (null ≠ 0). Anti-ranking estructural.
// Decisión DH (Iteraciones 1-2): solo inspiración de diseño (patrón IICA):
// formulación propia, sin citas literales; las anclas argentinas quedan
// FUERA de la lib.

const PROPIOS_NOMBRES_PROHIBIDOS = [
  // Nombres e instituciones de la obra de referencia (otro país):
  'SUBDERE',
  'CEPAL',
  'PROT',
  'DGA',
  'MOP',
  'CONAF',
  'CIREN',
  'SNASPE',
  'IDEAM',
  'Dourojeanni',
  'Jouravlev',
  'Klingebiel',
  'Strahler',
  'Dublín',
  'Petrohué',
  'Maipo',
  'Maule',
  'Lluta',
  'Copiapó',
  'Limarí',
  'Concordia',
  'Chile',
  // Anclas argentinas (decisión DH: fuera de la lib):
  'San Juan',
  'Jáchal',
  'Ullum',
  'Tulum',
  'Guanacache',
  'Caucete',
  'Calingasta',
  'Iglesia',
  'Zonda',
  'Desaguadero',
];

function recolectarTextos(valor: unknown): string[] {
  if (typeof valor === 'string') return [valor];
  if (Array.isArray(valor)) return valor.flatMap(recolectarTextos);
  if (valor && typeof valor === 'object') {
    return Object.values(valor).flatMap(recolectarTextos);
  }
  return [];
}

const ESTRUCTURAS = [
  JERARQUIA_CUENCA,
  CRITERIOS_ZONIFICACION,
  ZONAS_APTITUD_HIDRICA,
  USOS_SUELO_APTITUD,
  MATRIZ_DECISION_APTITUD,
  BALANCE_HIDRICO,
  ACTORES_CUENCA,
  CONFLICTOS_CUENCA,
  FUNCIONES_TERRITORIALES_CUENCA,
  SERVICIOS_ECOSISTEMICOS,
  FICHAS_CARACTERIZACION_CUENCA,
  FASES_METODO_CUENCAS,
  OBJETIVOS_OT_CUENCA,
] as const;

const ESTADOS_VALIDOS: EstadoEstructuraCuen[] = [
  'referencia_teorica',
  'sin_ingesta',
  'unverified',
];

describe('CUEN-R1 módulo M-CUEN (épica #854)', () => {
  it('estructura íntegra: jerarquía 4, criterios 3, zonas 4, suelos 3, matriz 9, reglas 9', () => {
    expect(JERARQUIA_CUENCA.length).toBe(4);
    expect(CRITERIOS_ZONIFICACION.length).toBe(3);
    expect(ZONAS_APTITUD_HIDRICA.length).toBe(4);
    expect(USOS_SUELO_APTITUD.length).toBe(3);
    expect(MATRIZ_DECISION_APTITUD.length).toBe(9);
    expect(REGLAS_MCUEN.length).toBe(9);
    expect(FASES_METODO_CUENCAS.length).toBe(3);
    expect(OBJETIVOS_OT_CUENCA.length).toBe(4);
  });

  it('gate de fuente: sin nombres propios de la obra, sin anclas de la plataforma y sin años de contexto en la lib', () => {
    const todo = recolectarTextos(ESTRUCTURAS)
      .concat([PIE_FUENTE_MODULO, SIN_INGESTA_DE_SERVIDOR, SIN_CARTOGRAFIA_PROPIA])
      .join('\n');
    for (const prohibido of PROPIOS_NOMBRES_PROHIBIDOS) {
      expect(todo).not.toContain(prohibido);
    }
    expect(todo).not.toMatch(/\b(19|20)\d{2}\b/);
  });

  it('REGLA_DECLARACION: toda estructura lleva estado válido', () => {
    for (const estructura of ESTRUCTURAS) {
      for (const entrada of estructura) {
        expect(ESTADOS_VALIDOS).toContain(
          (entrada as { estado: EstadoEstructuraCuen }).estado,
        );
      }
    }
  });

  it('anti-ranking: ninguna clave de puntaje, score, ranking ni prioridad calculada', () => {
    const clavesProhibidas = [
      'puntaje',
      'score',
      'ranking',
      'reputacion',
      'prioridad_ponderada',
      'valoracion',
    ];
    const claves = recolectarTextos(ESTRUCTURAS).map((t) => t.toLowerCase());
    for (const prohibida of clavesProhibidas) {
      expect(claves.some((c) => c.includes(prohibida))).toBe(false);
    }
  });

  it('jerarquía de cuencas: 4 niveles, cada uno nace sin delimitación federada', () => {
    for (const nivel of JERARQUIA_CUENCA) {
      expect(nivel.delimitacion).toBe('sin_fuente_ingestada');
    }
  });

  it('matriz de decisión: 9 celdas sobre 3 suelos × 3 zonas y solo 3 categorías con frontera de palabra', () => {
    const suelos = new Set(MATRIZ_DECISION_APTITUD.map((c) => c.suelo));
    const zonas = new Set(MATRIZ_DECISION_APTITUD.map((c) => c.zona));
    expect(suelos.size).toBe(3);
    expect(zonas.size).toBe(3);
    const categorias = new Set(MATRIZ_DECISION_APTITUD.map((c) => c.categoria));
    expect([...categorias].sort()).toEqual(
      ['desarrollo_con_manejo', 'desarrollo_productivo', 'proteccion'].sort(),
    );
    expect(Object.keys(ETIQUETAS_CATEGORIA_ZONIFICACION).length).toBe(3);
  });

  it('balance hídrico: disponibilidad legal y física separadas, nacidas null, sin diferencia calculada', () => {
    for (const balance of BALANCE_HIDRICO) {
      expect(balance.disponibilidad_fisica).toBeNull();
      expect(balance.disponibilidad_legal).toBeNull();
      expect(balance.diferencia_declarada).toBeNull();
      expect(balance.estado).toBe('sin_ingesta');
    }
  });

  it('actores de cuenca: rol tipado, sectores válidos y sin campos de identificación de personas', () => {
    for (const actor of ACTORES_CUENCA) {
      expect(['usuario', 'gestor']).toContain(actor.rol);
      for (const sector of actor.sectores) {
        expect(['publico', 'academico', 'privado', 'sociedad_civil']).toContain(sector);
      }
      const claves = Object.keys(actor);
      expect(claves).not.toContain('nombre_real');
      expect(claves).not.toContain('documento');
      expect(claves).not.toContain('email');
    }
  });

  it('conflictos de cuenca: 2 tipos tipados con estado de evidencia honesto y sin culpabilización', () => {
    for (const conflicto of CONFLICTOS_CUENCA) {
      expect(['entre_usos', 'uso_vs_ecosistema']).toContain(conflicto.tipo);
      expect(['documentado_con_fuente', 'declarado_por_actor', 'sin_fuente_ingestada']).toContain(
        conflicto.evidencia,
      );
    }
  });

  it('ficha de caracterización: todos los campos nacen null (null ≠ 0) y ninguna entrada lleva valor 0', () => {
    for (const campo de FICHAS_CARACTERIZACION_CUENCA) {
      expect(campo.valor).toBeNull();
      expect(campo.estado).toBe('sin_ingesta');
    }
  });

  it('objetivos zonificados: jamás habilitan (habilita: false en los 4)', () => {
    for (const objetivo of OBJETIVOS_OT_CUENCA) {
      expect(objetivo.habilita).toBe(false);
    }
  });
});

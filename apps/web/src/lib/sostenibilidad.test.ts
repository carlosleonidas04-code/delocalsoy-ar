import { describe, expect, it } from 'vitest';
import {
  AGUA_NODO,
  AMBIENTES_NODO,
  BALANCE_NODO,
  COMPLEJIDAD_NODO,
  ENERGIA_NODO,
  ETIQUETAS_CONECTIVIDAD_VERDE,
  FLUJOS_METABOLISMO,
  INTERFAZ_OASIS,
  MATRIZ_VERDE,
  MATERIALES_NODO,
  MODOS_MOVILIDAD,
  PATRIMONIO_NODO,
  PIE_FUENTE_MODULO,
  REGLAS_MSOST,
  RIESGOS_CLIMATICOS,
  SIN_CARTOGRAFIA_PROPIA,
  SIN_INGESTA_DE_SERVIDOR,
  type EstadoEstructuraSost,
} from './sostenibilidad';

// SOST-R1 (épica #890) — la lib es fuente única de verdad, sin servidor.
// R15: los vacíos se declaran (null ≠ 0). Anti-ranking estructural.
// Decisión DH (iteraciones 1-2): solo inspiración de diseño (patrón IICA):
// formulación propia, sin citas literales; las anclas argentinas quedan
// FUERA de la lib.

const PROPIOS_NOMBRES_PROHIBIDOS = [
  // Nombres e instituciones de la obra de referencia (otro país):
  'Rueda',
  'MAGRAMA',
  'Agencia de Ecología Urbana',
  'Barcelona',
  'ecourbano',
  'Libro Verde',
  'libro verde',
  'PGOU',
  'CTE',
  'Directiva Marco',
  'Smart City',
  'Masdar',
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
  'Punta Negra',
  'Cauquenes',
];

const PATRON_ANO = /\b(19|20)\d{2}\b/;

function recolectarTextos(valor: unknown): string[] {
  if (typeof valor === 'string') return [valor];
  if (Array.isArray(valor)) return valor.flatMap(recolectarTextos);
  if (valor && typeof valor === 'object') {
    return Object.values(valor).flatMap(recolectarTextos);
  }
  return [];
}

const ESTRUCTURAS = [
  FLUJOS_METABOLISMO,
  BALANCE_NODO,
  COMPLEJIDAD_NODO,
  MATRIZ_VERDE,
  ETIQUETAS_CONECTIVIDAD_VERDE,
  MODOS_MOVILIDAD,
  PATRIMONIO_NODO,
  AGUA_NODO,
  ENERGIA_NODO,
  MATERIALES_NODO,
  AMBIENTES_NODO,
  RIESGOS_CLIMATICOS,
  INTERFAZ_OASIS,
] as const;

const ESTADOS_VALIDOS: EstadoEstructuraSost[] = [
  'referencia_teorica',
  'sin_ingesta',
  'unverified',
];

describe('SOST-R1 módulo M-SOST (épica #890)', () => {
  it('estructura íntegra: 12 estructuras con los conteos del diseño ratificado', () => {
    expect(FLUJOS_METABOLISMO.length).toBe(6);
    expect(BALANCE_NODO.length).toBe(3);
    expect(COMPLEJIDAD_NODO.length).toBe(4);
    expect(MATRIZ_VERDE.length).toBe(4);
    expect(ETIQUETAS_CONECTIVIDAD_VERDE.length).toBe(4);
    expect(MODOS_MOVILIDAD.length).toBe(5);
    expect(PATRIMONIO_NODO.length).toBe(3);
    expect(AGUA_NODO.length).toBe(4);
    expect(ENERGIA_NODO.length).toBe(4);
    expect(MATERIALES_NODO.length).toBe(5);
    expect(AMBIENTES_NODO.length).toBe(4);
    expect(RIESGOS_CLIMATICOS.length).toBe(4);
    expect(INTERFAZ_OASIS.length).toBe(4);
  });

  it('reglas del módulo: exactamente 9, con identificador y texto', () => {
    expect(REGLAS_MSOST.length).toBe(9);
    for (const r of REGLAS_MSOST) {
      expect(r.id.length).toBeGreaterThan(3);
      expect(r.texto.length).toBeGreaterThan(20);
    }
    expect(REGLAS_MSOST.some((r) => r.id === 'REGLA_USO_FUENTE')).toBe(true);
    expect(REGLAS_MSOST.some((r) => r.id === 'LIMITE_DE_ROL')).toBe(true);
  });

  it('gate de fuente: la lib no contiene nombres de la obra ni anclas argentinas', () => {
    const textos = ESTRUCTURAS.flatMap((e) => recolectarTextos(e)).concat(
      REGLAS_MSOST.flatMap((r) => recolectarTextos(r)),
      [PIE_FUENTE_MODULO, SIN_INGESTA_DE_SERVIDOR, SIN_CARTOGRAFIA_PROPIA],
    );
    for (const nombre of PROPIOS_NOMBRES_PROHIBIDOS) {
      for (const t of textos) {
        expect(t.includes(nombre), 'aparece un nombre prohibido: ' + nombre).toBe(false);
      }
    }
  });

  it('gate de años: la lib no contiene años de contexto', () => {
    const textos = ESTRUCTURAS.flatMap((e) => recolectarTextos(e)).concat(
      REGLAS_MSOST.flatMap((r) => recolectarTextos(r)),
      [PIE_FUENTE_MODULO, SIN_INGESTA_DE_SERVIDOR, SIN_CARTOGRAFIA_PROPIA],
    );
    for (const t of textos) {
      expect(PATRON_ANO.test(t), 'año prohibido en: ' + t.slice(0, 60)).toBe(false);
    }
  });

  it('R15: toda estructura declara estado honesto válido y sin_faltantes', () => {
    for (const estructura of ESTRUCTURAS) {
      for (const e of estructura as ReadonlyArray<EstadoEstructuraSost extends never ? never : { estado: EstadoEstructuraSost }>) {
        expect(ESTADOS_VALIDOS).toContain(e.estado);
        expect(e.clave.length).toBeGreaterThan(2);
        expect(e.nombre.length).toBeGreaterThan(2);
        expect(e.descripcion.length).toBeGreaterThan(20);
      }
    }
  });

  it('las lecturas nacidas sin ingesta lo declaran en su estado (null ≠ 0)', () => {
    const nacidasSinIngesta = [
      BALANCE_NODO,
      COMPLEJIDAD_NODO,
      MODOS_MOVILIDAD,
      PATRIMONIO_NODO,
      AGUA_NODO,
      ENERGIA_NODO,
      AMBIENTES_NODO,
    ];
    for (const estructura of nacidasSinIngesta) {
      for (const e of estructura) {
        expect(e.estado).toBe('sin_ingesta');
      }
    }
  });

  it('riesgos climáticos: cada uno lleva sus DOS CARAS (mitigar y adaptar)', () => {
    for (const riesgo of RIESGOS_CLIMATICOS) {
      expect(riesgo.mitigacion.length).toBeGreaterThan(20);
      expect(riesgo.adaptacion.length).toBeGreaterThan(20);
    }
  });

  it('anti-ranking: la lib no contiene puntajes, rankings ni índices compuestos', () => {
    const textos = ESTRUCTURAS.flatMap((e) => recolectarTextos(e)).concat(
      REGLAS_MSOST.flatMap((r) => recolectarTextos(r)),
    );
    for (const prohibido of ['puntaje', 'ranking', 'índice compuesto', 'top ', 'mejor nodo']) {
      for (const t of textos) {
        expect(t.toLowerCase().includes(prohibido), 'término prohibido: ' + prohibido).toBe(false);
      }
    }
  });

  it('matriz verde y interfaz del oasis: hipótesis sin cartografía propia', () => {
    expect(SIN_CARTOGRAFIA_PROPIA.length).toBeGreaterThan(40);
    for (const corredor of MATRIZ_VERDE) {
      expect(corredor.estado).toBe('referencia_teorica');
    }
    for (const borde of INTERFAZ_OASIS) {
      expect(borde.estado).toBe('referencia_teorica');
    }
  });
});

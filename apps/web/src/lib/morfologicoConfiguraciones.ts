// LIC-05 LABORATORIO DE FUTUROS — MORF-R3: configuraciones semilla (#735).
// Pasos M5-M6 del método (Zwicky/GBN, Godet/Ritchey): seis configuraciones
// coherentes del espacio podado, cada una con TRAZABILIDAD DIMENSIONAL
// COMPLETA (un estado de cada una de las 12 dimensiones del campo). Esta lib
// es la FUENTE ÚNICA de verdad de las configuraciones: el panel es
// presentación pura y jamás trae datos de servidor.
//
// Semántica (ratificada con el diseño v0.2):
//   C0 línea base 2026 — el territorio tal como el campo lo acredita hoy.
//   C1 «Organismo regulado» · C2 «Enclave y oasis en tensión» ·
//   C3 «Este en el vacío» · C4 «Cascada» (futuro-rompedor, cascada 1944) ·
//   C5 «Escuela y transición» (nueva v0.2: los nutrientes maduran antes que
//   los corredores).
//
// REGLAS heredadas de MORF-R1/R2: anti-ranking (las configuraciones jamás se
// ordenan por deseabilidad — el orden C0..C5 es de diseño); R15 (los vacíos
// se declaran); solo estados configurables participan de escenarios; toda
// configuración con etiqueta epistémica (C0 evidenciada como línea base
// acreditada; C1..C5 hipótesis coherentes con la matriz de consistencia).

import { DIMENSIONES, dimensionPorClave, type Episteme } from './morfologico';

export const REGLA_CONFIGURACIONES =
  'Una configuración es un futuro posible completo: elige un estado de cada dimensión del campo. Las seis semillas se presentan en el orden del diseño ratificado, sin puntaje ni deseabilidad: ninguna es mejor que otra, cada una responde a una trayectoria distinta del organismo provincial.';

export const REGLA_CASCADA =
  'C4 es el futuro-rompedor del diseño: una cascada como la de 1944 (aluvión de referencia del módulo de riesgo) reordena todo el campo en horas. Se documenta como rompedor, no como escenario deseable ni improbable por cálculo.';

export interface Configuracion {
  /** Id de diseño: C0..C5. */
  id: string;
  nombre: string;
  descripcion: string;
  episteme: Episteme;
  /** Un estado de cada dimensión, por clave de dimensión (D1..D12). */
  estados: Readonly<Record<string, string>>;
}

export const CONFIGURACIONES: readonly Configuracion[] = [
  {
    id: 'C0',
    nombre: 'Línea base 2026',
    descripcion:
      'El territorio tal como el campo lo acredita hoy: exceso hídrico sobre infraestructura de sequía, vigilancia prestada de los megaproyectos, dispersión con desiertos de servicios en el este, corredores parciales, gobernanza oficial cerrada, práctica piloto en los nodos activos y matriz hidro-urbana prevalente. Es la línea contra la que los otros futuros se leen.',
    episteme: 'evidenciado',
    estados: {
      D1: 'agua-exceso',
      D2: 'clima-oscilacion',
      D3: 'riesgo-vigilancia-prestada',
      D4: 'demo-dispersion-este',
      D5: 'eco-dual',
      D6: 'con-parciales',
      D7: 'gob-cerrada',
      D8: 'part-piloto',
      D9: 'sal-asistencial',
      D10: 'pat-estatico',
      D11: 'edu-piloto',
      D12: 'ener-hidro-urbana',
    },
  },
  {
    id: 'C1',
    nombre: 'Organismo regulado',
    descripcion:
      'La hipótesis de gestión integral: agua regulada con ciclo favorable, red propia de vigilancia en alta montaña, corredores abiertos con Agua Negra operativo, gobernanza federada de datos, práctica internalizada, salud de determinantes en agenda, ecosistema formativo maduro y transición energética diversificada. Es el futuro donde todas las capacidades del diseño maduran juntas.',
    episteme: 'hipotesis',
    estados: {
      D1: 'agua-regulada',
      D2: 'clima-oscilacion',
      D3: 'riesgo-vigilancia-propia',
      D4: 'demo-corredores',
      D5: 'eco-agro-diversificada',
      D6: 'con-abiertos',
      D7: 'gob-federada',
      D8: 'part-internalizada',
      D9: 'sal-determinantes',
      D10: 'pat-motor',
      D11: 'edu-ecosistema-formado',
      D12: 'ener-transicion',
    },
  },
  {
    id: 'C2',
    nombre: 'Enclave y oasis en tensión',
    descripcion:
      'La deriva minera condiciona presupuesto y política: escasez en conflicto inter-uso, vigilancia que sigue prestada, concentración metropolitana, gobernanza cerrada, demanda energética extractiva y patrimonio erosionado por expansión sin institucionalidad. El oasis central vive del enclave; el resto del territorio queda subordinado.',
    episteme: 'hipotesis',
    estados: {
      D1: 'agua-escasez-conflicto',
      D2: 'clima-aridizacion',
      D3: 'riesgo-vigilancia-prestada',
      D4: 'demo-metropolitana',
      D5: 'eco-minera',
      D6: 'con-parciales',
      D7: 'gob-cerrada',
      D8: 'part-piloto',
      D9: 'sal-asistencial',
      D10: 'pat-erosionado',
      D11: 'edu-brecha',
      D12: 'ener-extractiva',
    },
  },
  {
    id: 'C3',
    nombre: 'Este en el vacío',
    descripcion:
      'El corredor bioceánico no llega y la dispersión del este se profundiza: cartera vial sin ejecución, desiertos de servicios, brecha formativa que migra al oasis, participación latente y gobernanza comunitaria de reserva. El agro diversificado resiste, pero sin la infraestructura que lo conecte.',
    episteme: 'hipotesis',
    estados: {
      D1: 'agua-escasez-gestionada',
      D2: 'clima-oscilacion',
      D3: 'riesgo-reactiva',
      D4: 'demo-dispersion-este',
      D5: 'eco-agro-diversificada',
      D6: 'con-parados',
      D7: 'gob-comunitaria',
      D8: 'part-latente',
      D9: 'sal-asistencial',
      D10: 'pat-estatico',
      D11: 'edu-brecha',
      D12: 'ener-hidro-urbana',
    },
  },
  {
    id: 'C4',
    nombre: 'Cascada',
    descripcion:
      'Futuro-rompedor (cascada de referencia 1944): extremos convectivos intensificados, exceso que golpea infraestructura pensada para la sequía, respuesta reactiva sin red, crisis sanitaria climática en asentamientos, corredores cortados y patrimonio dañado. No es un escenario deseable ni improbable por cálculo: es el rompedor que reordena el campo en horas.',
    episteme: 'hipotesis',
    estados: {
      D1: 'agua-exceso',
      D2: 'clima-extremos',
      D3: 'riesgo-reactiva',
      D4: 'demo-metropolitana',
      D5: 'eco-dual',
      D6: 'con-parados',
      D7: 'gob-comunitaria',
      D8: 'part-latente',
      D9: 'sal-crisis',
      D10: 'pat-erosionado',
      D11: 'edu-brecha',
      D12: 'ener-hidro-urbana',
    },
  },
  {
    id: 'C5',
    nombre: 'Escuela y transición',
    descripcion:
      'Nueva en v0.2: los nutrientes maduran antes que los corredores. El ecosistema formativo opera con práctica acreditada internalizada, la transición energética diversifica con plan (Ullum, biogás, hidro), la gobernanza se federó y la salud pasó a determinantes — mientras la cartera vial sigue parada y el agua se administra con escasez gestionada. Un futuro donde la escuela y la energía van delante de la ruta.',
    episteme: 'hipotesis',
    estados: {
      D1: 'agua-escasez-gestionada',
      D2: 'clima-oscilacion',
      D3: 'riesgo-vigilancia-propia',
      D4: 'demo-dispersion-este',
      D5: 'eco-agro-diversificada',
      D6: 'con-parados',
      D7: 'gob-federada',
      D8: 'part-internalizada',
      D9: 'sal-determinantes',
      D10: 'pat-motor',
      D11: 'edu-ecosistema-formado',
      D12: 'ener-transicion',
    },
  },
];

export interface EstadoAnclado {
  dimensionKey: string;
  dimensionNombre: string;
  estadoKey: string;
  estadoEtiqueta: string;
}

/** Trazabilidad dimensional completa: los 12 estados de una configuración
 * resueltos contra el campo (orden de diseño, anti-ranking). */
export function estadosAnclados(c: Configuracion): EstadoAnclado[] {
  return DIMENSIONES.map((d) => {
    const estadoKey = c.estados[d.key];
    const estado = d.estados.find((e) => e.key === estadoKey);
    return {
      dimensionKey: d.key,
      dimensionNombre: d.nombre,
      estadoKey: estadoKey ?? '',
      estadoEtiqueta: estado?.etiqueta ?? 'ESTADO INEXISTENTE',
    };
  });
}

export function configuracionPorId(id: string): Configuracion | null {
  return CONFIGURACIONES.find((c) => c.id === id) ?? null;
}

/** Verificación estructural: cobertura completa de las 12 dimensiones. */
export function dimensionesFaltantes(c: Configuracion): string[] {
  return DIMENSIONES.filter((d) => !c.estados[d.key]).map((d) => d.key);
}

/** Estados del campo citados por alguna configuración (deduplicado). */
export function estadosUsados(): Set<string> {
  const s = new Set<string>();
  for (const c of CONFIGURACIONES) for (const k of Object.values(c.estados)) s.add(k);
  return s;
}

export { dimensionPorClave };

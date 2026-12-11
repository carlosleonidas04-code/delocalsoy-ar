// Slice 1 del rediseño del territorio — «Inicio del nodo» en lenguaje de
// vecino. Prueba pura (sin DOM): los textos visibles no llevan jerga de
// ingeniería (criterio OP-R1, épica #724), cada fallo ofrece salida (R5) y
// la ausencia se dice sin inventar ni mostrar un cero (R15).

import { describe, expect, it } from 'vitest';
import {
  MENSAJES_SUPERFICIE_NODO,
  NOMBRE_NODO_CARGANDO,
  TEXTO_VER_TODO_EL_NODO,
  ofreceReintento,
  textoPieDatosNodo,
  textoTemasSinFuente,
  type EstadoSuperficieNodo,
} from './inicioNodoTexto';

/** Las 7 cadenas de OP-R1 más las que este panel mostraba antes del rediseño. */
const PROHIBIDAS = [
  'HITUB',
  'PostGIS',
  'SHA-256',
  'Ed25519',
  'CORE-0',
  'Track A',
  'Sincronizar núcleo',
  'HTTP',
  'null',
  '≠',
  'ingestad',
  'temario',
  'regla:',
];

const ESTADOS: EstadoSuperficieNodo[] = ['cargando', 'ok', 'vacias', 'noencontrado', 'sinconexion'];

function textosVisibles(): string[] {
  return [
    ...ESTADOS.map((e) => MENSAJES_SUPERFICIE_NODO[e]),
    NOMBRE_NODO_CARGANDO,
    TEXTO_VER_TODO_EL_NODO,
    textoPieDatosNodo(null),
    textoPieDatosNodo('2026-12-01'),
    textoTemasSinFuente(1) ?? '',
    textoTemasSinFuente(3) ?? '',
  ];
}

describe('Inicio del nodo — lenguaje de vecino (OP-R1)', () => {
  it('ningún texto visible contiene jerga de ingeniería', () => {
    for (const texto of textosVisibles()) {
      for (const prohibida of PROHIBIDAS) {
        expect(texto.includes(prohibida), 'jerga "' + prohibida + '" en: ' + texto).toBe(false);
      }
    }
  });

  it('todo estado que no es «ok» declara su situación con un mensaje', () => {
    for (const e of ESTADOS) {
      if (e === 'ok') expect(MENSAJES_SUPERFICIE_NODO[e]).toBe('');
      else expect(MENSAJES_SUPERFICIE_NODO[e].length).toBeGreaterThan(10);
    }
  });
});

describe('Inicio del nodo — salida ante el fallo (R5)', () => {
  it('solo la falta de conexión ofrece reintentar', () => {
    expect(ofreceReintento('sinconexion')).toBe(true);
    expect(ofreceReintento('vacias')).toBe(false);
    expect(ofreceReintento('noencontrado')).toBe(false);
    expect(ofreceReintento('cargando')).toBe(false);
    expect(ofreceReintento('ok')).toBe(false);
  });

  it('el nodo inexistente manda a elegir de nuevo desde el Mapa', () => {
    expect(MENSAJES_SUPERFICIE_NODO.noencontrado).toContain('Mapa');
  });
});

describe('Inicio del nodo — honestidad de la ausencia (R15)', () => {
  it('sin temas faltantes no se muestra ningún aviso', () => {
    expect(textoTemasSinFuente(0)).toBeNull();
    expect(textoTemasSinFuente(-2)).toBeNull();
    expect(textoTemasSinFuente(Number.NaN)).toBeNull();
  });

  it('declara cuántos temas faltan, en singular y en plural', () => {
    expect(textoTemasSinFuente(1)).toContain('1 tema que todavía no tiene fuente');
    expect(textoTemasSinFuente(4)).toContain('4 temas que todavía no tienen fuente');
    expect(textoTemasSinFuente(4)).toContain('no se estima');
  });

  it('el pie declara la fecha de corte, o dice que no hay', () => {
    expect(textoPieDatosNodo('2026-12-01')).toContain('2026-12-01');
    expect(textoPieDatosNodo(null)).toContain('sin fecha de corte declarada');
    expect(textoPieDatosNodo('  ')).toContain('sin fecha de corte declarada');
  });

  it('la lista vacía se dice «todavía no hay», no «cero»', () => {
    expect(MENSAJES_SUPERFICIE_NODO.vacias).toContain('Todavía no hay datos');
  });
});

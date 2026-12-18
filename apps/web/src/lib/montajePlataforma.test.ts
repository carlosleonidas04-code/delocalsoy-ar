import { describe, expect, it } from 'vitest';
import { MATRIZ_SELLOS_V0_2 } from './artefactoA4';
import {
  ANCLAS_REALES,
  CAPAS_MONTAJE,
  ETIQUETA_ESTADO,
  MONTAJE_PLATAFORMA,
  SUBNODOS_CAPITAL_RATIFICADOS,
  SUBNODOS_IGLESIA_DISTRITOS_RATIFICADOS,
  agruparPorCapa,
  miles,
} from './montajePlataforma';
import { NODOS_NAV_ITEMS, SUBNODOS_NAV_CATALOG } from './nodosSubnodosCatalog';

const VOCABULARIO_RATIFICADO = new Set<string>([
  ...SUBNODOS_CAPITAL_RATIFICADOS,
  ...SUBNODOS_IGLESIA_DISTRITOS_RATIFICADOS,
  'sj_iglesia_p_pismanta',
]);

const porId = (id: string) => MONTAJE_PLATAFORMA.find((b) => b.id === id);

describe('MONTAR-2 (#445): catálogo del montaje de la plataforma', () => {
  it('declara 40 bloques con ids únicos y campos completos', () => {
    expect(MONTAJE_PLATAFORMA).toHaveLength(40);
    const ids = MONTAJE_PLATAFORMA.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const b of MONTAJE_PLATAFORMA) {
      expect(b.id.length).toBeGreaterThan(0);
      expect(b.titulo.length).toBeGreaterThan(0);
      expect(b.detalle.length).toBeGreaterThan(0);
      expect(b.fuente.length).toBeGreaterThan(0);
    }
  });

  it('solo usa estados y capas del dominio honesto', () => {
    const estados = new Set(['verified', 'community_validated', 'pending', 'synthetic_demo']);
    const capas = new Set(CAPAS_MONTAJE.map((c) => c.capa));
    for (const b of MONTAJE_PLATAFORMA) {
      expect(estados.has(b.estado)).toBe(true);
      expect(capas.has(b.capa)).toBe(true);
    }
  });

  it('toda ancla apunta a una sección REAL de App.tsx', () => {
    const anclas = [...ANCLAS_REALES];
    for (const b of MONTAJE_PLATAFORMA) {
      if (b.ancla) expect(anclas).toContain(b.ancla);
    }
  });

  it('los 2 stages son synthetic_demo con ancla propia (R15)', () => {
    const stages = MONTAJE_PLATAFORMA.filter((b) => b.capa === 'stages');
    expect(stages).toHaveLength(2);
    const ids = stages.map((b) => b.id).sort();
    expect(ids).toEqual(['stage-capital-215', 'stage-valle-de-iglesia']);
    for (const b of stages) {
      expect(b.estado).toBe('synthetic_demo');
      expect(b.ancla).toBeTruthy();
    }
  });

  it('apila los 3 nodos federados con su montaje ratificado', () => {
    for (const prefijo of ['capital-', 'caucete-', 'iglesia-']) {
      const bloques = MONTAJE_PLATAFORMA.filter(
        (b) => b.capa === 'nodos' && b.id.startsWith(prefijo),
      );
      expect(bloques.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('apila sesión, Mi cuenta y los artefactos A1–A4 (ancla artefactos)', () => {
    const ids = new Set(MONTAJE_PLATAFORMA.map((b) => b.id));
    for (const id of [
      'artefacto-sesion',
      'artefacto-micuenta',
      'artefacto-a1',
      'artefacto-a2',
      'artefacto-a3',
      'artefacto-a4',
    ]) {
      expect(ids.has(id)).toBe(true);
    }
    for (const b of MONTAJE_PLATAFORMA.filter((x) => x.capa === 'artefactos')) {
      expect(b.ancla).toBe('artefactos');
    }
  });

  it('el full-stack acreditado en EV-102 es verified y ancla su SHA; la re-acreditación sobre el main vigente nace pending (R15: no se hereda de un SHA a otro)', () => {
    const acreditado = porId('acreditacion-fullstack');
    expect(acreditado?.estado).toBe('verified');
    expect(acreditado?.fuente).toContain('EV-102');
    expect(acreditado?.fuente).toContain('da9a4f84');

    const vigente = porId('acreditacion-fullstack-vigente');
    expect(vigente?.estado).toBe('pending');
    expect(vigente?.detalle).toContain('da9a4f84');
    expect(vigente?.fuente).toContain('#445');
  });

  it('las altas de barrios GSN sin fila EV están pending, no verified (R15)', () => {
    const catalogo = porId('nodos-catalogo-vigente');
    expect(catalogo?.estado).toBe('pending');
    expect(catalogo?.detalle).toContain('sin fila en docs/EVIDENCIA.md');
    // Lo que SÍ tiene EV (EV-219..EV-222) va en su propio bloque verified.
    const expansion = porId('nodos-expansion-19');
    expect(expansion?.estado).toBe('verified');
    for (const ev of ['EV-219', 'EV-220', 'EV-221', 'EV-222']) {
      expect(expansion?.fuente).toContain(ev);
    }
  });

  it('todo bloque verified declara un ancla de acreditación en su fuente (R15)', () => {
    const ancla = /EV-\d{2,3}|#\d+|ADR-\d+|\bmain\b|ci\.yml|R4\/R15|\bR9\b/;
    for (const b of MONTAJE_PLATAFORMA.filter((x) => x.estado === 'verified')) {
      expect(b.fuente, b.id).toMatch(ancla);
    }
  });

  it('los conteos que cambian con cada tanda se LEEN del código, no se copian', () => {
    const conPunto = SUBNODOS_NAV_CATALOG.filter((s) => s.lat != null && s.lng != null).length;
    const sinPunto = SUBNODOS_NAV_CATALOG.length - conPunto;

    expect(porId('nodos-expansion-19')?.titulo).toContain(`${NODOS_NAV_ITEMS.length} nodos`);
    const vigente = porId('nodos-catalogo-vigente');
    expect(vigente?.titulo).toContain(`${NODOS_NAV_ITEMS.length} nodos`);
    expect(vigente?.titulo).toContain(`${miles(SUBNODOS_NAV_CATALOG.length)} subnodos`);
    expect(vigente?.detalle).toContain(`${miles(conPunto)} subnodos con punto público`);
    expect(vigente?.detalle).toContain(`${miles(sinPunto)} sin coordenada`);

    expect(porId('acreditacion-sellos')?.titulo).toContain(`${MATRIZ_SELLOS_V0_2.length} filas`);
    expect(porId('artefacto-a4')?.detalle).toContain(`${MATRIZ_SELLOS_V0_2.length} filas`);
    expect(porId('acreditacion-fullstack-vigente')?.detalle).toContain(
      `${MATRIZ_SELLOS_V0_2.length} sellos`,
    );
  });

  it('miles() separa con punto (es-AR) sin depender del ICU del entorno', () => {
    expect(miles(0)).toBe('0');
    expect(miles(131)).toBe('131');
    expect(miles(1000)).toBe('1.000');
    expect(miles(1396)).toBe('1.396');
    expect(miles(1234567)).toBe('1.234.567');
  });

  it('solo cita claves o familias sj_* del vocabulario ratificado', () => {
    expect([...SUBNODOS_CAPITAL_RATIFICADOS]).toEqual([
      'sj_capital_centro',
      'sj_capital_desamparados',
    ]);
    expect(SUBNODOS_IGLESIA_DISTRITOS_RATIFICADOS).toHaveLength(6);
    for (const k of SUBNODOS_IGLESIA_DISTRITOS_RATIFICADOS) {
      expect(k.startsWith('sj_iglesia_')).toBe(true);
    }
    // token sj_* → cita de FAMILIA (sj_iglesia_*) o clave CONCRETA (sj_iglesia_rodeo).
    const tokens = new Map<string, boolean>();
    for (const b of MONTAJE_PLATAFORMA) {
      const texto = b.titulo + ' ' + b.detalle + ' ' + b.fuente;
      for (const m of texto.matchAll(/sj_[a-z0-9_]+[a-z0-9]/g)) {
        tokens.set(m[0], texto.slice((m.index ?? 0) + m[0].length).startsWith('_*'));
      }
    }
    expect(tokens.size).toBeGreaterThan(0);
    for (const [token, familia] of tokens) {
      if (familia) {
        // R15: la familia citada (p. ej. sj_iglesia_*) debe corresponder a claves ratificadas reales.
        expect([...VOCABULARIO_RATIFICADO].some((k) => k.startsWith(token + '_'))).toBe(true);
      } else {
        expect(VOCABULARIO_RATIFICADO.has(token)).toBe(true);
      }
    }
  });

  it('agruparPorCapa reparte los 40 bloques en 5 capas no vacías', () => {
    const grupos = agruparPorCapa(MONTAJE_PLATAFORMA);
    expect(grupos).toHaveLength(5);
    expect(grupos.map((g) => g.capa)).toEqual(CAPAS_MONTAJE.map((c) => c.capa));
    for (const g of grupos) {
      expect(g.bloques.length).toBeGreaterThan(0);
    }
    expect(grupos.reduce((n, g) => n + g.bloques.length, 0)).toBe(MONTAJE_PLATAFORMA.length);
  });

  it('etiqueta cada estado epistémico sin huecos', () => {
    expect(Object.keys(ETIQUETA_ESTADO)).toHaveLength(4);
    for (const estado of ['verified', 'community_validated', 'pending', 'synthetic_demo']) {
      expect(ETIQUETA_ESTADO[estado as keyof typeof ETIQUETA_ESTADO].length).toBeGreaterThan(0);
    }
  });
});

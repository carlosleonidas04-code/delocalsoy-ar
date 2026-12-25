import { describe, expect, it } from 'vitest';
import { resolverRuta } from '../rutas';
import * as M from './masIndice';

const JERGA = /\b(a[1-4]|api|http|jwt|token|endpoint|artefactos?|dashboard|widget|toggle|backend)\b|A1–A4/i;

describe('índice de Más', () => {
  it('cada entrada tiene destino único y textos', () => {
    const ids = M.ENTRADAS_MAS.map((e) => ('hash' in e ? e.hash : e.destinoId));
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of M.ENTRADAS_MAS) {
      if ('hash' in e) expect(resolverRuta(e.hash)?.ruta.destino, e.hash).toBeTruthy();
      else expect(e.destinoId).toMatch(/^[a-z0-9-]+$/);
      expect(e.titulo.length).toBeGreaterThan(2);
      expect(e.descripcion.length).toBeGreaterThan(5);
    }
  });
  it('las que abren otra pantalla van al final; las ocho que siguen en Más quedan donde estaban', () => {
    const aparte = M.ENTRADAS_MAS.map((e) => 'hash' in e);
    expect(aparte).toEqual([...aparte].sort((a, b) => Number(a) - Number(b)));
    expect(M.ENTRADAS_MAS.slice(0, 8).map((e) => e.titulo)).toEqual([
      'Recorrido por los nodos', 'Información de Caucete', 'Comercios', 'Ofertas', 'Mi comercio',
      'Cuidados', 'Herramientas por rol', 'Relevamiento',
    ]);
    expect(M.ENTRADAS_MAS.find((e) => e.titulo === 'Mi cuenta')).toMatchObject({ hash: '#/mi' });
  });
  it('Gestión no está en la lista que ven todos (WP-2.12)', () => {
    expect(M.ENTRADAS_MAS).not.toContain(M.ENTRADA_GESTION);
    expect(JSON.stringify(M.ENTRADAS_MAS)).not.toContain('gestion"');
    expect(M.ENTRADA_GESTION).toMatchObject({ hash: '#/gestion', titulo: 'Gestión' });
  });
  it('los títulos no se repiten (sin ranking ni duplicados)', () => {
    const t = M.ENTRADAS_MAS.map((e) => e.titulo);
    expect(new Set(t).size).toBe(t.length);
  });
  it('lenguaje de vecino: sin siglas ni jerga', () => {
    for (const e of M.ENTRADAS_MAS) {
      expect(e.titulo).not.toMatch(JERGA);
      expect(e.descripcion).not.toMatch(JERGA);
    }
    for (const t of [
      M.TITULO_INDICE_MAS, M.NOTA_INDICE_MAS, M.MENSAJE_SECCION_NO_DISPONIBLE,
      M.TITULO_HERRAMIENTAS_POR_ROL, M.ETIQUETA_HERRAMIENTAS_POR_ROL,
    ]) {
      expect(t).not.toMatch(JERGA);
    }
  });
});

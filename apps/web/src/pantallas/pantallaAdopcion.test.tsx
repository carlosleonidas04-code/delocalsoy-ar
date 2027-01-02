/** 9.4: el panel de adopción, las cinco medidas y quién lo puede ver. */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import PantallaAdopcion from './PantallaAdopcion';
import type { Cuenta, PanelDeAdopcion } from '../lib/adopcion';

const mundo = vi.hoisted(() => ({ puedeModerar: true, datos: null as PanelDeAdopcion | null }));
vi.mock('../hooks/useQuienEntra', () => ({
  useQuienEntra: () => ({
    revision: 'lista',
    causa: 'servidor',
    revisar: () => {},
    refrescar: async () => {},
    sinSesion: false,
    faltaSegundoPaso: false,
    puedeModerar: mundo.puedeModerar,
  }),
}));
vi.mock('../components/artefactos/SesionProvider', () => ({ useSesion: () => ({ estado: {}, refrescar: async () => {} }) }));
vi.mock('../hooks/useLectura', () => ({ useLectura: () => ({ estado: 'listo', datos: mundo.datos, falla: null, reintentar: () => {} }) }));

const dibujar = (el: ReturnType<typeof createElement>) => renderToStaticMarkup(el);
/** El texto sin marcas: lo que la persona lee. */
const textoDe = (html: string) => html.replace(/<[^>]+>/g, '');
const medida = (hoy: Cuenta | null, total: Cuenta | null, serie: { semana: number; valor: Cuenta }[] = []) => ({ hoy, total, serie });
const panel = (algo: Partial<PanelDeAdopcion> = {}): PanelDeAdopcion => ({
  inicio: '2027-01-01',
  semanas: 2,
  medidas: {
    cuentas: medida(4, 12, [{ semana: 1, valor: 5 }, { semana: 2, valor: 12 }]),
    reportes: medida(3, 20, [{ semana: 1, valor: 17 }, { semana: 2, valor: 3 }]),
    corroboradores: medida('menos_de_5', 6, [{ semana: 1, valor: 6 }, { semana: 2, valor: 'menos_de_5' }]),
    avanzaron: medida(2, 9, [{ semana: 1, valor: 7 }, { semana: 2, valor: 2 }]),
    resueltos: medida(0, 5, [{ semana: 1, valor: 4 }, { semana: 2, valor: 1 }]),
  },
  ...algo,
});

describe('el panel de adopción', () => {
  it('muestra las cinco medidas con su hoy, su total y su serie', () => {
    mundo.datos = panel();
    const t = dibujar(createElement(PantallaAdopcion));
    for (const nombre of ['Personas con cuenta', 'Reportes hechos', 'Vecinos que corroboraron', 'Reportes que avanzaron', 'Reportes resueltos']) {
      expect(t).toContain(nombre);
    }
    const texto = textoDe(t);
    expect(texto).toContain('Desde el 1 de enero de 2027, 2 semanas contando esta');
    expect(texto).toContain('Nuevas hoy: 4 · En total: 12Semana 1: 5Semana 2, sin terminar: 12');
    expect(texto).toContain('Hoy: menos de 5 · En total: 6Semana 1: 6Semana 2, sin terminar: menos de 5');
    expect(texto).toContain('Hoy: 3 · En total: 20Semana 1: 17Semana 2, sin terminar: 3');
  });

  it('sin datos lo dice y no inventa ceros', () => {
    mundo.datos = panel({ inicio: null, semanas: 0, medidas: { cuentas: medida(null, null), reportes: medida(null, null), corroboradores: medida(null, null), avanzaron: medida(null, null), resueltos: medida(null, null) } });
    expect(dibujar(createElement(PantallaAdopcion))).toContain('Todavía no hay datos: el panel arranca el primer día con un reporte real');
  });

  it('lo que no puede moderar no lo ve', () => {
    mundo.puedeModerar = false;
    expect(dibujar(createElement(PantallaAdopcion))).toContain('Esta parte es solo para quienes moderan');
    mundo.puedeModerar = true;
  });
});

// WP-0.13 (plan de lanzamiento #1107): el paso «Dónde» de Reportar sin clave
// de Google (ficha §8.3 del destrabe de pantallas, ratificada el 20-dic-2026).
// Node pura (sin DOM, sin red). El mapa mismo se probó en un navegador que
// imita un teléfono: los casos están en el PR.

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { textosDelPunto, type SituacionPunto } from './puntoReporte';

const situacion = (parcial: Partial<SituacionPunto> = {}): SituacionPunto => ({
  hayPunto: false,
  enSanJuan: false,
  origen: null,
  sinUbicacion: false,
  sinMapa: false,
  ...parcial,
});

const CONSEJO =
  'Elegí un punto público de referencia: una esquina, una plaza o el frente del lugar. La plataforma nunca guarda tu domicilio.';

describe('textos del paso «Dónde», los de la ficha', () => {
  it('sin punto: solo el consejo', () => {
    expect(textosDelPunto(situacion())).toEqual({ falla: null, estado: null, consejo: CONSEJO });
  });

  it('punto del mapa o escrito a mano: «Ya elegiste un punto.»', () => {
    for (const origen of ['mapa', 'mano'] as const) {
      expect(textosDelPunto(situacion({ hayPunto: true, enSanJuan: true, origen }))).toEqual({
        falla: null,
        estado: 'Ya elegiste un punto.',
        consejo: CONSEJO,
      });
    }
  });

  it('punto de la ubicación: avisa por el domicilio y no repite el consejo', () => {
    const t = textosDelPunto(situacion({ hayPunto: true, enSanJuan: true, origen: 'ubicacion' }));
    expect(t.estado).toBe(
      'Ya elegiste un punto con tu ubicación. Si estás en tu casa, movelo a un punto público cerca: una esquina, una plaza o el frente del lugar. La plataforma nunca guarda tu domicilio.'
    );
    expect(t.consejo).toBeNull();
  });

  it('cada falla nombra solo los caminos que siguen andando', () => {
    expect(textosDelPunto(situacion({ sinUbicacion: true })).falla).toBe(
      'No pudimos leer tu ubicación. Podés tocar el mapa o escribir el punto a mano.'
    );
    expect(textosDelPunto(situacion({ sinMapa: true })).falla).toBe(
      'No pudimos mostrar el mapa. Podés usar tu ubicación o escribir el punto a mano.'
    );
    expect(textosDelPunto(situacion({ sinMapa: true, sinUbicacion: true })).falla).toBe(
      'No pudimos mostrar el mapa ni leer tu ubicación. Podés escribir el punto a mano.'
    );
  });

  it('un punto fuera de San Juan no se da por elegido, venga de donde venga', () => {
    for (const origen of ['ubicacion', 'mapa', 'mano'] as const) {
      const t = textosDelPunto(situacion({ hayPunto: true, origen }));
      expect(t.estado).toBe('Ese punto queda fuera de San Juan. Elegí uno dentro de la provincia.');
      expect(t.consejo).toBe(CONSEJO);
    }
  });
});

describe('guardias del paso «Dónde»', () => {
  const fuente = readFileSync(new URL('ReportarDestino.tsx', import.meta.url), 'utf8');

  it('no depende de Google ni nombra la configuración', () => {
    expect(fuente).not.toMatch(/google/i);
    expect(fuente).not.toContain('VITE_');
  });

  it('el mapa se carga aparte: no viaja en la primera pantalla', () => {
    expect(fuente).toContain("import('./MapaPunto')");
    expect(fuente).toContain("import type { PropsMapaPunto } from './MapaPunto'");
    expect(fuente).not.toMatch(/import \{[^}]*\} from '\.\/MapaPunto'/);
  });
});

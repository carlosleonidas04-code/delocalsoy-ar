import { describe, expect, it } from 'vitest';
import {
  AUTODIAGNOSTICO_PROCOMUN,
  REGLA_AUTODIAGNOSTICO,
  type EstadoItemProcomun,
} from './plataformasProcomun';

// PLAT-R4 (épica #817) — el autodiagnóstico procomún con evidencia real.
// Jamás auto-puntaje: cada ítem con evidencia (EV/ADR) o vacío declarado.

describe('PLAT-R4 autodiagnóstico procomún (épica #817)', () => {
  it('declara 7 ítems con su compromiso', () => {
    expect(AUTODIAGNOSTICO_PROCOMUN.length).toBe(7);
    for (const i of AUTODIAGNOSTICO_PROCOMUN) {
      expect(i.compromiso.length).toBeGreaterThan(20);
    }
  });

  it('cada ítem lleva evidencia no vacía o vacío declarado (R15)', () => {
    const validos: EstadoItemProcomun[] = ['evidenciado', 'vacio_declarado'];
    for (const i of AUTODIAGNOSTICO_PROCOMUN) {
      expect(validos).toContain(i.estado);
      expect(i.evidencia.length).toBeGreaterThan(20);
    }
  });

  it('los ítems evidenciados citan evidencia real: RFC-029/EV-152, registro de evidencia, Ley 25.326, ADR-069', () => {
    const porClave = new Map(AUTODIAGNOSTICO_PROCOMUN.map((i) => [i.clave, i]));
    expect(porClave.get('datos_abiertos')?.evidencia).toContain('EV-152');
    expect(porClave.get('proteccion_datos')?.evidencia).toContain('25.326');
    expect(porClave.get('proteccion_datos')?.evidencia).toContain('k≥5');
    expect(porClave.get('gobernanza_participativa')?.evidencia).toContain('EV-114');
  });

  it('el financiamiento queda como vacío declarado, no como promesa', () => {
    const fin = AUTODIAGNOSTICO_PROCOMUN.find((i) => i.clave === 'financiamiento');
    expect(fin?.estado).toBe('vacio_declarado');
    expect(fin?.evidencia).toContain('no es un cero');
  });

  it('ningún ítem se auto-califica con puntaje (anti-ranking de la propia plataforma)', () => {
    for (const i of AUTODIAGNOSTICO_PROCOMUN) {
      expect(JSON.stringify(i).toLowerCase()).not.toContain('puntaje');
      expect(JSON.stringify(i).toLowerCase()).not.toContain('score');
    }
    expect(REGLA_AUTODIAGNOSTICO).toContain('jamás auto-puntaje');
  });
});

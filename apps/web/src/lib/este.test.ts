import { describe, expect, it } from 'vitest';
import {
  CENSO,
  CENSO_SERVICIOS,
  CONECTIVIDAD,
  LIMITE_DE_ROL,
  NODOS_ESTE,
  SALUD,
  SIN_INGESTA_DE_SERVIDOR,
} from './este';

// Épica EXTENSIÓN GEOGRÁFICA #685 — M-ESTE v0.1 (#693): la lib es fuente
// única de verdad, sin servidor. R15: el vacío de servicios ES el dato.

describe('M-ESTE v0.1 (épica #685, #693)', () => {
  it('NODOS_ESTE: 2 nodos con RE-SCOPING declarado, sin ranking', () => {
    expect(NODOS_ESTE.length).toBe(2);
    for (const n of NODOS_ESTE) {
      expect(n.datos_ingestados).toBeNull();
      expect(Object.keys(n).some((k) => k === 'orden' || k === 'puntaje')).toBe(false);
    }
  });

  it('CENSO: la corrección epistémica desmiente «despoblación» con números declarados', () => {
    expect(CENSO.correccion_epistemica).toContain('desmentida');
    expect(CENSO.correccion_epistemica).toContain('DISPERSIÓN');
    expect(CENSO.valle_fertil.variacion_anual).toContain('+1,4%');
    expect(CENSO.caucete.rol).toContain('más de 200 km');
  });

  it('CENSO: fuente INDEC con enlaces Telencuestas verificadas (ingesta)', () => {
    expect(CENSO.fuente.organismo).toContain('INDEC');
    expect(CENSO.fuente.enlace).toMatch(/^https:\/\/telencuestas\.com\/censos-de-poblacion\/argentina\/2022\/san-juan\/valle-fertil$/);
    expect(CENSO.fuente.estado).toBe('verificada');
    expect(CENSO.fuente_caucete.enlace).toMatch(/^https:\/\/telencuestas\.com\/censos-de-poblacion\/argentina\/2022\/san-juan\/caucete$/);
    expect(CENSO.fuente_caucete.estado).toBe('verificada');
  });

  it('CENSO_SERVICIOS: las 4 dimensiones nacen en vacío declarado (null ≠ 0)', () => {
    expect(CENSO_SERVICIOS.map((d) => d.dimension).sort()).toEqual(
      ['conectividad', 'educacion', 'salud', 'seguridad']
    );
    for (const d of CENSO_SERVICIOS) {
      expect(d.localidades_con_dato).toBeNull();
      expect(d.vacio).toBe('sin_fuente_ingestada');
    }
  });

  it('SALUD y CONECTIVIDAD: estado a_verificar declarado, sin fuentes', () => {
    expect(SALUD.estado).toBe('a_verificar');
    expect(SALUD.caso_cruzado).toBe('M-CLIMA-SALUD');
    expect(SALUD.fuente).toBeNull();
    expect(CONECTIVIDAD.estado).toBe('a_verificar');
  });

  it('LIMITE_DE_ROL: mide y comunica brechas, no reemplaza planificación', () => {
    expect(LIMITE_DE_ROL).toContain('no reemplaza la planificación');
    expect(SIN_INGESTA_DE_SERVIDOR).toContain('no lee ni escribe al servidor');
  });
});

// OBJE-RFC-017 (#585, épica OBJE-CAMPUS #531): tests del mapa de anclajes
// del Ciclo IV — orden fijo anti-ranking (R5/ADR-036), estados honestos
// (null ≠ 0, R15) y el vacío ECO-5 declarado sin promesas.

import { describe, expect, it } from 'vitest';
import {
  CAUTELA_ECO_5,
  coberturaDesdeAmenazas,
  ETIQUETA_ESTADO_EJE,
  EJES_CICLO_IV,
  resumenCicloIV,
  type EstadoEje,
} from './cicloIV';

const ESTADOS: readonly EstadoEje[] = ['existe', 'parcial', 'sin_implementar', 'sin_fuente_ingestada'];

describe('Ciclo IV — mapa de anclajes (estructura)', () => {
  it('declara exactamente los 4 ejes en orden fijo, cada uno con anclas y vacíos', () => {
    expect(EJES_CICLO_IV.map((e) => e.key)).toEqual(['resiliencia', 'ia', 'plataformas', 'tfc']);
    for (const eje of EJES_CICLO_IV) {
      expect(eje.anclas.length).toBeGreaterThan(0);
      expect(eje.vacios.length).toBeGreaterThan(0);
      expect(ESTADOS).toContain(eje.estado);
    }
  });

  it('cada estado del enum tiene etiqueta humana y ninguna promete resolver acá', () => {
    for (const estado of ESTADOS) {
      expect(ETIQUETA_ESTADO_EJE[estado].length).toBeGreaterThan(5);
      expect(ETIQUETA_ESTADO_EJE[estado]).not.toMatch(/pronto|próximamente|garantiz/i);
    }
  });

  it('el vacío docente se declara como dependencia del corpus (ECO-5), sin temario inventado', () => {
    expect(CAUTELA_ECO_5).toContain('ECO-5');
    const tfc = EJES_CICLO_IV.find((e) => e.key === 'tfc');
    expect(tfc?.vacios.some((v) => v.includes('ECO-5'))).toBe(true);
  });

  it('resumenCicloIV cuenta anclas y vacíos sin ranking entre ejes', () => {
    const r = resumenCicloIV();
    expect(r.ejes).toHaveLength(4);
    expect(r.ejesConAnclas).toBe(4);
    expect(r.vaciosDeclarados).toBe(EJES_CICLO_IV.reduce((n, e) => n + e.vacios.length, 0));
  });

  it('anti-ranking estructural: ninguna cadena de los ejes ordena ni puntúa', () => {
    const todo = JSON.stringify([EJES_CICLO_IV, ETIQUETA_ESTADO_EJE, CAUTELA_ECO_5]);
    expect(todo).not.toMatch(/ranking|puntaje|score|"mejor"|"peor"/i);
  });
});

describe('Ciclo IV — cobertura de resiliencia (null ≠ 0, R15)', () => {
  it('compone la cobertura real desde el cuerpo de la API', () => {
    const c = coberturaDesdeAmenazas({
      success: true,
      data: { amenaza: 'sísmica', cobertura: '1 de 3', nodos_total: 3, nodos_publicados: 1, fecha_corte: '2018', regla: 'x' },
    });
    expect(c).toEqual({ texto: '1 de 3', nodosTotal: 3, nodosPublicados: 1, fechaCorte: '2018' });
  });

  it('cuerpo malformado o cobertura con formato inesperado → null en todo (jamás un cero fabricado)', () => {
    expect(coberturaDesdeAmenazas(null).texto).toBeNull();
    expect(coberturaDesdeAmenazas(undefined).texto).toBeNull();
    expect(coberturaDesdeAmenazas({}).texto).toBeNull();
    expect(coberturaDesdeAmenazas({ data: { cobertura: 'todo bien' } }).texto).toBeNull();
    expect(coberturaDesdeAmenazas({ data: { cobertura: '3 de 3', fecha_corte: null } }).fechaCorte).toBeNull();
  });
});
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { agregadoK, cobertura, K_ANON_MINIMO } from './cobertura.js';

describe('cobertura (WP-1.1 §2.5)', () => {
  it('arma «N de M» con el escalón', () => {
    expect(cobertura(3, 19, 'departamentos')).toEqual({
      n: 3,
      m: 19,
      escalon: 'departamentos',
      texto: '3 de 19 departamentos',
    });
    expect(cobertura(1, 8, 'barrios de Rawson').texto).toBe('1 de 8 barrios de Rawson');
  });

  it('agregadoK es el gate de siempre (ADR-069): <5 → insuficiente_datos', () => {
    expect(agregadoK(4)).toMatchObject({ estado: 'insuficiente_datos', valor: null });
    expect(agregadoK(5)).toMatchObject({ estado: 'publicada', valor: 5 });
    expect(K_ANON_MINIMO).toBe(5);
  });
});

describe('regla 1 del WP-1.1, actualizada por el WP-1.2 y el WP-1.3 (lotes 1, 2 y 5): solo las rutas migradas importan nucleo/', () => {
  // Regla original del WP-1.1: NINGUNA ruta importaba nucleo/ — el módulo se
  // acreditaba solo con sus pruebas mientras la migración no llegaba. El
  // WP-1.2 (piloto del núcleo, PR #1073) migró activos, comercios y alertas:
  // esas tres rutas son el piloto del WP-1.2 y deben importar nucleo/. El
  // WP-1.3 lote 1 · Territorio (PR #1090) migró convenios, curricular,
  // fuentes, patrimonio y salud, y el lote 2 · Territorio y Red (PR #1091)
  // migró actoresSociales, comunicacion, mediadores, referentes y
  // referenciasExternas: esas diez se suman a MIGRADAS. El lote 5 ·
  // Economía y Decisión (PR #1103) migra comision, oportunidades,
  // participacion, pedidos y productos: esas cinco se suman acá. Los lotes
  // 3 (PR #1099) y 4 (PR #1100) suman sus propias cinco rutas cada uno en
  // sus ramas: la unión declarada es 13 + 5 + 5 + 5 = 28 rutas, y el orden
  // de fusión que resuelve el conflicto de esta lista y del final de
  // docs/EVIDENCIA.md es #1099 → #1100 → #1103 (cada PR reordena la unión
  // alfabética vigente al momento de fusionarse). El resto de routes/
  // sigue sin poder: cada migración nueva (WP-1.3) es un PR declarado que
  // suma su ruta a MIGRADAS. La guarda no se relaja: se vuelve más estricta
  // para las migradas (deben referenciar) y queda igual para el resto
  // (prohibido adoptar nucleo/ sin PR declarado).
  const MIGRADAS = ['activos.ts', 'actoresSociales.ts', 'alertas.ts', 'comision.ts', 'comercios.ts', 'comunicacion.ts', 'convenios.ts', 'curricular.ts', 'fuentes.ts', 'mediadores.ts', 'oportunidades.ts', 'participacion.ts', 'patrimonio.ts', 'pedidos.ts', 'productos.ts', 'referentes.ts', 'referenciasExternas.ts', 'salud.ts'];
  it('routes/ referencia nucleo/ solo en las rutas migradas del WP-1.2/WP-1.3', () => {
    const routesDir = fileURLToPath(new URL('../routes/', import.meta.url));
    const archivos = readdirSync(routesDir).filter((f) => f.endsWith('.ts'));
    expect(archivos.length).toBeGreaterThan(0);
    for (const f of archivos) {
      const contenido = readFileSync(routesDir + f, 'utf8');
      if (MIGRADAS.includes(f)) {
        expect(contenido.includes('nucleo/'), `${f} (migrada en el WP-1.2/WP-1.3) debería importar nucleo/`).toBe(true);
      } else {
        expect(contenido.includes('nucleo/'), `${f} referencia nucleo/`).toBe(false);
      }
    }
  });
});

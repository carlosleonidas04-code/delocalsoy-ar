import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { MATRIZ_AUTORIZACION } from './lib/autorizacion.js';

// OBJE-CAMPUS RFC-006 (#577, épica #531) — diente anti-drift de la matriz
// de autorización. Análisis estático SIN base: corre siempre en CI. Si
// alguien agrega una ruta, un guard, un rol o un archivo en routes/ sin
// actualizar lib/autorizacion.ts y docs/AUTORIZACION-MATRIZ.md, este test
// falla y obliga a la decisión consciente (lección LIC-R7: doc + espejo).
const routesDir = fileURLToPath(new URL('./routes/', import.meta.url));
const docPath = fileURLToPath(new URL('../../../docs/AUTORIZACION-MATRIZ.md', import.meta.url));

function conteos(archivo: string) {
  const src = readFileSync(routesDir + archivo, 'utf8');
  return {
    rutas: (src.match(/router\.(get|post|put|patch|delete)\(/g) ?? []).length,
    jwtRefs: (src.match(/requireJwt/g) ?? []).length,
    roles: [
      ...new Set(
        [...src.matchAll(/requireRole\(([^)]*)\)/g)]
          .map((m) => m[1])
          .join(',')
          .split(',')
          .map((s) => s.replace(/['\s]/g, '').trim())
          .filter(Boolean),
      ),
    ].sort(),
  };
}

describe('matriz de autorización RFC-006 (#577) — diente anti-drift', () => {
  it('cada archivo de la matriz coincide con el código real', () => {
    for (const entrada of MATRIZ_AUTORIZACION) {
      const real = conteos(entrada.archivo);
      expect(real.rutas, entrada.archivo + ': rutas').toBe(entrada.rutas);
      expect(real.jwtRefs, entrada.archivo + ': jwtRefs').toBe(entrada.jwtRefs);
      expect(real.roles, entrada.archivo + ': roles').toEqual([...entrada.roles].sort());
    }
  });

  it('no hay archivos de ruta fuera de la matriz', () => {
    const enDisco = readdirSync(routesDir).filter((f) => f.endsWith('.ts')).sort();
    const enMatriz = MATRIZ_AUTORIZACION.map((e) => e.archivo).sort();
    expect(enDisco).toEqual(enMatriz);
  });

  it('el espejo doc existe y menciona cada archivo', () => {
    const doc = readFileSync(docPath, 'utf8');
    for (const entrada of MATRIZ_AUTORIZACION) {
      expect(doc.includes(entrada.archivo), entrada.archivo + ' falta en docs/AUTORIZACION-MATRIZ.md').toBe(true);
    }
  });

  it('la matriz no puede encogerse por debajo del inventario actual (31 archivos)', () => {
    expect(MATRIZ_AUTORIZACION.length).toBeGreaterThanOrEqual(31);
  });
});

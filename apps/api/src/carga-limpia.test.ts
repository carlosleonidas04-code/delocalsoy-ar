import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// 7.9 (EV-368): producción se carga sin ningún dato de ejemplo.
const DB = new URL('../../../packages/db/', import.meta.url);
const leer = (ruta: string): string => readFileSync(new URL(ruta, DB), 'utf8');
const sinComentarios = (sql: string): string => sql.replace(/--.*$/gm, '');

describe('la carga inicial limpia', () => {
  const semillas = readdirSync(new URL('prisma/', DB)).filter((f) => /^seed.*\.sql$/.test(f));

  it('los datos de ejemplo están en un solo archivo', () => {
    const conEjemplos = semillas.filter((f) => /'Ilustrativa ·|synthetic_demo|INSERT INTO (features|reportes)\b/.test(sinComentarios(leer(`prisma/${f}`))));
    expect(conEjemplos).toEqual(['seed-ejemplos.sql']);
  });

  it('el modo limpia saltea ese archivo y comprueba la base antes de guardar', () => {
    const script = leer('scripts/seed.mjs');
    expect(script).toContain("const EJEMPLOS = new Set(['seed-ejemplos.sql']);");
    expect(script.indexOf('parts.push(SIN_EJEMPLOS)')).toBeGreaterThan(-1);
    expect(script.indexOf('parts.push(SIN_EJEMPLOS)')).toBeLessThan(script.indexOf("parts.push('COMMIT;')"));
  });
});

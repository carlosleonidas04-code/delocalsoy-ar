import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CON_CODIGOS, FUENTES_EN_PALABRAS, cautelaEnPalabras, licenciaEnPalabras, nombreDeFuente } from './fuentesEnPalabras';

const PRISMA = new URL('../../../../packages/db/prisma/', import.meta.url);

/** Las filas «(id, key, organismo, nombre, url, tipo, licencia, estado, cautela, …)» de las semillas. */
function fuentesDeLasSemillas() {
  const filas: { key: string; nombre: string; cautela: string }[] = [];
  for (const archivo of readdirSync(PRISMA).filter((a) => /^seed-.*\.sql$/.test(a))) {
    const sql = readFileSync(new URL(archivo, PRISMA), 'utf-8').replace(/^\s*--.*$/gm, '');
    for (const alta of sql.matchAll(/INSERT INTO "?fuentes"?\s*\(([^)]*)\)\s*VALUES([\s\S]*?)(?:ON CONFLICT|;\s*\n)/g)) {
      const columnas = alta[1].split(',').map((c) => c.trim().replace(/"/g, ''));
      const valor = /'((?:[^']|'')*)'|(?:gen_random_uuid|now)\(\)|\bNULL\b/gi;
      const valores = [...alta[2].matchAll(valor)].map((m) => (m[1] ?? '').replace(/''/g, "'"));
      expect(valores.length % columnas.length, archivo).toBe(0);
      for (let i = 0; i < valores.length; i += columnas.length) {
        const de = (columna: string) => valores[i + columnas.indexOf(columna)];
        filas.push({ key: de('key'), nombre: de('nombre'), cautela: de('cautela') });
      }
    }
  }
  return filas;
}

describe('las cautelas del catálogo, en palabras', () => {
  const semillas = fuentesDeLasSemillas();

  it('cada fuente de las semillas tiene su cautela escrita, sin códigos', () => {
    expect(semillas.length).toBeGreaterThanOrEqual(49);
    const conocidas = new Set(semillas.map((f) => f.key));
    expect(Object.keys(FUENTES_EN_PALABRAS).filter((k) => !conocidas.has(k))).toEqual([]);
    expect(semillas.filter((f) => FUENTES_EN_PALABRAS[f.key] === undefined).map((f) => f.key)).toEqual([]);
    for (const f of semillas) {
      expect(cautelaEnPalabras(f), f.key).not.toMatch(CON_CODIGOS);
      expect(nombreDeFuente(f), f.key).not.toMatch(/_|\b(?:WFS|WMS|CRS|SIG|SIIC)\b/);
    }
  });

  it('una fuente nueva: su cautela tal cual, salvo que traiga códigos', () => {
    expect(cautelaEnPalabras({ key: 'nueva', cautela: 'Datos de 2025.' })).toBe('Datos de 2025.');
    expect(cautelaEnPalabras({ key: 'nueva', cautela: '' })).toBeNull();
    for (const cautela of ['scope=departamento', 'estado capacity_status', 'según ADR-036', 'ver #154', 'regla (R15)', 'sin GTFS']) {
      expect(cautelaEnPalabras({ key: 'nueva', cautela }), cautela).toContain('advertencia técnica');
    }
  });

  it('licencia: lo que falta se dice', () => {
    expect(licenciaEnPalabras(null)).toBe('sin dato');
    expect(licenciaEnPalabras(' ')).toBe('sin dato');
    expect(licenciaEnPalabras('publica')).toBe('pública');
    expect(licenciaEnPalabras('CC BY-SA 4.0')).toBe('CC BY-SA 4.0');
  });
});

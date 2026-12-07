import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Plataforma Social León XIV — M5-S5 (#502, épica #459): compuertas
// transversales server-side (ECO-10, conexión C11).
//
// Scope honesto: el gate WCAG 2.2 AA (ADR-061) es criterio EV de PANTALLAS —
// sin UI construida no hay AA que romper; entra como diente de CI en el PR
// de UI cuando el DH decida diseñar la interfaz del módulo Social. La regla
// de UI «sin ranking ni métricas de productividad de personas» SÍ tiene
// diente server-side hoy: es R5/ADR-036 (jamás rúbricas que puntúen
// personas) y ADR-069 (k≥5 en todo agregado público), y se verifica aquí de
// forma transversal sobre TODO el directorio de rutas, no solo el módulo
// Social. Tres dientes que fallan ruidosamente si el código diverge
// (patrón matriz-sellos.test.ts: guard anti-regex-podrido).

const RAIZ = new URL('../../../', import.meta.url);
const RUTAS = new URL('apps/api/src/routes/', RAIZ);

const archivos = readdirSync(RUTAS)
  .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))
  .sort();

// Payloads planos de sellos: sellar('tipo', { ...campos }). Un campo que
// identifique a la persona en el sello rompe el diente: el libro de sellos
// es lectura pública (GET /api/sellos) y la compuerta anti-PII es
// server-side (ADR-027/Ley 25.326) — el pseudónimo sha32 de una persona es
// un identificador estable por persona: jamás entra a un sello público.
const RE_SELLO = /sellar\(\s*'([a-z][a-z0-9_.]+)'\s*,\s*\{([^}]*)\}\s*\)/g;
const CAMPOS_PROHIBIDOS = ['titular_hash', 'created_by_hash', 'preparador_hash', 'usuario_id', 'created_by', 'titular'];

// Dominios del módulo Social con agregado público (épica #459, ADR-069).
const CON_AGREGADO = ['hogares.ts', 'cuidados.ts', 'capacidades.ts', 'destrezas.ts', 'apoyoLaboral.ts'];

// Todo el módulo Social (M0..M5) para el diente anti-ranking.
const SOCIALES = [
  'hogares.ts', 'referentes.ts', 'referenciasExternas.ts', 'conexiones.ts',
  'scoringSocial.ts', 'reciprocidad.ts', 'comision.ts', 'cuidados.ts',
  'capacidades.ts', 'destrezas.ts', 'apoyoLaboral.ts',
];

describe('M5-S5 (#502) — compuertas transversales server-side (épica #459)', () => {
  it('diente 1 — ningún sello de la API lleva un identificador de persona (anti-PII sin eco, ADR-027/Ley 25.326)', () => {
    let escaneados = 0;
    for (const f of archivos) {
      const src = readFileSync(new URL(f, RUTAS), 'utf8');
      for (const m of src.matchAll(RE_SELLO)) {
        escaneados += 1;
        for (const campo of CAMPOS_PROHIBIDOS) {
          expect(m[2], f + ' → ' + m[1] + ' → ' + campo).not.toContain(campo);
        }
      }
    }
    expect(escaneados).toBeGreaterThanOrEqual(8); // guard anti-regex-podrido
  });

  it('diente 2 — todo agregado público del módulo Social declara el gate k≥5 (ADR-069) y el insuficiente honesto (R15)', () => {
    expect(CON_AGREGADO.length).toBeGreaterThanOrEqual(5);
    for (const f of CON_AGREGADO) {
      const src = readFileSync(new URL(f, RUTAS), 'utf8');
      expect(src, f + ' debe declarar ADR-069').toContain('ADR-069');
      expect(src, f + ' debe declarar el vacío honesto').toMatch(/insuficiente|>= 5|< 5/);
    }
  });

  it('diente 3 — anti-ranking (R5/ADR-036): ningún orden por score en el módulo Social; la fórmula publicada es la única superficie de scoring', () => {
    for (const f of SOCIALES) {
      const src = readFileSync(new URL(f, RUTAS), 'utf8');
      expect(src, f).not.toMatch(/orderBy[\s\S]{0,60}score/i);
    }
    const formula = readFileSync(new URL('scoringSocial.ts', RUTAS), 'utf8');
    expect(formula).toContain('ADR-047'); // fórmula PUBLICADA y VERSIONADA — jamás score opaco
    expect(formula).not.toMatch(/prisma\.[a-z_]+\.(findMany|findFirst)/); // la fórmula no lee personas
  });
});

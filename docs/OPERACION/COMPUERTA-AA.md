# Compuerta AA por slice (DL-10 · ADR-061)

**RFC-058 (#581, épica OBJE-CAMPUS #531) — diseño v1 ratificado** · Criterio de EV: WCAG 2.2 AA (ADR-061). Pase AA del artefacto A1..A4 ejecutado (EV-122); REF-R2 (#635) y REF-R5 (#638) consolidaron paleta y estados.

## Qué es

La accesibilidad NO es una fase final: es una COMPUERTA que cada slice de código cruza antes del PR. Este documento define el checklist verificable obligatorio y dónde se acredita.

## Checklist verificable (obligatorio en cada PR de código)

| # | Requisito | Cómo se verifica |
|---|-----------|------------------|
| 1 | **Contraste** texto y estados ≥ WCAG 2.2 AA (≥ 4.5:1 texto, ≥ 3:1 bordes/UI) | Medición con la fórmula WCAG (método EV-135/136) sobre los valores finales en pantalla |
| 2 | **Foco visible** siempre (`:focus-visible` con anillo `--color-foco`) y orden de teclado correcto | Recorrido por teclado de la pantalla tocada |
| 3 | **Touch targets ≥ 44 px** (`--touch-target-min: 2.75rem`) | Medición de los controles interactivos nuevos |
| 4 | **aria-live** para estados cargando / vacío / error — el estado honesto se anuncia, jamás un dato como 0 (R15) | Inspección de las regiones live nuevas |
| 5 | **Labels** asociados a cada control; **jamás solo color como señal** (1.4.1: color + trazo + glifo + microcopia) | Inspección del marcado |
| 6 | **Teclado completo**: toda acción alcanzable sin puntero | Recorrido de la pantalla |

## Dónde se acredita

- **Sección «Accesibilidad» en el body del PR** (plantilla del repo `.github/PULL_REQUEST_TEMPLATE.md`): resultado del checklist por pantalla tocada.
- **EV del PR de registro** (ECO-2): la fila cita el PR donde la compuerta quedó acreditada.

## Honestidad (R15)

- **Automático en cada PR (WP-7.7, EV-350)**: `apps/recorridos` abre todas las pantallas a 390 px, en claro y en oscuro, y les pasa **axe** (WCAG 2.2 A y AA). Qué mira y qué no: `apps/recorridos/LEEME.md`.
- Axe ve una parte de la norma. El resto del checklist (teclado, foco, 44 px, lo que se anuncia, lo que aparece al tocar) sigue siendo **MANUAL ACREDITADO en el PR** — jamás simulado.
- La maqueta interna `#lab` no cumple y queda declarada: se abre en el recorrido, sin pedirle la norma.

## Consolidación de tokens (mismo slice)

- `apps/web/src/styles/tokens.css`: único archivo de tokens, importado por `styles.css`. Refactor puro — cero cambios de valores (ADR-034, REF-R2/R5 ratificados).
- Vacío honesto: `design/tokens-epistemicos.css` (§3B, 43 tokens `--honest-*`) y `design/styles-epistemicos.css` NO están montados en el bundle v1 — activarlos es decisión de la DH, jamás un efecto lateral.
- Pendiente de decisión DH (fuera de alcance, R15): monogramas por nodo.

## Fuera de alcance v1 (declarado en el diseño)

Theming multi-marca, i18n.

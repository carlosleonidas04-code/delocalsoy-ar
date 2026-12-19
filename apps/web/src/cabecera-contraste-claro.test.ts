import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * WP-0.1b del rediseño (ADR-094, Ola 0): la cabecera en modo claro.
 * El WP-0.1 (#1041) destapó cinco textos por debajo de 4,5:1 que ya
 * estaban pero quedaban tapados por el resto de la página rota (revisión
 * R12 del 18-dic): wordmark DE/Soy 2,31:1 · Local 1,06:1 · .AR 1,46:1 ·
 * botón «Reportar» 2,54:1 · miga «Capital» 1,02:1.
 *
 * Este test fija en CI la parte calculable del criterio de aceptación
 * del paquete (0 textos < 4,5:1 en la cabecera): pares texto/fondo de la
 * cabecera en ambos temas, con la fórmula WCAG 2.x de luminancia relativa
 * (mismo cálculo que EV-135/136), y pinea los tres cambios estáticos
 * (placa de marca, tinta del botón en claro, meta color-scheme). La
 * medición en navegador (390×844) queda como verificación del veedor.
 */

// Fórmula WCAG 2.x: luminancia relativa y razón de contraste.
const luminancia = (hex: string): number => {
  const canales = hex.replace('#', '').match(/.{2}/g) ?? [];
  const [r, g, b] = canales.map((c) => parseInt(c, 16) / 255);
  const linea = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linea(r) + 0.7152 * linea(g) + 0.0722 * linea(b);
};
const contraste = (tinta: string, fondo: string): number => {
  const [l1, l2] = [luminancia(tinta), luminancia(fondo)].sort((a, b) => b - a);
  return (l1 + 0.05) / (l2 + 0.05);
};

// Pares texto/fondo que el WP-0.1b deja en la cabecera. Fondos del tema
// claro: canvas #f4f8fc · panel elevated #e6f0fa · placa de marca #0d3b66
// · acento #1a5490. Los del oscuro: canvas #0d0b08 · panel #1f1a14 ·
// acento dorado #ffc72c.
const PARES: Array<[string, string, string]> = [
  // Botón «Reportar» (btn-confirm), tema claro: tinta blanca sobre azul.
  ['claro · botón Reportar (base)', '#ffffff', '#1a5490'],
  ['claro · botón Reportar (hover)', '#ffffff', '#15416f'],
  ['claro · botón Reportar (active)', '#ffffff', '#0f3358'],
  // Migas de la tira territorial, tema claro: tinta del tema sobre panel.
  ['claro · miga de nodo (Capital)', '#0e1b2a', '#e6f0fa'],
  ['claro · miga de nodo con subnodo activo', '#2b6cb0', '#e6f0fa'],
  ['claro · miga de subnodo', '#1a5490', '#e6f0fa'],
  // Wordmark sobre su placa oscura propia, tema claro.
  ['claro · wordmark DE/Soy (celeste)', '#75aadb', '#0d3b66'],
  ['claro · wordmark Local (marfil)', '#f5f1e8', '#0d3b66'],
  ['claro · wordmark .AR (dorado)', '#ffc72c', '#0d3b66'],
  // Tema oscuro: SIN cambios, todos deben seguir igual de legibles.
  ['oscuro · wordmark DE/Soy (celeste)', '#75aadb', '#0d0b08'],
  ['oscuro · wordmark Local (marfil)', '#f5f1e8', '#0d0b08'],
  ['oscuro · wordmark .AR (dorado)', '#ffc72c', '#0d0b08'],
  ['oscuro · botón Reportar', '#0d0b08', '#ffc72c'],
  ['oscuro · miga de nodo (marfil)', '#f5f1e8', '#1f1a14'],
  ['oscuro · miga de nodo con subnodo activo (celeste)', '#75aadb', '#1f1a14'],
  ['oscuro · miga de subnodo (dorado)', '#ffc72c', '#1f1a14'],
];

describe('WP-0.1b: contraste de la cabecera (WCAG 1.4.3, ≥ 4,5:1)', () => {
  it('ningún texto de la cabecera queda por debajo de 4,5:1 en ningún tema', () => {
    const bajos = PARES.map(([nombre, tinta, fondo]) => ({ nombre, valor: contraste(tinta, fondo) }))
      .filter((p) => p.valor < 4.5);
    expect(
      bajos.map((p) => `${p.nombre}: ${p.valor.toFixed(2)}:1`),
      'pares por debajo del umbral AA',
    ).toEqual([]);
  });

  it('el cambio es una mejora real: los pares viejos siguen siendo ilegibles', () => {
    // Si estos «ANTES» dejaran de fallar el umbral, el test de arriba
    // perdió el punto de referencia: los colores del tema cambiaron y hay
    // que revisar los pares nuevos.
    const antes = [
      ['botón (tinta oscura fija)', '#0d0b08', '#1a5490'],
      ['miga (marfil fijo)', '#f5f1e8', '#e6f0fa'],
      ['wordmark celeste sobre canvas claro', '#75aadb', '#f4f8fc'],
      ['wordmark marfil sobre canvas claro', '#f5f1e8', '#f4f8fc'],
      ['wordmark dorado sobre canvas claro', '#ffc72c', '#f4f8fc'],
    ] as const;
    for (const [nombre, tinta, fondo] of antes) {
      expect(contraste(tinta, fondo), nombre).toBeLessThan(4.5);
    }
  });
});

describe('WP-0.1b: los tres cambios están pineados', () => {
  const leer = (relativa: string) => readFileSync(new URL(relativa, import.meta.url), 'utf8');

  it('index.html declara color-scheme (fondo del sistema antes del CSS)', () => {
    expect(leer('../index.html')).toContain('<meta name="color-scheme" content="dark light" />');
  });

  it('el tema claro define la placa de marca y la tinta blanca del botón', () => {
    const tokens = leer('./styles/tokens.css');
    expect(tokens).toContain('--color-bg-placa-marca: #0d3b66');
    const estilos = leer('./styles.css');
    expect(estilos).toMatch(/:root\[data-theme='light'\] \.btn-confirm\s*\{/);
    expect(estilos).toMatch(/color:\s*#ffffff/);
  });

  it('el lockup usa la placa (fallback al canvas: el oscuro no cambia)', () => {
    expect(leer('./lib/DelocalSoyBrand.tsx')).toContain(
      'var(--color-bg-placa-marca, var(--color-bg-canvas))',
    );
  });
});

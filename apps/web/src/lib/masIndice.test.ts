import { describe, expect, it } from 'vitest';
import { resolverRuta } from '../rutas';
import * as M from './masIndice';

const JERGA = /\b(a[1-4]|api|http|jwt|token|endpoint|artefactos?|dashboard|widget|toggle|backend)\b|A1–A4/i;
const todas = M.PLANOS_MAS.flatMap((p) => p.filas);
const titulos = (planos: readonly M.PlanoMas[]) => planos.map((p) => [p.titulo, ...p.filas.map((f) => f.titulo)]);

describe('Más, ordenado por planos (WP-2.15)', () => {
  it('los planos, sus preguntas y sus filas, en el orden de la ficha', () => {
    expect(M.PLANOS_MAS.map((p) => p.pregunta)).toEqual(['¿Qué hay?', '¿Qué pasa?', '¿Qué se hace?', '¿Qué circula?', null, null]);
    expect(titulos(M.PLANOS_MAS)).toEqual([
      ['Territorio', 'Recorrido por los nodos', 'Información de Caucete', 'Datos abiertos', 'Libro de sellos', 'Mis murales'],
      ['Señal', 'Relevamiento', 'Mis reportes'],
      ['Decisión', 'Gestión', 'Herramientas por rol'],
      ['Economía', 'Comercios', 'Ofertas', 'Mi comercio', 'Ofrecer un producto de un lugar', 'Cuidados'],
      ['Mi cuenta', 'Mi cuenta', 'Cómo se ve'],
      ['Encontrar y entender', 'Ayuda'],
    ]);
  });

  it('nada se pierde de lo que estaba en Más, y todo está a un toque', () => {
    const antes = ['Recorrido por los nodos', 'Información de Caucete', 'Comercios', 'Ofertas', 'Mi comercio', 'Cuidados',
      'Herramientas por rol', 'Relevamiento', 'Mi cuenta', 'Cómo se ve'];
    const nuevas = ['Mis murales', 'Datos abiertos', 'Libro de sellos', 'Gestión', 'Mis reportes', 'Ayuda', 'Ofrecer un producto de un lugar'];
    expect(todas.map((f) => f.titulo).sort()).toEqual([...antes, ...nuevas].sort());
  });

  it('cada fila lleva a un solo lugar, y las que navegan tienen su ruta', () => {
    const destinos = todas.map((f) => ('hash' in f ? f.hash : f.seccion));
    expect(new Set(destinos).size).toBe(destinos.length);
    for (const f of todas) if ('hash' in f) expect(resolverRuta(f.hash)?.ruta.destino, f.hash).toBeTruthy();
  });

  it('Gestión es para quien modera; Ofertas, solo con datos reales; un plano sin filas no se muestra', () => {
    const ve = (puedeModerar: boolean, datosReales: boolean) =>
      M.planosVisibles({ puedeModerar, datosReales }).flatMap((p) => p.filas.map((f) => f.titulo));
    expect(ve(true, true)).toHaveLength(17);
    expect(ve(false, true)).not.toContain('Gestión');
    expect(ve(true, false)).not.toContain('Ofertas');
    for (const plano of M.planosVisibles({ puedeModerar: false, datosReales: false })) {
      expect(plano.filas.length).toBeGreaterThan(0);
    }
  });

  it('la dirección abre su sección; una que no pide ninguna, ninguna', () => {
    expect(M.seccionPedida('ABC_9', null)).toBe('comercios');
    expect(M.seccionPedida(null, 'mercado-proximidad')).toBe('comercios');
    expect(M.seccionPedida(null, 'productos-comercio')).toBe('mi-comercio');
    expect(M.seccionPedida(null, null)).toBeNull();
    expect(M.seccionPedida(null, 'otra')).toBeNull();
  });

  it('lenguaje de vecino: sin siglas ni jerga', () => {
    const textos = [...todas, ...M.PLANOS_MAS].map((x) => x.titulo);
    for (const t of [...textos, M.TITULO_HERRAMIENTAS_POR_ROL, M.ETIQUETA_HERRAMIENTAS_POR_ROL]) {
      expect(t).not.toMatch(JERGA);
    }
  });
});

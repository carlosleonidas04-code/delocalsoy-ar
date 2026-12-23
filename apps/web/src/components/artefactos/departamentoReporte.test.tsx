// WP-0.8 (plan de lanzamiento #1107): el reporte se guarda en el departamento
// que la persona elige. Hallazgo del recorrido de la alfa con la API real
// (22-dic-2026): el sitio arranca en Capital, así que un reporte hecho desde
// Caucete o desde Iglesia quedaba guardado en Capital sin que nadie lo notara.
// Node pura (sin DOM, sin red): render con react-dom/server.

import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DEPARTAMENTOS, nombreDepartamento } from '../../lib/departamentos';
import { NODOS } from '../../lib/miCuenta';
import { ReporteEstadoVista } from './MisReportesVecino';
import { ReportarDestino, departamentoInicial } from './ReportarDestino';
import { SesionProvider } from './SesionProvider';

const paso1 = (nodoKey: string) =>
  renderToStaticMarkup(createElement(SesionProvider, null, createElement(ReportarDestino, { nodoKey })));

describe('los 19 departamentos, por su nombre y de la A a la Z', () => {
  it('son los del contrato, sin repetir ninguno', () => {
    expect(DEPARTAMENTOS.map((d) => d.clave).sort()).toEqual([...NODOS].sort());
  });

  it('orden alfabético, sin destacar los del piloto (ADR-036)', () => {
    const nombres = DEPARTAMENTOS.map((d) => d.nombre);
    expect(nombres.slice(0, 5)).toEqual(['9 de Julio', '25 de Mayo', 'Albardón', 'Angaco', 'Capital']);
  });

  it('una clave desconocida no se disfraza de otro departamento (R15)', () => {
    expect(nombreDepartamento('caucete')).toBe('Caucete');
    expect(nombreDepartamento('mendoza')).toBeNull();
    expect(nombreDepartamento(null)).toBeNull();
  });
});

describe('paso 1 — el departamento se pregunta, no se supone', () => {
  it('Capital es el valor de arranque del sitio, no una respuesta', () => {
    expect(departamentoInicial('capital')).toBe('');
    expect(departamentoInicial('no_existe')).toBe('');
    expect(departamentoInicial('caucete')).toBe('caucete');
  });

  it('sin elegir: pide el departamento, no ofrece categorías y no deja seguir', () => {
    const html = paso1('capital');
    expect(html).toContain('¿En qué departamento está el problema?');
    expect(html).toContain('<option value="" selected="">Elegí un departamento</option>');
    expect(html).toContain('Cuando elijas el departamento, acá aparecen sus categorías.');
    expect(html).not.toContain('reportar-destino__chip"');
    expect(html).toMatch(/disabled="">Continuar al paso 2/);
  });

  it('si ya venía de un lugar, queda elegido', () => {
    expect(paso1('caucete')).toContain('<option value="caucete" selected="">Caucete</option>');
  });
});

describe('lo que se guarda y lo que se lee', () => {
  it('el estado del reporte dice el nombre del departamento, nunca la clave', () => {
    const vista = (nodo_key: string | null) =>
      renderToStaticMarkup(
        createElement(ReporteEstadoVista, {
          reporte: { id: 'r-1', categoria: 'x', descripcion: 'd', estado: 'received', created_at: '2026-12-22T00:00:00Z', nodo_key },
          transiciones: null,
        })
      );
    expect(vista('nueve_de_julio')).toContain(' · 9 de Julio');
    expect(vista('nueve_de_julio')).not.toContain('nueve_de_julio');
    expect(vista(null)).toContain('reportado el 2026-12-22</p>');
  });

  it('guardia: Reportar solo usa la clave de App para el valor inicial', () => {
    const fuente = readFileSync(new URL('ReportarDestino.tsx', import.meta.url), 'utf8');
    const componente = fuente.slice(fuente.indexOf('export function ReportarDestino('));
    expect(componente.match(/\bnodoKey\b/g)).toHaveLength(2); // la prop y departamentoInicial(nodoKey)
    expect(componente).toContain('nodo_key: departamento,');
  });
});

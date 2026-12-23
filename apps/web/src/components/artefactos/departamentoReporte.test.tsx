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
import type { LugarElegido } from '../../lib/lugarElegido';
import { AvisoEnvioFallido, ReportarDestino } from './ReportarDestino';
import { SesionProvider } from './SesionProvider';

const paso1 = (elegido: LugarElegido | null) =>
  renderToStaticMarkup(createElement(SesionProvider, null, createElement(ReportarDestino, { elegido })));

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
  it('sin elegir: pide el departamento, no ofrece categorías y no deja seguir', () => {
    const html = paso1(null);
    expect(html).toContain('¿En qué departamento está el problema?');
    expect(html).toContain('<span>Elegí un departamento</span>');
    expect(html).toContain('Cuando elijas el departamento, acá aparecen sus categorías.');
    expect(html).not.toContain('reportar-destino__chip"');
    expect(html).toMatch(/disabled="">Continuar al paso 2/);
  });

  it('si ya venía de un lugar, queda elegido', () => {
    const html = paso1({ departamento: 'caucete', lugar: null });
    expect(html).toContain('<span>Caucete</span>');
    expect(html).toContain('Cambiar');
  });

  it('Capital vale si la persona la eligió', () => {
    expect(paso1({ departamento: 'capital', lugar: null })).toContain('<span>Capital</span>');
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
    expect(vista(null)).toMatch(/reportado el [^·]+<\/p>/);
  });

  it('guardia: Reportar no recibe el departamento de arranque, solo lo que se eligió', () => {
    const fuente = readFileSync(new URL('ReportarDestino.tsx', import.meta.url), 'utf8');
    const componente = fuente.slice(fuente.indexOf('export function ReportarDestino('));
    expect(componente).not.toMatch(/\bnodoKey\b/);
    expect(componente).toContain('nodo_key: departamento,');
  });
});

describe('si se cambia de lugar mientras se envía y el envío falla, se dice', () => {
  const aviso = (falla: Parameters<typeof AvisoEnvioFallido>[0]['falla']) =>
    renderToStaticMarkup(createElement(AvisoEnvioFallido, { falla }));

  it('no llegó, no se sabe, o tenía un dato personal', () => {
    expect(aviso({ causa: 'sesionVencida', guardado: 'noLlego' })).toContain('Tu reporte no se envió.');
    const cortado = aviso({ causa: 'otra', guardado: 'seCortoAlEnviar' });
    expect(cortado).toContain('No sabemos si se guardó.');
    expect(cortado).not.toContain('no se envió');
    expect(aviso({ causa: 'datoPersonal' })).toContain('dato personal');
  });
});

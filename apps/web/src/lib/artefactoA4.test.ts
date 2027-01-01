import { describe, expect, it } from 'vitest';
import { ErrorA4, MATRIZ_SELLOS_V0_2, coberturaSellos, crearClienteA4 } from './artefactoA4';

// Suite A4 (AR4 #403 — la primera del artefacto): transporte programado,
// nada de red. Se verifica la matriz v0.2, la cobertura y los errores
// R5 (visibles, jamás []). El libro de sellos se lee en lib/libroSellos.ts.

interface RespuestaFake {
  status: number;
  json: () => Promise<unknown>;
}

function clienteCon(respuesta: () => RespuestaFake) {
  return crearClienteA4({ transporte: (async () => respuesta()) as never });
}

describe('ARTEFACTOS-ROLES AR4 — matriz de sellos v0.2 (#403)', () => {
  it('lee los sellos de packages/contracts/sellos/, cada uno una vez', () => {
    const sellos = MATRIZ_SELLOS_V0_2.map((f) => f.sello);
    expect(sellos.length).toBeGreaterThan(100);
    expect(new Set(sellos).size).toBe(sellos.length);
  });

  it('incluye la fila saldada cluster.creado (VIG-011 #378) y los sellos AR1 residencia.declarada/visitante.registrado', () => {
    const sellos = MATRIZ_SELLOS_V0_2.map((f) => f.sello);
    expect(sellos).toContain('cluster.creado');
    expect(sellos).toContain('residencia.declarada');
    expect(sellos).toContain('visitante.registrado');
    const fila = MATRIZ_SELLOS_V0_2.find((f) => f.sello === 'cluster.creado');
    expect(fila?.origen).toContain('VIG-011');
  });
});

describe('ARTEFACTOS-ROLES AR4 — cobertura de la matriz (#403)', () => {
  it('documenta los sellos con eventos y expone los sin eventos y los sin fila (honesto, R15)', () => {
    const cobertura = coberturaSellos([
      { type: 'reporte.recibido', count: 5 },
      { type: 'residencia.declarada', count: 2 },
      { type: 'subnodo.creado', count: 0 },
      { type: 'system.mode_change', count: 3 },
    ]);
    expect(cobertura.documentados).toHaveLength(2);
    expect(cobertura.documentados.find((d) => d.sello === 'reporte.recibido')?.count).toBe(5);
    // cluster.creado sin eventos → sinEventosAun (la fila existe desde AR4)
    expect(cobertura.sinEventosAun.map((f) => f.sello)).toContain('cluster.creado');
    expect(cobertura.sinEventosAun.map((f) => f.sello)).toContain('subnodo.creado');
    // system.* SIN fila en la matriz: hallazgo honesto expuesto, jamás escondido
    expect(cobertura.sinFilaEnMatriz).toEqual([{ type: 'system.mode_change', count: 3 }]);
  });

  it('la cobertura es exhaustiva: documentados + sinEventosAun = toda la matriz', () => {
    const cobertura = coberturaSellos(MATRIZ_SELLOS_V0_2.map((f, i) => ({ type: f.sello, count: i + 1 })));
    expect(cobertura.documentados).toHaveLength(MATRIZ_SELLOS_V0_2.length);
    expect(cobertura.sinEventosAun).toHaveLength(0);
    expect(cobertura.sinFilaEnMatriz).toHaveLength(0);
  });
});

describe('ARTEFACTOS-ROLES AR4 — errores R5 del cliente (#403)', () => {
  it('400 → ErrorA4 datos; 404 → no_encontrado; red caída → no_disponible', async () => {
    const c400 = clienteCon(() => ({ status: 400, json: async () => ({ success: false, error: 'datos inválidos' }) }));
    await expect(c400.kpis('capital')).rejects.toMatchObject({ codigo: 'datos' });
    const c404 = clienteCon(() => ({ status: 404, json: async () => ({ success: false, error: 'no encontrado' }) }));
    await expect(c404.kpis('capital')).rejects.toMatchObject({ codigo: 'no_encontrado' });
    const cCaida = crearClienteA4({
      transporte: (async () => {
        throw new Error('red caída');
      }) as never,
    });
    await expect(cCaida.kpis('capital')).rejects.toMatchObject({ codigo: 'no_disponible' });
  });

  it('respuesta malformada es error visible, JAMÁS una lista vacía silenciosa', async () => {
    const cMal = clienteCon(() => ({ status: 200, json: async () => ({ success: true }) }));
    await expect(cMal.kpis('capital')).rejects.toBeInstanceOf(ErrorA4);
    const cNoLista = clienteCon(() => ({ status: 200, json: async () => ({ success: true, data: { x: 1 } }) }));
    await expect(cNoLista.kpis('capital')).rejects.toBeInstanceOf(ErrorA4);
  });
});


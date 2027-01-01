import type { RecuperacionEnLista } from '@delocalsoy/contracts';
import { describe, expect, it } from 'vitest';
import { enQueEsta, etapaDe, porQueNoLaRecuperacion, queFalta, yaNoAlcanza } from './recuperarCuenta';

const AHORA = Date.parse('2027-01-10T12:00:00Z');
const pedido = (algo: Partial<RecuperacionEnLista> = {}): RecuperacionEnLista => ({
  id: 'p', tipo: 'vecino', nombre: 'Río', estado: 'avisada', pedida_en: '2027-01-09T11:00:00Z', aviso_salio_en: '2027-01-09T12:00:00Z', se_puede_desde: '2027-01-10T12:00:00Z', falta_otra: false, propia: false, ...algo,
});

describe('recuperar una cuenta', () => {
  it('dice en qué está cada pedido', () => {
    for (const [p, etapa, texto] of [
      [pedido({ estado: 'pedida', aviso_salio_en: null, se_puede_desde: null }), 'comprobar', /Lo pidió el/],
      [pedido({ aviso_salio_en: null, se_puede_desde: null }), 'sin_salir', /saliendo/],
      [pedido({ se_puede_desde: '2027-01-10T12:01:00Z' }), 'espera', /Falta esperar$/],
      [pedido({ se_puede_desde: '2027-01-10T12:01:00Z', falta_otra: true }), 'espera', /y otra persona/],
      [pedido({ falta_otra: true }), 'falta_otra', /otra persona/],
      [pedido(), 'lista', /Ya se puede/],
      [pedido({ estado: 'no_fui_yo' }), 'no_fue', /No fui yo/],
    ] as const) {
      expect(etapaDe(p, AHORA)).toBe(etapa);
      expect(enQueEsta(p, AHORA)).toMatch(texto);
    }
  });

  it('de un vecino alcanza el correo; con rol o comercio, además verse', () => {
    const soloCorreo = { correo: 'si', persona: null } as const;
    expect(queFalta('vecino', soloCorreo, true)).toBeNull();
    expect(queFalta('vende', soloCorreo, true)).toMatch(/no alcanza/);
    expect(queFalta('modera', { correo: 'si', persona: 'todavia' }, true)).toMatch(/no alcanza/);
    expect(queFalta('modera', { correo: 'si', persona: 'si' }, false)).toMatch(/cercano/);
  });

  it('si empezó a vender después del aviso, lo comprobado ya no alcanza', () => {
    const p = (tipo: 'vecino' | 'vende', ok_persona: boolean, estado: 'pedida' | 'avisada' = 'avisada') => yaNoAlcanza({ tipo, ok_persona, estado });
    expect([p('vecino', false), p('vende', true), p('vende', false, 'pedida'), p('vende', false)]).toEqual([false, false, false, true]);
  });

  it('cada falla dice qué hacer, sin repetir al servidor', () => {
    const falla = (estado: number, error = 'interno', codigo?: string) => porQueNoLaRecuperacion({ ok: false, estado, error, falta: [], ...(codigo ? { codigo } : {}) });
    expect(falla(403, 'x', 'codigo')).toMatch(/Ese código no es/);
    expect(falla(422, 'el motivo tiene datos')).toMatch(/motivo/);
    expect(falla(503)).toMatch(/correos/);
    for (const e of [0, 401, 403, 404, 409, 422, 429, 500, 503]) expect(falla(e)).not.toMatch(/interno/);
  });
});

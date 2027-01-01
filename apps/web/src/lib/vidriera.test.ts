import { describe, expect, it } from 'vitest';
import { enElHistorial } from './historialDeFicha';
import { opcionesDelCaso, comoQuedoElCaso, type CasoParaMirar } from './avisosDeContenido';
import { porQueNoLaVidriera } from './vidriera';
import { vidrieraDe } from './vidrieraPublica';

const oferta = { id: 'o1', nombre: 'Pan casero' };

describe('la vidriera', () => {
  it('si no se entiende, la ficha va sin vidriera', () => {
    for (const mal of [undefined, null, 'x', {}, { toldo: 'rojo', frase: 'Hola', destacadas: [] }]) expect(vidrieraDe(mal)).toBeNull();
    expect(vidrieraDe({ toldo: 'verde' })).toEqual({ toldo: 'verde', frase: null, destacadas: [] });
    expect(vidrieraDe({ toldo: 'verde', frase: '', destacadas: [oferta, null, { id: 2 }, oferta, oferta, oferta] })).toEqual({ toldo: 'verde', frase: null, destacadas: [oferta, oferta, oferta] });
  });
  it('dice por qué no salió, y en el historial no cuenta qué escribió', () => {
    for (const [codigo, dice] of [['texto', 'un teléfono'], ['sorteo', 'sorteo'], ['la_saco_moderacion', 'Escribí otra'], ['en_revision', 'Esperá'], ['no_se_ve', 'ya no se ve']]) {
      expect(porQueNoLaVidriera({ ok: false, estado: 400, error: 'lo del servidor', falta: [], codigo } as never)).toContain(dice);
    }
    expect(enElHistorial({ type: 'comercio.vidriera', occurred_at: '2027-01-01T12:00:00Z' })).toEqual({ que: 'El comercio cambió su vidriera', detalle: null });
  });
  it('quien modera ve que la frase también se saca', () => {
    const caso = (algo: Partial<CasoParaMirar>) => ({ objeto_tipo: 'comercio', descripcion: null, frase: null, oculto: false, ...algo }) as CasoParaMirar;
    const textos = (c: CasoParaMirar) => opcionesDelCaso(c).map(([, t]) => t);
    expect(textos(caso({ frase: 'Hay pan' }))).toEqual(['Sacar la frase', 'Dejarlo como está']);
    expect(textos(caso({ frase: 'Hay pan', descripcion: 'Panadería', oculto: true }))).toEqual(['Sacar la descripción y la frase', 'Volver a mostrar lo que dice']);
    expect(textos(caso({ descripcion: 'Panadería' }))).toEqual(['Sacar la descripción', 'Dejarla como está']);
    expect(comoQuedoElCaso('sacar', caso({ frase: 'Hay pan' }))[0]).toBe('✓ Lo que dice el comercio ya no se ve.');
  });
});

/** 5.7, parte D: qué se revisa antes de mandar la cuenta y qué se dice si no salió. */
import { describe, expect, it } from 'vitest';
import { desdeCuando, enGrupos, porQueNoLaCuenta, revisarCodigo, revisarCuenta, type Cuenta } from './cuentaCobro';
import { mandar } from './titulares';

const CBU = '2850590940090418135201';

describe('la cuenta para cobrar', () => {
  it('reconoce un alias y un CBU, y los manda como los guarda el servidor', () => {
    expect(revisarCuenta(' Panaderia.Ejemplo ', true)).toEqual({ bien: { tipo: 'alias', valor: 'panaderia.ejemplo', es_del_titular: true } });
    expect(revisarCuenta('2850 5909 4009 0418 1352 01', true)).toEqual({ bien: { tipo: 'cbu', valor: CBU, es_del_titular: true } });
  });
  it('un número con una cifra cambiada o de menos no pasa', () => {
    for (const mal of ['', 'corto', 'con espacio y ñ', CBU.slice(1), CBU.replace(/1$/, '2')]) {
      expect(revisarCuenta(mal, true), mal).toMatchObject({ campo: 'valor' });
    }
  });
  it('sin decir que es del titular tampoco', () => {
    expect(revisarCuenta('panaderia.ejemplo', false)).toMatchObject({ campo: 'es_del_titular' });
  });
  it('el código de la aplicación son 6 números, y el de repuesto 10 letras y números', () => {
    expect(revisarCodigo('123 456', 'aplicacion')).toBeNull();
    expect(revisarCodigo('12345', 'aplicacion')).toBe('El código tiene 6 números.');
    expect(revisarCodigo('abcde-23456', 'repuesto')).toBeNull();
    expect(revisarCodigo('123456', 'repuesto')).toContain('10 letras');
  });
  it('el CBU se muestra de a cuatro y el alias como es', () => {
    expect(enGrupos({ tipo: 'cbu', valor: CBU })).toBe('2850 5909 4009 0418 1352 01');
    expect(enGrupos({ tipo: 'alias', valor: 'abc.def' })).toBe('abc.def');
  });
  it('desde cuándo se ve la nueva', () => {
    const c = (estado: Cuenta['estado'], visible_desde: string) => ({ estado, visible_desde }) as Cuenta;
    const ahora = Date.parse('2026-12-14T13:00:00Z');
    expect(desdeCuando(c('comprobada', '2026-12-15T13:00:00Z'), ahora)).toBe('15 dic 2026, 10:00');
    expect(desdeCuando(c('por_comprobar', '2026-12-15T13:00:00Z'), ahora)).toBe('15 dic 2026, 10:00, si ya la comprobamos');
    expect(desdeCuando(c('por_comprobar', '2026-12-13T13:00:00Z'), ahora)).toBe('cuando la comprobemos');
  });
  it('un código equivocado se dice como tal, y no como falta de permiso', async () => {
    const r = await mandar('PUT', '/x', {}, async () => new Response('{"codigo":"codigo","error":"ese no es"}', { status: 403 }), () => ({}));
    expect(r).toMatchObject({ ok: false, codigo: 'codigo' });
    if (!r.ok) expect(porQueNoLaCuenta(r)).toContain('Ese código no es');
  });
});

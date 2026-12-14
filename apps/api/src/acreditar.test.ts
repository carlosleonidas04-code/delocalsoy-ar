import { describe, expect, it, vi } from 'vitest';
import { acreditarORevertir } from './lib/acreditar.js';

describe('acreditar o revertir (R4/R15)', () => {
  it('no revierte si el sello se escribe', async () => {
    const revertir = vi.fn(async () => undefined);
    const ok = await acreditarORevertir(async () => undefined, revertir);
    expect(ok).toBe(true);
    expect(revertir).not.toHaveBeenCalled();
  });

  it('revierte y no acredita si el sello falla', async () => {
    const revertir = vi.fn(async () => undefined);
    const ok = await acreditarORevertir(async () => {
      throw new Error('sello caído');
    }, revertir);
    expect(ok).toBe(false);
    expect(revertir).toHaveBeenCalledOnce();
  });

  it('sigue sin acreditar si revertir también falla', async () => {
    const ok = await acreditarORevertir(
      async () => {
        throw new Error('sello caído');
      },
      async () => {
        throw new Error('no se pudo revertir');
      },
    );
    expect(ok).toBe(false);
  });
});

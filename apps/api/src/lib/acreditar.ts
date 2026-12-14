/**
 * R4/R15: si el sello no se escribe, la fila no queda acreditada.
 * El revertir se traga su propio fallo para no tapar el del sello.
 * No registra el payload: puede no hacer falta y no debe ir a stdout.
 */
export async function acreditarORevertir(
  sellar: () => Promise<void>,
  revertir: () => Promise<unknown>,
): Promise<boolean> {
  try {
    await sellar();
    return true;
  } catch (err) {
    await revertir().catch(() => undefined);
    console.error('[acreditar] sellar:', err instanceof Error ? err.message : String(err));
    return false;
  }
}

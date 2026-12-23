/** Cambio de régimen de soberanía de un nodo y su alerta. WP-2.2: salió de App.tsx sin cambios. */
import type { FederalSovereigntyRecord } from '../data/federatedModel';
import {
  recordCustodianSovereigntyAlertInFirestore,
  type CustodianSovereigntyAlertRecord,
} from './firestoreEthicalStore';

export async function alternarSoberaniaNodo(
  nodeKey: string,
  federalSovereignty: FederalSovereigntyRecord[],
  recargar: () => Promise<void>,
): Promise<CustodianSovereigntyAlertRecord> {
  const currentSov = federalSovereignty.find((s) => s.nodeKey === nodeKey);
  const prevMode = currentSov?.sovereigntyMode ?? 'delegacion_revocable_activa';
  const nextMode =
    prevMode === 'delegacion_revocable_activa' ? 'custodia_local_estricta' : 'delegacion_revocable_activa';

  const res = await fetch(`/api/horizonte3/soberania/${encodeURIComponent(nodeKey)}`, { method: 'PATCH' });
  if (res.ok) await recargar();

  const { record } = await recordCustodianSovereigntyAlertInFirestore({
    nodeKey: nodeKey === 'caucete' || nodeKey === 'iglesia' ? nodeKey : 'capital',
    nodeName: currentSov?.nodeName ?? nodeKey.toUpperCase(),
    previousMode: prevMode,
    nextMode,
    severity: nextMode === 'custodia_local_estricta' ? 'critical' : 'resolved',
    custodianTarget: 'Mesa Tripartita de Custodios (Comunidad · Instituciones · Comercios)',
    summary: `Cambio de régimen en ${currentSov?.nodeName ?? nodeKey}: ${prevMode} → ${nextMode}.`,
  });
  return record;
}

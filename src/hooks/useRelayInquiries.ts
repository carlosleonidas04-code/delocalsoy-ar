import { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { NodoId } from '../../packages/contracts/src/index';
import {
  db,
  diagnoseFirestoreError,
  OperationType,
} from '../lib/firebase';
import { detectPIIViolation } from '../data/territorialCatalog';

export type RelayMotivo =
  | 'consulta_disponibilidad'
  | 'articulacion_institucional'
  | 'visita_territorial'
  | 'pedido_presupuesto_cooperativo';

export interface RelayInquiryDoc {
  id: string;
  nodoId: NodoId;
  targetEntityId: string;
  targetEntityName: string;
  targetKind: 'comercio' | 'cooperativa' | 'taller';
  motivo: RelayMotivo;
  mensaje: string;
  estado: 'enviado' | 'en_canalizacion' | 'respondido';
  createdAtMs: number;
  createdAtIso?: string;
}

export function useRelayInquiries(authReady: boolean, user: User | null) {
  const [rawInquiries, setRawInquiries] = useState<RelayInquiryDoc[]>([]);
  const [relayReadError, setRelayReadError] = useState<string | null>(null);
  const [sendingRelay, setSendingRelay] = useState(false);
  const [fatalPermissionError, setFatalPermissionError] = useState<Error | null>(null);

  if (fatalPermissionError) {
    throw fatalPermissionError;
  }

  // Suscripción acotada sin orderBy compuesto para evitar fallos de índice en Firestore
  useEffect(() => {
    if (!authReady || !user) {
      setRawInquiries([]);
      setRelayReadError(null);
      return;
    }

    const q = query(
      collection(db, 'relay_inquiries'),
      where('ownerId', '==', user.uid),
      limit(20)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows: RelayInquiryDoc[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          const rawTs = d.createdAt as { toDate?: () => Date; toMillis?: () => number } | undefined;
          rows.push({
            id: String(d.id || docSnap.id),
            nodoId: d.nodoId as NodoId,
            targetEntityId: String(d.targetEntityId || ''),
            targetEntityName: String(d.targetEntityName || ''),
            targetKind: d.targetKind as RelayInquiryDoc['targetKind'],
            motivo: d.motivo as RelayMotivo,
            mensaje: String(d.mensaje || ''),
            estado: d.estado as RelayInquiryDoc['estado'],
            createdAtMs: rawTs?.toMillis ? rawTs.toMillis() : 0,
            createdAtIso: rawTs?.toDate ? rawTs.toDate().toISOString().slice(0, 10) : undefined,
          });
        });
        setRawInquiries(rows);
        setRelayReadError(null);
      },
      (err) => {
        const diag = diagnoseFirestoreError(err, OperationType.LIST, 'relay_inquiries');
        setRelayReadError(diag.userMessage);
      }
    );

    return () => unsub();
  }, [authReady, user]);

  const myInquiries = useMemo(
    () => [...rawInquiries].sort((a, b) => b.createdAtMs - a.createdAtMs),
    [rawInquiries]
  );

  const sendRelay = useCallback(
    async (params: {
      nodoId: NodoId;
      targetEntityId: string;
      targetEntityName: string;
      targetKind: 'comercio' | 'cooperativa' | 'taller';
      motivo: RelayMotivo;
      mensaje: string;
    }): Promise<{ type: 'success' | 'error'; text: string }> => {
      if (!user || !user.emailVerified) {
        return {
          type: 'error',
          text: 'Inicia sesión con tu cuenta verificada de Google (botón Acceso Auditor) para enviar consultas trazables sin PII.',
        };
      }

      const cleanMessage = params.mensaje.trim().slice(0, 800);
      if (cleanMessage.length < 5) {
        return {
          type: 'error',
          text: 'Escribe una consulta institucional o productiva de al menos 5 caracteres.',
        };
      }

      const piiViolation = detectPIIViolation(cleanMessage);
      if (piiViolation) {
        return { type: 'error', text: piiViolation };
      }

      const inquiryId = `rly-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setSendingRelay(true);
      try {
        await setDoc(doc(db, 'relay_inquiries', inquiryId), {
          id: inquiryId,
          nodoId: params.nodoId,
          targetEntityId: params.targetEntityId.slice(0, 128),
          targetEntityName: params.targetEntityName.slice(0, 160),
          targetKind: params.targetKind,
          motivo: params.motivo,
          mensaje: cleanMessage,
          estado: 'enviado',
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return {
          type: 'success',
          text: `Consulta canalizada por Relay institucional hacia ${params.targetEntityName} sin exposición de PII.`,
        };
      } catch (err) {
        const diag = diagnoseFirestoreError(
          err,
          OperationType.CREATE,
          `relay_inquiries/${inquiryId}`
        );
        if (diag.isPermissionDenied) {
          setFatalPermissionError(new Error(diag.serialized));
        }
        return { type: 'error', text: diag.userMessage };
      } finally {
        setSendingRelay(false);
      }
    },
    [user]
  );

  const markRelayResponded = useCallback(
    async (inq: RelayInquiryDoc): Promise<string | null> => {
      if (!user) return null;
      try {
        await updateDoc(doc(db, 'relay_inquiries', inq.id), {
          estado: 'respondido',
          updatedAt: serverTimestamp(),
        });
        return null;
      } catch (err) {
        const diag = diagnoseFirestoreError(
          err,
          OperationType.UPDATE,
          `relay_inquiries/${inq.id}`
        );
        if (diag.isPermissionDenied) {
          setFatalPermissionError(new Error(diag.serialized));
        }
        return diag.userMessage;
      }
    },
    [user]
  );

  return {
    myInquiries,
    relayReadError,
    sendingRelay,
    sendRelay,
    markRelayResponded,
  };
}

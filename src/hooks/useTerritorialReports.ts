import { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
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
import {
  CanonicalHonestState,
  normalizeHonestState,
} from '../components/common/HonestStateSignal';
import {
  detectPIIViolation,
  NODOS_ATLAS_META,
} from '../data/territorialCatalog';
import { REPORTES_CIUDADANOS_INICIALES } from '../components/stage-caucete/cauceteData';

export type ReportStatus = 'recibido' | 'en_revision' | 'resuelto' | 'sugerencia_duplicada';
export type ReportCategory =
  | 'Vialidad'
  | 'Alumbrado'
  | 'Accesibilidad'
  | 'Hídrico / Pluvial'
  | 'Espacio Público';

export interface TerritorialReportDoc {
  id: string;
  nodoId: NodoId;
  subnodoId: string;
  subnodoNombre: string;
  titulo: string;
  categoria: ReportCategory;
  descripcion: string;
  justificacionPublica: string;
  estado: ReportStatus;
  estadoHonesto: CanonicalHonestState;
  visibility: 'public' | 'private';
  ownerId: string;
  authorAlias: string;
  createdAtMs: number;
  createdAtIso?: string;
}

function mapReportSnap(docSnap: { id: string; data: () => Record<string, unknown> }): TerritorialReportDoc {
  const d = docSnap.data();
  const rawTs = d.createdAt as { toDate?: () => Date; toMillis?: () => number } | undefined;
  return {
    id: String(d.id || docSnap.id),
    nodoId: d.nodoId as NodoId,
    subnodoId: String(d.subnodoId || ''),
    subnodoNombre: String(d.subnodoNombre || ''),
    titulo: String(d.titulo || ''),
    categoria: d.categoria as ReportCategory,
    descripcion: String(d.descripcion || ''),
    justificacionPublica: String(d.justificacionPublica || ''),
    estado: d.estado as ReportStatus,
    estadoHonesto: normalizeHonestState((d.estadoHonesto as CanonicalHonestState) || 'comunitario'),
    visibility: d.visibility === 'private' ? 'private' : 'public',
    ownerId: String(d.ownerId || ''),
    authorAlias: String(d.authorAlias || 'Auditor territorial'),
    createdAtMs: rawTs?.toMillis ? rawTs.toMillis() : 0,
    createdAtIso: rawTs?.toDate ? rawTs.toDate().toISOString().slice(0, 10) : undefined,
  };
}

export function useTerritorialReports(
  activeNodeId: NodoId,
  authReady: boolean,
  user: User | null
) {
  const [ownReports, setOwnReports] = useState<TerritorialReportDoc[]>([]);
  const [publicReports, setPublicReports] = useState<TerritorialReportDoc[]>([]);
  const [reportReadError, setReportReadError] = useState<string | null>(null);
  const [submittingReport, setSubmittingReport] = useState(false);
  const [updatingReportId, setUpdatingReportId] = useState<string | null>(null);
  const [fatalPermissionError, setFatalPermissionError] = useState<Error | null>(null);

  if (fatalPermissionError) {
    throw fatalPermissionError;
  }

  const refreshPublicReports = useCallback(async () => {
    try {
      const snap = await getDocs(
        query(collection(db, 'territorial_reports'), where('visibility', '==', 'public'), limit(30))
      );
      const list: TerritorialReportDoc[] = [];
      snap.forEach((docSnap) => list.push(mapReportSnap(docSnap)));
      setPublicReports(list);
      setReportReadError(null);
    } catch (err) {
      const diag = diagnoseFirestoreError(err, OperationType.LIST, 'territorial_reports');
      setReportReadError(`${diag.userMessage} Se muestra el registro base local.`);
    }
  }, []);

  // Lectura única de reportes públicos + suscripción acotada únicamente a reportes propios cuando hay sesión
  useEffect(() => {
    if (!authReady) return;
    void refreshPublicReports();

    if (!user) {
      setOwnReports([]);
      return;
    }

    const qOwn = query(
      collection(db, 'territorial_reports'),
      where('ownerId', '==', user.uid),
      limit(25)
    );
    const unsubOwn = onSnapshot(
      qOwn,
      (snap) => {
        const list: TerritorialReportDoc[] = [];
        snap.forEach((docSnap) => list.push(mapReportSnap(docSnap)));
        setOwnReports(list);
        setReportReadError(null);
      },
      (err) => {
        const diag = diagnoseFirestoreError(err, OperationType.LIST, 'territorial_reports');
        setReportReadError(`${diag.userMessage} Se muestra el registro base local.`);
      }
    );

    return () => unsubOwn();
  }, [authReady, user, refreshPublicReports]);

  const combinedNodeReports = useMemo(() => {
    const byId: Record<string, TerritorialReportDoc> = {};
    for (const r of [...publicReports, ...ownReports]) {
      if (r.nodoId === activeNodeId) {
        byId[r.id] = r;
      }
    }
    const seeded: TerritorialReportDoc[] =
      activeNodeId === 'nodo-caucete-este'
        ? REPORTES_CIUDADANOS_INICIALES.map((rep) => ({
            id: rep.id,
            nodoId: 'nodo-caucete-este',
            subnodoId: rep.subnodoId,
            subnodoNombre: rep.subnodoNombre,
            titulo: rep.titulo,
            categoria: rep.categoria,
            descripcion: rep.descripcion,
            justificacionPublica: rep.justificacionPublica,
            estado: rep.estado,
            estadoHonesto: normalizeHonestState(rep.estadoHonesto),
            visibility: 'public',
            ownerId: 'seed-territorial',
            authorAlias: 'Registro CORE-005 Caucete',
            createdAtMs: Date.parse(rep.fechaIso) || 0,
            createdAtIso: rep.fechaIso.slice(0, 10),
          }))
        : [];
    return [...Object.values(byId).sort((a, b) => b.createdAtMs - a.createdAtMs), ...seeded];
  }, [publicReports, ownReports, activeNodeId]);

  const submitReport = useCallback(
    async (params: {
      subnodoId: string;
      subnodoNombre?: string;
      titulo: string;
      categoria: ReportCategory;
      descripcion: string;
      justificacionPublica?: string;
      visibility: 'public' | 'private';
    }): Promise<{ type: 'success' | 'error'; text: string }> => {
      if (!user || !user.emailVerified) {
        return {
          type: 'error',
          text: 'Inicia sesión con tu cuenta verificada de Google (botón Acceso Auditor) para registrar reportes persistentes.',
        };
      }

      const cleanTitle = params.titulo.trim().slice(0, 160);
      const cleanDesc = params.descripcion.trim().slice(0, 1000);
      if (cleanTitle.length < 3 || cleanDesc.length < 5) {
        return {
          type: 'error',
          text: 'Completa un título (mín. 3 caracteres) y una descripción territorial clara (mín. 5 caracteres).',
        };
      }

      const piiError = detectPIIViolation(`${cleanTitle} ${cleanDesc} ${params.justificacionPublica || ''}`);
      if (piiError) {
        return { type: 'error', text: piiError };
      }

      const nodeMeta = NODOS_ATLAS_META[activeNodeId];
      const reportId = `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const authorAlias = (user.displayName || 'Auditor Territorial')
        .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, 'Auditor')
        .slice(0, 80);

      setSubmittingReport(true);
      try {
        await setDoc(doc(db, 'territorial_reports', reportId), {
          id: reportId,
          nodoId: activeNodeId,
          subnodoId: (params.subnodoId || activeNodeId).slice(0, 128),
          subnodoNombre: (params.subnodoNombre || nodeMeta.nombreCorto).slice(0, 160),
          titulo: cleanTitle,
          categoria: params.categoria,
          descripcion: cleanDesc,
          justificacionPublica: (
            params.justificacionPublica?.trim() ||
            'Registrado por auditoría vecinal/institucional; pendiente de inspección en campo.'
          ).slice(0, 600),
          estado: 'recibido',
          estadoHonesto: 'comunitario',
          visibility: params.visibility,
          ownerId: user.uid,
          authorAlias,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        if (params.visibility === 'public') {
          void refreshPublicReports();
        }
        return {
          type: 'success',
          text: 'Reporte territorial registrado con trazabilidad en Firestore.',
        };
      } catch (err) {
        const diag = diagnoseFirestoreError(
          err,
          OperationType.CREATE,
          `territorial_reports/${reportId}`
        );
        if (diag.isPermissionDenied) {
          setFatalPermissionError(new Error(diag.serialized));
        }
        return { type: 'error', text: diag.userMessage };
      } finally {
        setSubmittingReport(false);
      }
    },
    [activeNodeId, refreshPublicReports, user]
  );

  const advanceReportStatus = useCallback(
    async (
      rep: TerritorialReportDoc,
      nextStatus: ReportStatus
    ): Promise<{ type: 'success' | 'error'; text: string } | null> => {
      if (!user || rep.ownerId !== user.uid) return null;
      setUpdatingReportId(rep.id);
      try {
        await updateDoc(doc(db, 'territorial_reports', rep.id), {
          estado: nextStatus,
          updatedAt: serverTimestamp(),
        });
        if (rep.visibility === 'public') {
          void refreshPublicReports();
        }
        return { type: 'success', text: `Estado actualizado a ${nextStatus}.` };
      } catch (err) {
        const diag = diagnoseFirestoreError(
          err,
          OperationType.UPDATE,
          `territorial_reports/${rep.id}`
        );
        if (diag.isPermissionDenied) {
          setFatalPermissionError(new Error(diag.serialized));
        }
        return { type: 'error', text: diag.userMessage };
      } finally {
        setUpdatingReportId(null);
      }
    },
    [refreshPublicReports, user]
  );

  return {
    combinedNodeReports,
    reportReadError,
    submittingReport,
    updatingReportId,
    submitReport,
    advanceReportStatus,
    refreshPublicReports,
  };
}

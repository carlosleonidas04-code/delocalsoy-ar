import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  AuditoriaTemporalEspacial,
  CategoriaEspacial,
  EstadoHonesto,
  NodoId,
  PuntoEspacialMuestreo,
  TrayectoriaEvolutiva,
  computeAuditSha256,
  normalizeNodoId,
  sanitizeId,
  timestampToIso,
} from '../components/streetview-lab/streetViewLabData';
import {
  db,
  diagnoseFirestoreError,
  OperationType,
} from '../lib/firebase';

export function useStreetViewAudits(authReady: boolean, user: User | null) {
  const [cloudPoints, setCloudPoints] = useState<PuntoEspacialMuestreo[]>([]);
  const [cloudAudits, setCloudAudits] = useState<AuditoriaTemporalEspacial[]>([]);
  const [loadingAudits, setLoadingAudits] = useState(false);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [savingCloud, setSavingCloud] = useState(false);
  const [fatalPermissionError, setFatalPermissionError] = useState<Error | null>(null);
  const loadedForIdentityRef = useRef<string | null>(null);

  if (fatalPermissionError) {
    throw fatalPermissionError;
  }

  const loadCloudData = useCallback(
    async (forceRefresh = false) => {
      if (!authReady) return;
      const identityKey = user?.uid || 'anon';
      if (!forceRefresh && loadedForIdentityRef.current === identityKey) {
        return;
      }

      setLoadingAudits(true);
      setCloudError(null);
      try {
        const uid = user?.uid;

        const pointQueries = [
          getDocs(
            query(
              collection(db, 'spatial_points'),
              where('privacidadNivel', '==', 'PUBLICO'),
              limit(35)
            )
          ),
        ];
        if (uid) {
          pointQueries.push(
            getDocs(
              query(collection(db, 'spatial_points'), where('ownerId', '==', uid), limit(35))
            )
          );
        }

        const pointSnapshots = await Promise.all(pointQueries);
        const loadedPointsMap: Record<string, PuntoEspacialMuestreo> = {};
        pointSnapshots.forEach((snap) => {
          snap.docs.forEach((d) => {
            const data = d.data();
            loadedPointsMap[d.id] = {
              id: d.id,
              nodoId: normalizeNodoId(String(data.nodoId || 'nodo-capital-san-juan')),
              subnodoId: String(data.subnodoId || 'custom'),
              subnodoNombre: String(data.subnodoId || 'Relevamiento en nube'),
              nombre: String(data.nombre || d.id),
              categoria: (data.categoria as CategoriaEspacial) || 'espacio-publico',
              direccion: String(data.direccion || ''),
              lat: Number(data.lat),
              lng: Number(data.lng),
              srid: 4326,
              estadoHonesto: (data.estadoHonesto as EstadoHonesto) || 'comunitario',
              privacidadNivel: data.privacidadNivel || 'PUBLICO',
              fromFirestore: true,
              ownerId: String(data.ownerId || ''),
            };
          });
        });
        setCloudPoints(Object.values(loadedPointsMap));

        const auditQueries = [
          getDocs(
            query(
              collection(db, 'spatial_audits'),
              where('visibility', '==', 'public'),
              limit(25)
            )
          ),
        ];
        if (uid) {
          auditQueries.push(
            getDocs(
              query(collection(db, 'spatial_audits'), where('ownerId', '==', uid), limit(25))
            )
          );
        }

        const auditSnapshots = await Promise.all(auditQueries);
        const auditsMap: Record<string, AuditoriaTemporalEspacial> = {};
        auditSnapshots.forEach((snap) => {
          snap.docs.forEach((d) => {
            const data = d.data();
            auditsMap[d.id] = {
              id: d.id,
              pointId: String(data.pointId),
              nodoId: normalizeNodoId(String(data.nodoId)),
              pointName: String(data.pointName),
              lat: Number(data.lat),
              lng: Number(data.lng),
              panoId: String(data.panoId),
              captureDate: String(data.captureDate),
              comparisonBasePanoId: data.comparisonBasePanoId
                ? String(data.comparisonBasePanoId)
                : undefined,
              comparisonBaseDate: data.comparisonBaseDate
                ? String(data.comparisonBaseDate)
                : undefined,
              heading: Number(data.heading),
              pitch: Number(data.pitch),
              fov: Number(data.fov),
              scoreFachadasYArbolado: Number(data.scoreFachadasYArbolado),
              scoreDinamicaComercial: Number(data.scoreDinamicaComercial),
              scoreUsoSueloYDensidad: Number(data.scoreUsoSueloYDensidad),
              scoreAccesibilidadYMobiliario: Number(data.scoreAccesibilidadYMobiliario),
              compositeScore: Number(data.compositeScore),
              deltaComposite: Number(data.deltaComposite),
              trajectoryLabel: data.trajectoryLabel as TrayectoriaEvolutiva,
              aiSummary: String(data.aiSummary),
              missionAlignmentNotes: String(data.missionAlignmentNotes),
              alignedPillars: Array.isArray(data.alignedPillars)
                ? data.alignedPillars.map(String)
                : [],
              estadoHonesto: (data.estadoHonesto as EstadoHonesto) || 'comunitario',
              sha256Hash: String(data.sha256Hash),
              ownerId: String(data.ownerId),
              auditorName: String(data.auditorName || 'Auditor'),
              visibility: data.visibility === 'private' ? 'private' : 'public',
              createdAtIso: timestampToIso(data.createdAt),
            };
          });
        });

        const sortedAudits = Object.values(auditsMap).sort((a, b) =>
          (b.createdAtIso || '').localeCompare(a.createdAtIso || '')
        );
        setCloudAudits(sortedAudits);
        loadedForIdentityRef.current = identityKey;
      } catch (err) {
        const diag = diagnoseFirestoreError(err, OperationType.LIST, 'spatial_audits');
        setCloudError(diag.userMessage);
      } finally {
        setLoadingAudits(false);
      }
    },
    [authReady, user?.uid]
  );

  useEffect(() => {
    void loadCloudData(false);
  }, [loadCloudData]);

  const saveAudit = useCallback(
    async (params: {
      selectedPoint: PuntoEspacialMuestreo;
      currentNodoId: NodoId;
      panoId: string;
      captureDate: string;
      heading: number;
      pitch: number;
      fov: number;
      hasFieldImage: boolean;
      scores: {
        fachadas: number;
        comercial: number;
        uso: number;
        accesibilidad: number;
        composite: number;
      };
      deltaComposite: number;
      trajectoryLabel: TrayectoriaEvolutiva;
      aiSummary: string;
      missionAlignmentNotes: string;
      alignedPillars: string[];
      estadoHonesto: EstadoHonesto;
      visibility: 'public' | 'private';
      comparisonBasePanoId?: string;
      comparisonBaseDate?: string;
    }): Promise<{ type: 'ok' | 'err'; msg: string }> => {
      if (!user) {
        return {
          type: 'err',
          msg: 'Inicia sesión con Google para firmar y guardar auditorías en la nube.',
        };
      }
      if (!user.emailVerified) {
        return {
          type: 'err',
          msg: 'Tu cuenta Google requiere correo verificado para escribir auditorías.',
        };
      }

      setSavingCloud(true);
      try {
        const pointId = sanitizeId(params.selectedPoint.id);
        const auditId = sanitizeId(`aud-${pointId}-${Date.now()}`);
        const effectivePanoId = (params.panoId || `field-${Date.now()}`).slice(0, 120);
        const effectiveCaptureDate = (
          params.hasFieldImage
            ? new Date().toISOString().slice(0, 7)
            : params.captureDate || '2026'
        ).slice(0, 30);

        const sha256Hash = await computeAuditSha256({
          auditId,
          pointId,
          nodoId: params.currentNodoId,
          lat: params.selectedPoint.lat,
          lng: params.selectedPoint.lng,
          panoId: effectivePanoId,
          captureDate: effectiveCaptureDate,
          heading: params.heading,
          scores: params.scores,
          estadoHonesto: params.estadoHonesto,
          uid: user.uid,
        });

        const batch = writeBatch(db);
        const pointRef = doc(db, 'spatial_points', pointId);
        const pointSnap = await getDoc(pointRef);

        if (!pointSnap.exists()) {
          batch.set(pointRef, {
            id: pointId,
            nodoId: params.currentNodoId,
            subnodoId: params.selectedPoint.subnodoId.slice(0, 120),
            nombre: params.selectedPoint.nombre.slice(0, 155),
            categoria: params.selectedPoint.categoria,
            direccion: params.selectedPoint.direccion.slice(0, 195),
            lat: params.selectedPoint.lat,
            lng: params.selectedPoint.lng,
            srid: 4326,
            estadoHonesto: params.estadoHonesto,
            privacidadNivel: 'PUBLICO',
            ownerId: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        const auditPayload: Record<string, unknown> = {
          id: auditId,
          pointId,
          nodoId: params.currentNodoId,
          pointName: params.selectedPoint.nombre.slice(0, 155),
          lat: params.selectedPoint.lat,
          lng: params.selectedPoint.lng,
          panoId: effectivePanoId,
          captureDate: effectiveCaptureDate,
          heading: Math.max(0, Math.min(360, params.heading)),
          pitch: Math.max(-90, Math.min(90, params.pitch)),
          fov: Math.max(10, Math.min(120, params.fov)),
          scoreFachadasYArbolado: params.scores.fachadas,
          scoreDinamicaComercial: params.scores.comercial,
          scoreUsoSueloYDensidad: params.scores.uso,
          scoreAccesibilidadYMobiliario: params.scores.accesibilidad,
          compositeScore: params.scores.composite,
          deltaComposite: params.deltaComposite,
          trajectoryLabel: params.trajectoryLabel,
          aiSummary: params.aiSummary.slice(0, 1990),
          missionAlignmentNotes: params.missionAlignmentNotes.slice(0, 990),
          alignedPillars: (
            params.alignedPillars.length > 0 ? params.alignedPillars : ['Soberanía Territorial']
          )
            .slice(0, 6)
            .map((p) => String(p).slice(0, 115)),
          estadoHonesto: params.estadoHonesto,
          sha256Hash,
          ownerId: user.uid,
          auditorName: (user.displayName || 'Auditor Territorial').slice(0, 115),
          visibility: params.visibility,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        if (params.comparisonBasePanoId) {
          auditPayload.comparisonBasePanoId = params.comparisonBasePanoId.slice(0, 120);
        }
        if (params.comparisonBaseDate) {
          auditPayload.comparisonBaseDate = params.comparisonBaseDate.slice(0, 30);
        }

        batch.set(doc(db, 'spatial_audits', auditId), auditPayload);
        await batch.commit();

        await loadCloudData(true);
        return {
          type: 'ok',
          msg: `Auditoría guardada en Firestore con firma SHA-256 ${sha256Hash.slice(0, 12)}...`,
        };
      } catch (err) {
        const diag = diagnoseFirestoreError(err, OperationType.WRITE, 'spatial_audits');
        if (diag.isPermissionDenied) {
          setFatalPermissionError(new Error(diag.serialized));
        }
        return { type: 'err', msg: diag.userMessage };
      } finally {
        setSavingCloud(false);
      }
    },
    [loadCloudData, user]
  );

  const toggleAuditHonestState = useCallback(
    async (audit: AuditoriaTemporalEspacial, nextState: EstadoHonesto): Promise<string | null> => {
      if (!user || audit.ownerId !== user.uid) return null;
      try {
        const nextHash = await computeAuditSha256({
          auditId: audit.id,
          pointId: audit.pointId,
          compositeScore: audit.compositeScore,
          estadoHonesto: nextState,
          updatedBy: user.uid,
        });
        await updateDoc(doc(db, 'spatial_audits', audit.id), {
          estadoHonesto: nextState,
          sha256Hash: nextHash,
          updatedAt: serverTimestamp(),
        });
        await loadCloudData(true);
        return null;
      } catch (err) {
        const diag = diagnoseFirestoreError(
          err,
          OperationType.UPDATE,
          `spatial_audits/${audit.id}`
        );
        if (diag.isPermissionDenied) {
          setFatalPermissionError(new Error(diag.serialized));
        }
        return diag.userMessage;
      }
    },
    [loadCloudData, user]
  );

  const deleteAudit = useCallback(
    async (audit: AuditoriaTemporalEspacial): Promise<string | null> => {
      if (!user || audit.ownerId !== user.uid) return null;
      try {
        await deleteDoc(doc(db, 'spatial_audits', audit.id));
        await loadCloudData(true);
        return null;
      } catch (err) {
        const diag = diagnoseFirestoreError(
          err,
          OperationType.DELETE,
          `spatial_audits/${audit.id}`
        );
        if (diag.isPermissionDenied) {
          setFatalPermissionError(new Error(diag.serialized));
        }
        return diag.userMessage;
      }
    },
    [loadCloudData, user]
  );

  return {
    cloudPoints,
    cloudAudits,
    loadingAudits,
    cloudError,
    savingCloud,
    loadCloudData,
    saveAudit,
    toggleAuditHonestState,
    deleteAudit,
  };
}

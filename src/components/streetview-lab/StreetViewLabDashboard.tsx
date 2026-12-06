import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  writeBatch,
  query,
  where,
  limit,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import {
  Camera,
  Sparkles,
  GitCompare,
  Save,
  Download,
  Trash2,
  LogIn,
  LogOut,
  Upload,
  CheckCircle2,
  AlertCircle,
  Shield,
  TrendingUp,
  TrendingDown,
  Minus,
  Compass,
  FileJson,
  Lock,
  Globe,
  RefreshCw,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { useFirebaseAuth } from '../common/FirebaseContext';
import { HONEST_EPISTEMIC_STATES_PALETTE } from '../../../packages/contracts/src/index';
import {
  NodoId,
  CategoriaEspacial,
  EstadoHonesto,
  PuntoEspacialMuestreo,
  AuditoriaTemporalEspacial,
  ResultadoEvaluacionIA,
  ResultadoComparacionTemporal,
  TrayectoriaEvolutiva,
  DELOCALSOY_ESTRATEGIA,
  PUNTOS_SEMILLA_TERRITORIALES,
  getNodoMeta,
  computeAuditSha256,
  buildAuditsGeoJSON,
} from './streetViewLabData';
import { StreetViewMapAndPano, StreetViewCameraState } from './StreetViewMapAndPano';

interface StreetViewLabDashboardProps {
  activeNodeId: string;
  onChangeNode: (nodoId: NodoId) => void;
}

function normalizeNodoId(id: string): NodoId {
  if (
    id === 'nodo-capital-san-juan' ||
    id === 'nodo-caucete-este' ||
    id === 'nodo-valle-de-iglesia'
  ) {
    return id;
  }
  return 'nodo-capital-san-juan';
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120) || 'punto-sv';
}

function timestampToIso(val: unknown): string | undefined {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return undefined;
}

export const StreetViewLabDashboard: React.FC<StreetViewLabDashboardProps> = ({
  activeNodeId,
  onChangeNode,
}) => {
  const currentNodoId = normalizeNodoId(activeNodeId);
  const nodoMeta = getNodoMeta(currentNodoId);
  const { user, authReady, authError, signingIn, signInWithGoogle, signOutUser } =
    useFirebaseAuth();

  // Puntos de muestreo (semilla + puntos guardados en nube)
  const [cloudPoints, setCloudPoints] = useState<PuntoEspacialMuestreo[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<'all' | CategoriaEspacial>('all');
  const [customPoints, setCustomPoints] = useState<PuntoEspacialMuestreo[]>([]);

  const allNodePoints = useMemo(() => {
    const byId: Record<string, PuntoEspacialMuestreo> = {};
    PUNTOS_SEMILLA_TERRITORIALES.forEach((p) => {
      if (p.nodoId === currentNodoId) byId[p.id] = p;
    });
    cloudPoints.forEach((p) => {
      if (p.nodoId === currentNodoId) byId[p.id] = p;
    });
    customPoints.forEach((p) => {
      if (p.nodoId === currentNodoId) byId[p.id] = p;
    });
    return Object.values(byId);
  }, [currentNodoId, cloudPoints, customPoints]);

  const filteredPoints = useMemo(() => {
    if (categoryFilter === 'all') return allNodePoints;
    return allNodePoints.filter((p) => p.categoria === categoryFilter);
  }, [allNodePoints, categoryFilter]);

  const [selectedPoint, setSelectedPoint] = useState<PuntoEspacialMuestreo>(
    () =>
      PUNTOS_SEMILLA_TERRITORIALES.find((p) => p.nodoId === currentNodoId) ||
      PUNTOS_SEMILLA_TERRITORIALES[0]
  );

  // Sincronizar punto seleccionado al cambiar de nodo
  useEffect(() => {
    const firstForNode =
      allNodePoints[0] ||
      PUNTOS_SEMILLA_TERRITORIALES.find((p) => p.nodoId === currentNodoId) ||
      PUNTOS_SEMILLA_TERRITORIALES[0];
    setSelectedPoint((prev) => (prev.nodoId === currentNodoId ? prev : firstForNode));
    setActiveEpochPanoId(null);
    setEvalResult(null);
    setCompareResult(null);
    setAnalysisError(null);
  }, [currentNodoId, allNodePoints]);

  // Estado de cámara Street View y épocas históricas
  const [activeEpochPanoId, setActiveEpochPanoId] = useState<string | null>(null);
  const [cameraState, setCameraState] = useState<StreetViewCameraState>({
    panoId: '',
    captureDate: '',
    heading: selectedPoint.defaultHeading ?? 0,
    pitch: 0,
    fov: 90,
    description: selectedPoint.nombre,
    availableEpochs: [],
    hasCoverage: true,
  });

  // Modo de análisis (puntual vs comparativo temporal T0 -> T1)
  const [analysisMode, setAnalysisMode] = useState<'evaluate' | 'compare'>('evaluate');
  const [baseEpochPanoId, setBaseEpochPanoId] = useState<string>('');
  const [baseEpochDate, setBaseEpochDate] = useState<string>('');
  const [fieldImageDataUrl, setFieldImageDataUrl] = useState<string | null>(null);
  const [fieldImageName, setFieldImageName] = useState<string>('');

  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [evalResult, setEvalResult] = useState<ResultadoEvaluacionIA | null>(null);
  const [compareResult, setCompareResult] = useState<ResultadoComparacionTemporal | null>(null);

  // Campos de revisión del auditor antes de persistir en Firestore
  const [draftHonestState, setDraftHonestState] = useState<EstadoHonesto>('comunitario');
  const [draftMissionNotes, setDraftMissionNotes] = useState<string>('');
  const [draftVisibility, setDraftVisibility] = useState<'public' | 'private'>('public');
  const [savingCloud, setSavingCloud] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(
    null
  );

  // Historial en la nube (Firestore)
  const [cloudAudits, setCloudAudits] = useState<AuditoriaTemporalEspacial[]>([]);
  const [loadingAudits, setLoadingAudits] = useState(false);
  const [auditFilterScope, setAuditFilterScope] = useState<'point' | 'node' | 'all'>('node');

  // Auto-seleccionar época base T0 si hay al menos 2 épocas disponibles
  useEffect(() => {
    if (cameraState.availableEpochs.length >= 2) {
      const oldest = cameraState.availableEpochs[0];
      setBaseEpochPanoId((prev) => prev || oldest.panoId);
      setBaseEpochDate((prev) => prev || oldest.dateCode);
    } else if (cameraState.availableEpochs.length === 1) {
      setBaseEpochPanoId(cameraState.availableEpochs[0].panoId);
      setBaseEpochDate(cameraState.availableEpochs[0].dateCode);
    } else {
      setBaseEpochPanoId('');
      setBaseEpochDate('');
    }
  }, [cameraState.availableEpochs]);

  const loadCloudData = useCallback(async () => {
    if (!authReady) return;
    setLoadingAudits(true);
    try {
      const uid = user?.uid;

      // Cargar puntos espaciales públicos + propios del usuario
      const pointQueries = [
        getDocs(
          query(
            collection(db, 'spatial_points'),
            where('privacidadNivel', '==', 'PUBLICO'),
            limit(50)
          )
        ),
      ];
      if (uid) {
        pointQueries.push(
          getDocs(
            query(collection(db, 'spatial_points'), where('ownerId', '==', uid), limit(50))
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

      // Cargar auditorías temporales públicas + propias del usuario
      const auditQueries = [
        getDocs(
          query(
            collection(db, 'spatial_audits'),
            where('visibility', '==', 'public'),
            limit(30)
          )
        ),
      ];
      if (uid) {
        auditQueries.push(
          getDocs(
            query(collection(db, 'spatial_audits'), where('ownerId', '==', uid), limit(30))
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
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'spatial_audits');
    } finally {
      setLoadingAudits(false);
    }
  }, [authReady, user?.uid]);

  useEffect(() => {
    void loadCloudData();
  }, [loadCloudData]);

  const handleSelectPoint = useCallback((pt: PuntoEspacialMuestreo) => {
    setSelectedPoint(pt);
    setActiveEpochPanoId(null);
    setCameraState((prev) => ({
      ...prev,
      heading: pt.defaultHeading ?? 0,
      pitch: 0,
      fov: 90,
      availableEpochs: [],
    }));
    setEvalResult(null);
    setCompareResult(null);
    setAnalysisError(null);
    setSaveFeedback(null);
  }, []);

  const handleCreateCustomPoint = useCallback(
    (lat: number, lng: number, label?: string, address?: string) => {
      const id = sanitizeId(`sv-custom-${Date.now()}`);
      const newPoint: PuntoEspacialMuestreo = {
        id,
        nodoId: currentNodoId,
        subnodoId: 'relevo-mapa',
        subnodoNombre: 'Muestreo directo sobre mapa',
        nombre: (label || `Punto Territorial (${lat.toFixed(4)}, ${lng.toFixed(4)})`).slice(0, 150),
        categoria: 'espacio-publico',
        direccion: (address || `WGS-84 ${lat.toFixed(5)}, ${lng.toFixed(5)}`).slice(0, 190),
        lat,
        lng,
        srid: 4326,
        estadoHonesto: 'pendiente',
        privacidadNivel: 'PUBLICO',
        defaultHeading: cameraState.heading,
      };
      setCustomPoints((prev) => [newPoint, ...prev]);
      handleSelectPoint(newPoint);
    },
    [currentNodoId, cameraState.heading, handleSelectPoint]
  );

  const handleCameraUpdate = useCallback((next: Partial<StreetViewCameraState>) => {
    setCameraState((prev) => ({ ...prev, ...next }));
  }, []);

  const handleSelectEpochPano = useCallback((panoId: string, dateCode: string) => {
    setActiveEpochPanoId(panoId);
    setCameraState((prev) => ({ ...prev, panoId, captureDate: dateCode }));
  }, []);

  const handleFieldPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setAnalysisError('La fotografía de campo no debe superar los 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFieldImageDataUrl(reader.result);
        setFieldImageName(file.name);
        setAnalysisError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  // Auditorías previas de este mismo punto para calcular delta automático si Street View tiene 1 sola fecha
  const previousAuditForPoint = useMemo(
    () => cloudAudits.find((a) => a.pointId === selectedPoint.id) || null,
    [cloudAudits, selectedPoint.id]
  );

  const handleRunAnalysis = async () => {
    setAnalyzing(true);
    setAnalysisError(null);
    setSaveFeedback(null);

    try {
      if (analysisMode === 'evaluate') {
        const res = await fetch('/api/spatial-analysis/evaluate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pointName: selectedPoint.nombre,
            nodoNombre: nodoMeta.nombre,
            subnodoNombre: selectedPoint.subnodoNombre,
            categoria: selectedPoint.categoria,
            lat: selectedPoint.lat,
            lng: selectedPoint.lng,
            panoId: cameraState.panoId || undefined,
            captureDate: cameraState.captureDate || undefined,
            heading: cameraState.heading,
            pitch: cameraState.pitch,
            fov: cameraState.fov,
            fieldImageDataUrl: fieldImageDataUrl || undefined,
          }),
        });

        const data = await res.json();
        if (res.status === 429 || data.code === 'RESOURCE_EXHAUSTED') {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        if (!res.ok) {
          throw new Error(data.error || 'No se pudo completar la evaluación espacial.');
        }

        setEvalResult(data as ResultadoEvaluacionIA);
        setCompareResult(null);
        setDraftMissionNotes((data.missionAlignmentNotes || '').slice(0, 1000));
        setDraftHonestState(fieldImageDataUrl ? 'comunitario' : 'sintetico');
      } else {
        const res = await fetch('/api/spatial-analysis/compare', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pointName: selectedPoint.nombre,
            nodoNombre: nodoMeta.nombre,
            subnodoNombre: selectedPoint.subnodoNombre,
            categoria: selectedPoint.categoria,
            lat: selectedPoint.lat,
            lng: selectedPoint.lng,
            basePanoId: baseEpochPanoId || undefined,
            baseDate: baseEpochDate || 'Época base T0',
            baseHeading: cameraState.heading,
            recentPanoId: cameraState.panoId || undefined,
            recentDate: cameraState.captureDate || 'Época reciente T1',
            recentHeading: cameraState.heading,
            pitch: cameraState.pitch,
            fov: cameraState.fov,
            fieldImageDataUrl: fieldImageDataUrl || undefined,
          }),
        });

        const data = await res.json();
        if (res.status === 429 || data.code === 'RESOURCE_EXHAUSTED') {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        if (!res.ok) {
          throw new Error(data.error || 'No se pudo completar la comparación temporal.');
        }

        setCompareResult(data as ResultadoComparacionTemporal);
        setEvalResult(null);
        setDraftMissionNotes((data.missionAlignmentNotes || '').slice(0, 1000));
        setDraftHonestState(fieldImageDataUrl ? 'comunitario' : 'validado');
      }
    } catch (err: unknown) {
      setAnalysisError(
        err instanceof Error ? err.message : 'Error ejecutando el análisis espacial.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSaveToCloud = async () => {
    if (!user) {
      setSaveFeedback({
        type: 'err',
        msg: 'Inicia sesión con Google para firmar y guardar auditorías en la nube.',
      });
      return;
    }
    if (!user.emailVerified) {
      setSaveFeedback({
        type: 'err',
        msg: 'Tu cuenta Google requiere correo verificado para escribir auditorías.',
      });
      return;
    }
    if (!evalResult && !compareResult) return;

    setSavingCloud(true);
    setSaveFeedback(null);

    try {
      const pointId = sanitizeId(selectedPoint.id);
      const auditId = sanitizeId(`aud-${pointId}-${Date.now()}`);

      const scores = evalResult
        ? {
            fachadas: Math.round(evalResult.scoreFachadasYArbolado),
            comercial: Math.round(evalResult.scoreDinamicaComercial),
            uso: Math.round(evalResult.scoreUsoSueloYDensidad),
            accesibilidad: Math.round(evalResult.scoreAccesibilidadYMobiliario),
            composite: Math.round(evalResult.compositeScore),
          }
        : {
            fachadas: Math.round(compareResult!.scoresT1.fachadasYArbolado),
            comercial: Math.round(compareResult!.scoresT1.dinamicaComercial),
            uso: Math.round(compareResult!.scoresT1.usoSueloYDensidad),
            accesibilidad: Math.round(compareResult!.scoresT1.accesibilidadYMobiliario),
            composite: Math.round(compareResult!.compositeT1),
          };

      const deltaComposite = compareResult
        ? Math.round(compareResult.deltaComposite)
        : previousAuditForPoint
        ? scores.composite - previousAuditForPoint.compositeScore
        : 0;

      const trajectoryLabel: TrayectoriaEvolutiva = compareResult
        ? compareResult.trajectoryLabel
        : previousAuditForPoint
        ? deltaComposite >= 5
          ? 'Mejora progresiva'
          : deltaComposite <= -5
          ? 'Alerta de deterioro'
          : 'Estabilidad'
        : 'Línea base inicial';

      const aiSummary = (
        evalResult ? evalResult.aiSummary : compareResult!.aiSummary
      ).slice(0, 1990);
      const missionAlignmentNotes = (
        draftMissionNotes ||
        (evalResult ? evalResult.missionAlignmentNotes : compareResult!.missionAlignmentNotes)
      ).slice(0, 990);

      const rawPillars = evalResult ? evalResult.alignedPillars : compareResult!.alignedPillars;
      const alignedPillars = (rawPillars.length > 0 ? rawPillars : ['Soberanía Territorial'])
        .slice(0, 6)
        .map((p) => String(p).slice(0, 115));

      const effectivePanoId = (cameraState.panoId || `field-${Date.now()}`).slice(0, 120);
      const effectiveCaptureDate = (
        fieldImageDataUrl ? new Date().toISOString().slice(0, 7) : cameraState.captureDate || '2026'
      ).slice(0, 30);

      const sha256Hash = await computeAuditSha256({
        auditId,
        pointId,
        nodoId: currentNodoId,
        lat: selectedPoint.lat,
        lng: selectedPoint.lng,
        panoId: effectivePanoId,
        captureDate: effectiveCaptureDate,
        heading: cameraState.heading,
        scores,
        estadoHonesto: draftHonestState,
        uid: user.uid,
      });

      const batch = writeBatch(db);
      const pointRef = doc(db, 'spatial_points', pointId);
      const pointSnap = await getDoc(pointRef);

      if (!pointSnap.exists()) {
        batch.set(pointRef, {
          id: pointId,
          nodoId: currentNodoId,
          subnodoId: selectedPoint.subnodoId.slice(0, 120),
          nombre: selectedPoint.nombre.slice(0, 155),
          categoria: selectedPoint.categoria,
          direccion: selectedPoint.direccion.slice(0, 195),
          lat: selectedPoint.lat,
          lng: selectedPoint.lng,
          srid: 4326,
          estadoHonesto: draftHonestState,
          privacidadNivel: 'PUBLICO',
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      const auditPayload: Record<string, unknown> = {
        id: auditId,
        pointId,
        nodoId: currentNodoId,
        pointName: selectedPoint.nombre.slice(0, 155),
        lat: selectedPoint.lat,
        lng: selectedPoint.lng,
        panoId: effectivePanoId,
        captureDate: effectiveCaptureDate,
        heading: Math.max(0, Math.min(360, cameraState.heading)),
        pitch: Math.max(-90, Math.min(90, cameraState.pitch)),
        fov: Math.max(10, Math.min(120, cameraState.fov)),
        scoreFachadasYArbolado: scores.fachadas,
        scoreDinamicaComercial: scores.comercial,
        scoreUsoSueloYDensidad: scores.uso,
        scoreAccesibilidadYMobiliario: scores.accesibilidad,
        compositeScore: scores.composite,
        deltaComposite,
        trajectoryLabel,
        aiSummary,
        missionAlignmentNotes,
        alignedPillars,
        estadoHonesto: draftHonestState,
        sha256Hash,
        ownerId: user.uid,
        auditorName: (user.displayName || 'Auditor Territorial').slice(0, 115),
        visibility: draftVisibility,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (compareResult && baseEpochPanoId) {
        auditPayload.comparisonBasePanoId = baseEpochPanoId.slice(0, 120);
      }
      if (compareResult && baseEpochDate) {
        auditPayload.comparisonBaseDate = baseEpochDate.slice(0, 30);
      }

      const auditRef = doc(db, 'spatial_audits', auditId);
      batch.set(auditRef, auditPayload);

      await batch.commit();

      setSaveFeedback({
        type: 'ok',
        msg: `Auditoría guardada en Firestore con firma SHA-256 ${sha256Hash.slice(0, 12)}...`,
      });
      await loadCloudData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'spatial_audits');
    } finally {
      setSavingCloud(false);
    }
  };

  const handleToggleAuditHonestState = async (
    audit: AuditoriaTemporalEspacial,
    nextState: EstadoHonesto
  ) => {
    if (!user || audit.ownerId !== user.uid) return;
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
      await loadCloudData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `spatial_audits/${audit.id}`);
    }
  };

  const handleDeleteAudit = async (audit: AuditoriaTemporalEspacial) => {
    if (!user || audit.ownerId !== user.uid) return;
    try {
      await deleteDoc(doc(db, 'spatial_audits', audit.id));
      await loadCloudData();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `spatial_audits/${audit.id}`);
    }
  };

  const handleLoadAuditIntoViewer = (audit: AuditoriaTemporalEspacial) => {
    if (audit.nodoId !== currentNodoId) {
      onChangeNode(audit.nodoId);
    }
    const existingPt =
      allNodePoints.find((p) => p.id === audit.pointId) || {
        id: audit.pointId,
        nodoId: audit.nodoId,
        subnodoId: 'relevo-nube',
        subnodoNombre: 'Auditoría recuperada de la nube',
        nombre: audit.pointName,
        categoria: 'espacio-publico' as const,
        direccion: `WGS-84 ${audit.lat.toFixed(5)}, ${audit.lng.toFixed(5)}`,
        lat: audit.lat,
        lng: audit.lng,
        srid: 4326 as const,
        estadoHonesto: audit.estadoHonesto,
        privacidadNivel: 'PUBLICO' as const,
        defaultHeading: audit.heading,
      };
    setSelectedPoint(existingPt);
    setActiveEpochPanoId(audit.panoId.startsWith('field-') ? null : audit.panoId);
    setCameraState((prev) => ({
      ...prev,
      heading: audit.heading,
      pitch: audit.pitch,
      fov: audit.fov,
      captureDate: audit.captureDate,
    }));
  };

  const displayedAudits = useMemo(() => {
    if (auditFilterScope === 'point') {
      return cloudAudits.filter((a) => a.pointId === selectedPoint.id);
    }
    if (auditFilterScope === 'node') {
      return cloudAudits.filter((a) => a.nodoId === currentNodoId);
    }
    return cloudAudits;
  }, [cloudAudits, auditFilterScope, selectedPoint.id, currentNodoId]);

  const triggerDownloadGeoJSON = () => {
    const geojson = buildAuditsGeoJSON(displayedAudits);
    const blob = new Blob([JSON.stringify(geojson, null, 2)], {
      type: 'application/geo+json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `delocalsoy-streetview-${currentNodoId}.geojson`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const activeDimensions = evalResult
    ? [
        {
          key: 'fachadas',
          label: 'Fachadas, arbolado urbano y veredas',
          score: evalResult.scoreFachadasYArbolado,
          delta: null as number | null,
          note: evalResult.observacionesDimensiones.fachadasYArbolado,
        },
        {
          key: 'comercial',
          label: 'Dinámica comercial, carteles y frentes',
          score: evalResult.scoreDinamicaComercial,
          delta: null as number | null,
          note: evalResult.observacionesDimensiones.dinamicaComercial,
        },
        {
          key: 'uso',
          label: 'Uso del suelo, densidad y transformación',
          score: evalResult.scoreUsoSueloYDensidad,
          delta: null as number | null,
          note: evalResult.observacionesDimensiones.usoSueloYDensidad,
        },
        {
          key: 'accesibilidad',
          label: 'Accesibilidad, mobiliario y señalética',
          score: evalResult.scoreAccesibilidadYMobiliario,
          delta: null as number | null,
          note: evalResult.observacionesDimensiones.accesibilidadYMobiliario,
        },
      ]
    : compareResult
    ? [
        {
          key: 'fachadas',
          label: 'Fachadas, arbolado urbano y veredas',
          score: compareResult.scoresT1.fachadasYArbolado,
          delta: compareResult.deltas.fachadasYArbolado,
          note: `T0: ${compareResult.scoresT0.fachadasYArbolado} → T1: ${compareResult.scoresT1.fachadasYArbolado}`,
        },
        {
          key: 'comercial',
          label: 'Dinámica comercial, carteles y frentes',
          score: compareResult.scoresT1.dinamicaComercial,
          delta: compareResult.deltas.dinamicaComercial,
          note: `T0: ${compareResult.scoresT0.dinamicaComercial} → T1: ${compareResult.scoresT1.dinamicaComercial}`,
        },
        {
          key: 'uso',
          label: 'Uso del suelo, densidad y transformación',
          score: compareResult.scoresT1.usoSueloYDensidad,
          delta: compareResult.deltas.usoSueloYDensidad,
          note: `T0: ${compareResult.scoresT0.usoSueloYDensidad} → T1: ${compareResult.scoresT1.usoSueloYDensidad}`,
        },
        {
          key: 'accesibilidad',
          label: 'Accesibilidad, mobiliario y señalética',
          score: compareResult.scoresT1.accesibilidadYMobiliario,
          delta: compareResult.deltas.accesibilidadYMobiliario,
          note: `T0: ${compareResult.scoresT0.accesibilidadYMobiliario} → T1: ${compareResult.scoresT1.accesibilidadYMobiliario}`,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* 1. Cabecera Estratégica: Visión, Misión y Objetivos + Sesión Google */}
      <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-stone-500">
              <span className="font-semibold text-stone-800">{nodoMeta.nombre}</span>
              <span aria-hidden="true">·</span>
              <span>{nodoMeta.region}</span>
              <span aria-hidden="true">·</span>
              <span>SRID 4326</span>
              <span aria-hidden="true">·</span>
              <span>NCAP-R2</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight text-balance">
              Laboratorio de Valoración y Evolución Espacial Street View
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed">
              <strong className="text-stone-900">Visión:</strong> {DELOCALSOY_ESTRATEGIA.vision}{' '}
              <strong className="text-stone-900">Misión:</strong> {DELOCALSOY_ESTRATEGIA.mision}
            </p>
          </div>

          {/* Control de cuenta Firebase Google */}
          <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
            {user ? (
              <div className="flex items-center gap-3 border border-stone-200 rounded-lg px-3 py-2 bg-stone-50">
                <div className="text-left lg:text-right">
                  <p className="text-xs font-semibold text-stone-900 truncate max-w-[180px]">
                    {user.displayName || 'Auditor Territorial'}
                  </p>
                  <p className="text-[11px] font-mono text-emerald-700">
                    Sesión verificada en nube
                  </p>
                </div>
                <button
                  type="button"
                  onClick={signOutUser}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-stone-300 bg-white text-xs font-semibold text-stone-700 hover:bg-stone-100 whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Salir</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={!authReady || signingIn}
                onClick={signInWithGoogle}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 disabled:opacity-60 whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{signingIn ? 'Conectando...' : 'Conectar cuenta Google para guardar'}</span>
              </button>
            )}
            {authError && <p className="text-[11px] text-rose-700">{authError}</p>}
          </div>
        </div>

        {/* 4 Objetivos Estratégicos vinculados a las 4 Dimensiones */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-stone-200">
          {DELOCALSOY_ESTRATEGIA.objetivos.map((obj, idx) => (
            <div key={obj.id} className="space-y-1">
              <p className="text-xs font-mono text-stone-500">
                0{idx + 1}. {obj.titulo}
              </p>
              <p className="text-xs font-semibold text-stone-900">{obj.dimension}</p>
              <p className="text-xs text-stone-600 leading-relaxed">{obj.meta}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Selector de Nodos, Filtro por Categoría e Inventario de Puntos */}
      <section className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg overflow-x-auto">
            {(
              [
                { id: 'nodo-capital-san-juan', label: 'Capital San Juan' },
                { id: 'nodo-caucete-este', label: 'Caucete Este' },
                { id: 'nodo-valle-de-iglesia', label: 'Valle de Iglesia' },
              ] as const
            ).map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => onChangeNode(n.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  currentNodoId === n.id
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {n.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg overflow-x-auto">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'comercio-barrial', label: 'Comercio' },
                { id: 'espacio-publico', label: 'Espacio Público' },
                { id: 'eje-vial', label: 'Eje Vial' },
                { id: 'patrimonio', label: 'Patrimonio' },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  categoryFilter === cat.id
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Lista horizontal / grilla de puntos seleccionables */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredPoints.map((pt) => {
            const isSelected = pt.id === selectedPoint.id;
            const honestMeta = HONEST_EPISTEMIC_STATES_PALETTE[pt.estadoHonesto];
            return (
              <button
                key={pt.id}
                type="button"
                onClick={() => handleSelectPoint(pt)}
                className={`text-left p-3.5 rounded-lg border transition-colors ${
                  isSelected
                    ? 'border-stone-900 bg-stone-50'
                    : 'border-stone-200 bg-white hover:bg-stone-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-stone-500">
                  <span className="truncate">{pt.subnodoNombre}</span>
                  <span className="shrink-0 font-semibold text-stone-700">
                    {honestMeta.glyph} {honestMeta.label.split(' ')[0]}
                  </span>
                </div>
                <p className="text-sm font-bold text-stone-900 mt-1 truncate">{pt.nombre}</p>
                <p className="text-xs text-stone-500 mt-0.5 truncate">{pt.direccion}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Visor Geoespacial Dual: Mapa + Street View 360° */}
      <section className="bg-white border border-stone-200 rounded-xl p-5">
        <StreetViewMapAndPano
          points={filteredPoints}
          selectedPoint={selectedPoint}
          cameraState={cameraState}
          activeEpochPanoId={activeEpochPanoId}
          onSelectPoint={handleSelectPoint}
          onCreateCustomPoint={handleCreateCustomPoint}
          onCameraUpdate={handleCameraUpdate}
          onSelectEpochPano={handleSelectEpochPano}
        />
      </section>

      {/* 4. Estudio de Valoración IA & Evolución Temporal */}
      <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-stone-900">
              Análisis Espacial Multimodal y Evolución Temporal
            </h2>
            <p className="text-xs text-stone-600">
              Evalúa el estado actual o compara dos épocas en el tiempo ({selectedPoint.nombre} ·
              Rumbo {cameraState.heading}°)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg">
              <button
                type="button"
                onClick={() => setAnalysisMode('evaluate')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  analysisMode === 'evaluate'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Evaluación Puntual
              </button>
              <button
                type="button"
                onClick={() => setAnalysisMode('compare')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  analysisMode === 'compare'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Comparativa Temporal T0 → T1
              </button>
            </div>

            <button
              type="button"
              disabled={analyzing}
              onClick={handleRunAnalysis}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 disabled:opacity-60 whitespace-nowrap"
            >
              {analysisMode === 'evaluate' ? (
                <Sparkles className="w-3.5 h-3.5" />
              ) : (
                <GitCompare className="w-3.5 h-3.5" />
              )}
              <span>
                {analyzing
                  ? 'Analizando escena...'
                  : analysisMode === 'evaluate'
                  ? 'Analizar espacio con IA'
                  : 'Comparar evolución T0 → T1'}
              </span>
            </button>
          </div>
        </div>

        {/* Controles de época base T0 (en modo comparativo) y carga opcional de foto de relevo en campo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center bg-stone-50 border border-stone-200 rounded-lg p-4">
          {analysisMode === 'compare' && (
            <div className="lg:col-span-6 space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 block">
                Época base de referencia (T0) para contraste temporal
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {cameraState.availableEpochs.length > 0 ? (
                  <select
                    value={baseEpochPanoId}
                    onChange={(e) => {
                      const chosen = cameraState.availableEpochs.find(
                        (ep) => ep.panoId === e.target.value
                      );
                      setBaseEpochPanoId(e.target.value);
                      setBaseEpochDate(chosen?.dateCode || '');
                    }}
                    className="text-xs font-mono bg-white border border-stone-300 rounded-md px-3 py-2 text-stone-800"
                  >
                    {cameraState.availableEpochs.map((ep) => (
                      <option key={ep.panoId} value={ep.panoId}>
                        {ep.label} ({ep.panoId.slice(0, 10)}...)
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="text-xs text-stone-500 font-mono">
                    Usa una foto de campo abajo como T1 frente al panorama Street View T0.
                  </span>
                )}
                <span className="text-xs font-mono text-stone-500">
                  vs T1: {fieldImageDataUrl ? 'Captura de campo actual' : cameraState.captureDate || 'Actual'}
                </span>
              </div>
            </div>
          )}

          <div
            className={`${
              analysisMode === 'compare' ? 'lg:col-span-6' : 'lg:col-span-12'
            } flex flex-wrap items-center justify-between gap-3`}
          >
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-stone-800">
                Contraste con fotografía de relevo en campo (opcional)
              </p>
              <p className="text-xs text-stone-500">
                Útil en zonas rurales sin cobertura Street View reciente o para validar cambios actuales
                (no se almacena en la nube).
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-stone-300 bg-white text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer whitespace-nowrap">
                <Upload className="w-3.5 h-3.5" />
                <span>{fieldImageName ? fieldImageName.slice(0, 20) : 'Adjuntar foto de campo'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFieldPhotoUpload}
                  className="hidden"
                />
              </label>
              {fieldImageDataUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setFieldImageDataUrl(null);
                    setFieldImageName('');
                  }}
                  className="px-2.5 py-1.5 rounded-md border border-stone-200 text-xs text-stone-600 hover:bg-stone-100"
                >
                  Quitar
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Estado de error */}
        {analysisError && (
          <div className="p-4 rounded-lg border border-rose-200 bg-rose-50 text-xs text-rose-900 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
            <span>{analysisError}</span>
          </div>
        )}

        {/* Estado de carga esqueleto */}
        {analyzing && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 rounded-lg border border-stone-200 bg-stone-100" />
            ))}
          </div>
        )}

        {/* Estado vacío guiado antes de ejecutar análisis */}
        {!analyzing && !evalResult && !compareResult && (
          <div className="py-8 text-center border border-dashed border-stone-300 rounded-lg space-y-2">
            <Camera className="w-6 h-6 text-stone-400 mx-auto" />
            <p className="text-sm font-semibold text-stone-800">
              Orienta la cámara Street View y ejecuta la valoración espacial
            </p>
            <p className="text-xs text-stone-500 max-w-lg mx-auto">
              El modelo analizará fachadas, arbolado, dinámica comercial, uso del suelo y
              accesibilidad para vincular el punto con los objetivos de DELocalSoy.AR.
            </p>
          </div>
        )}

        {/* Resultados de Evaluación o Comparativa Temporal */}
        {!analyzing && (evalResult || compareResult) && (
          <div className="space-y-6">
            {/* Resumen ejecutivo y puntaje compuesto */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 border border-stone-200 rounded-lg p-5 space-y-2 bg-stone-50">
                <span className="text-xs font-mono text-stone-500">
                  Índice de Valoración Espacial
                </span>
                <div className="flex items-baseline gap-3 tabular-nums">
                  <span className="text-4xl font-extrabold text-stone-900">
                    {evalResult ? evalResult.compositeScore : compareResult!.compositeT1}
                  </span>
                  <span className="text-sm font-mono text-stone-500">/ 100</span>
                  {compareResult && (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-mono font-bold ${
                        compareResult.deltaComposite > 0
                          ? 'text-emerald-700'
                          : compareResult.deltaComposite < 0
                          ? 'text-rose-700'
                          : 'text-stone-600'
                      }`}
                    >
                      {compareResult.deltaComposite > 0 ? (
                        <TrendingUp className="w-3.5 h-3.5" />
                      ) : compareResult.deltaComposite < 0 ? (
                        <TrendingDown className="w-3.5 h-3.5" />
                      ) : (
                        <Minus className="w-3.5 h-3.5" />
                      )}
                      {compareResult.deltaComposite > 0
                        ? `+${compareResult.deltaComposite}`
                        : compareResult.deltaComposite}{' '}
                      pts
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-stone-800">
                  {compareResult
                    ? `Trayectoria: ${compareResult.trajectoryLabel}`
                    : previousAuditForPoint
                    ? `Referencia anterior guardada: ${previousAuditForPoint.compositeScore}/100`
                    : 'Línea base inicial del punto'}
                </p>
              </div>

              <div className="lg:col-span-8 space-y-3">
                <div>
                  <h3 className="text-xs font-mono text-stone-500">
                    Diagnóstico Visual Observable
                  </h3>
                  <p className="text-sm text-stone-800 leading-relaxed mt-1">
                    {evalResult ? evalResult.aiSummary : compareResult!.aiSummary}
                  </p>
                </div>

                {compareResult && compareResult.temporalChanges.length > 0 && (
                  <div className="pt-2 border-t border-stone-200">
                    <h4 className="text-xs font-mono text-stone-500 mb-1.5">
                      Cambios detectados entre {baseEpochDate || 'T0'} y{' '}
                      {fieldImageDataUrl ? 'Campo actual' : cameraState.captureDate || 'T1'}
                    </h4>
                    <ul className="space-y-1 text-xs text-stone-700 list-disc pl-4">
                      {compareResult.temporalChanges.map((chg, i) => (
                        <li key={i}>{chg}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* 4 Dimensiones Espaciales */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {activeDimensions.map((dim) => (
                <div
                  key={dim.key}
                  className="border border-stone-200 rounded-lg p-4 space-y-2.5 bg-white"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-stone-800 leading-snug">
                      {dim.label}
                    </p>
                    <span className="text-sm font-mono font-bold text-stone-900 tabular-nums shrink-0">
                      {Math.round(dim.score)}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-stone-900 rounded-full"
                      style={{ width: `${Math.max(0, Math.min(100, dim.score))}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-stone-500 tabular-nums">
                    <span>{dim.delta !== null ? `Δ ${dim.delta >= 0 ? '+' : ''}${dim.delta} pts` : 'Escala 0–100'}</span>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">{dim.note}</p>
                </div>
              ))}
            </div>

            {/* Revisión del Auditor, Alineación Visión/Misión/Objetivos y Guardado en Nube */}
            <div className="border-t border-stone-200 pt-5 space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-6 space-y-1.5">
                  <label className="text-xs font-semibold text-stone-800 block">
                    Vinculación con Visión, Misión y Objetivos de DELocalSoy.AR
                  </label>
                  <textarea
                    rows={3}
                    maxLength={990}
                    value={draftMissionNotes}
                    onChange={(e) => setDraftMissionNotes(e.target.value)}
                    className="w-full text-xs text-stone-800 border border-stone-300 rounded-lg p-3 focus:outline-none focus:border-stone-900"
                  />
                  <p className="text-[11px] font-mono text-stone-500">
                    Pilares vinculados:{' '}
                    {(evalResult
                      ? evalResult.alignedPillars
                      : compareResult!.alignedPillars
                    ).join(' · ')}
                  </p>
                </div>

                <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-stone-800 block">
                      Estado Epistémico (ADR-034)
                    </label>
                    <select
                      value={draftHonestState}
                      onChange={(e) => setDraftHonestState(e.target.value as EstadoHonesto)}
                      className="w-full text-xs bg-white border border-stone-300 rounded-lg px-3 py-2 text-stone-800"
                    >
                      <option value="validado">✓ Acreditado / Terreno</option>
                      <option value="comunitario">◈ Comunitario / Vecinal</option>
                      <option value="sintetico">◇ Sintético / Inferencia IA</option>
                      <option value="pendiente">◐ Pendiente de verificación</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-stone-800 block">
                      Visibilidad en Repositorio Federado
                    </label>
                    <select
                      value={draftVisibility}
                      onChange={(e) =>
                        setDraftVisibility(e.target.value as 'public' | 'private')
                      }
                      className="w-full text-xs bg-white border border-stone-300 rounded-lg px-3 py-2 text-stone-800"
                    >
                      <option value="public">Público (Red DELocalSoy.AR)</option>
                      <option value="private">Privado (Solo mi cuenta)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      disabled={savingCloud}
                      onClick={handleSaveToCloud}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 disabled:opacity-60 whitespace-nowrap"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>
                        {savingCloud
                          ? 'Firmando y guardando...'
                          : 'Firmar SHA-256 y guardar en la nube'}
                      </span>
                    </button>
                    {!user && (
                      <span className="text-[11px] text-stone-500">
                        Requiere iniciar sesión con Google arriba.
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {saveFeedback && (
                <div
                  className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
                    saveFeedback.type === 'ok'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  {saveFeedback.type === 'ok' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                  )}
                  <span>{saveFeedback.msg}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 5. Historial Temporal en la Nube (Firestore) & Exportador GeoJSON SRID 4326 */}
      <section className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-stone-900">
              Registro Temporal en la Nube & Trazabilidad SHA-256
            </h2>
            <p className="text-xs text-stone-500">
              Metadatos de panorama, puntajes de evolución y alineación estratégica almacenados en
              Firestore (sin caché permanente de imágenes de Street View).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg">
              {(
                [
                  { id: 'point', label: 'Este punto' },
                  { id: 'node', label: 'Este nodo' },
                  { id: 'all', label: 'Toda la red' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setAuditFilterScope(f.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    auditFilterScope === f.id
                      ? 'bg-white text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void loadCloudData()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-semibold text-stone-700 hover:bg-stone-50"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Actualizar</span>
            </button>

            <button
              type="button"
              disabled={displayedAudits.length === 0}
              onClick={triggerDownloadGeoJSON}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>GeoJSON SRID 4326</span>
            </button>
          </div>
        </div>

        {loadingAudits ? (
          <div className="space-y-2 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-12 bg-stone-100 rounded-lg border border-stone-200" />
            ))}
          </div>
        ) : displayedAudits.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-stone-300 rounded-lg space-y-2">
            <FileJson className="w-6 h-6 text-stone-400 mx-auto" />
            <p className="text-sm font-semibold text-stone-800">
              Aún no hay auditorías espaciales guardadas para este filtro
            </p>
            <p className="text-xs text-stone-500">
              Ejecuta un análisis arriba y guárdalo con tu cuenta Google para iniciar la serie
              temporal.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-stone-600 font-semibold">
                  <th className="py-2.5 px-3">Espacio / Punto</th>
                  <th className="py-2.5 px-3">Captura · Rumbo</th>
                  <th className="py-2.5 px-3 text-right">Índice</th>
                  <th className="py-2.5 px-3 text-right">Evolución</th>
                  <th className="py-2.5 px-3">Estado · Firma SHA-256</th>
                  <th className="py-2.5 px-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {displayedAudits.map((aud) => {
                  const isOwner = Boolean(user && aud.ownerId === user.uid);
                  const honest = HONEST_EPISTEMIC_STATES_PALETTE[aud.estadoHonesto];
                  return (
                    <tr key={aud.id} className="hover:bg-stone-50/70">
                      <td className="py-3 px-3">
                        <p className="font-semibold text-stone-900">{aud.pointName}</p>
                        <p className="text-[11px] text-stone-500 truncate max-w-xs">
                          {aud.auditorName} ·{' '}
                          {aud.visibility === 'public' ? (
                            <span className="inline-flex items-center gap-1">
                              <Globe className="w-3 h-3 inline" /> Público
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1">
                              <Lock className="w-3 h-3 inline" /> Privado
                            </span>
                          )}
                        </p>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-stone-600 tabular-nums">
                        {aud.captureDate} · {aud.heading}°
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-stone-900 tabular-nums">
                        {aud.compositeScore} / 100
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        <span
                          className={
                            aud.deltaComposite > 0
                              ? 'text-emerald-700 font-semibold'
                              : aud.deltaComposite < 0
                              ? 'text-rose-700 font-semibold'
                              : 'text-stone-600'
                          }
                        >
                          {aud.deltaComposite > 0
                            ? `+${aud.deltaComposite}`
                            : aud.deltaComposite}{' '}
                          · {aud.trajectoryLabel}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2 text-[11px] font-mono">
                          <span className={honest.textClass}>
                            {honest.glyph} {honest.label.split(' ')[0]}
                          </span>
                          <span className="text-stone-400">·</span>
                          <span className="text-stone-500 flex items-center gap-1">
                            <Shield className="w-3 h-3 text-emerald-600" />
                            {aud.sha256Hash.slice(0, 10)}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleLoadAuditIntoViewer(aud)}
                            title="Cargar en visor Street View"
                            className="px-2.5 py-1 rounded border border-stone-200 bg-white text-stone-700 hover:bg-stone-100 font-medium inline-flex items-center gap-1"
                          >
                            <Compass className="w-3 h-3" />
                            <span>Ver</span>
                          </button>
                          {isOwner && aud.estadoHonesto !== 'validado' && (
                            <button
                              type="button"
                              onClick={() =>
                                void handleToggleAuditHonestState(aud, 'validado')
                              }
                              title="Marcar como validado en terreno"
                              className="px-2.5 py-1 rounded border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 font-medium"
                            >
                              Acreditar
                            </button>
                          )}
                          {isOwner && (
                            <button
                              type="button"
                              onClick={() => void handleDeleteAudit(aud)}
                              title="Eliminar auditoría"
                              className="p-1.5 rounded border border-stone-200 text-stone-500 hover:text-rose-700 hover:border-rose-200"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

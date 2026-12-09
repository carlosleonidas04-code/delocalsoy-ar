import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Camera,
  Sparkles,
  GitCompare,
  LogIn,
  LogOut,
  Upload,
  AlertCircle,
} from 'lucide-react';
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
  normalizeNodoId,
  sanitizeId,
  buildAuditsGeoJSON,
} from './streetViewLabData';
import { StreetViewMapAndPano, StreetViewCameraState } from './StreetViewMapAndPano';
import { useStreetViewAudits } from '../../hooks/useStreetViewAudits';
import {
  StreetViewAnalysisResults,
  SpatialDimensionRow,
} from './StreetViewAnalysisResults';
import { StreetViewAuditsHistory } from './StreetViewAuditsHistory';

interface StreetViewLabDashboardProps {
  activeNodeId: string;
  onChangeNode: (nodoId: NodoId) => void;
  launchPoint?: {
    nodoId: NodoId;
    lat: number;
    lng: number;
    nombre: string;
    direccion: string;
  } | null;
}

export const StreetViewLabDashboard: React.FC<StreetViewLabDashboardProps> = ({
  activeNodeId,
  onChangeNode,
  launchPoint = null,
}) => {
  const currentNodoId = normalizeNodoId(activeNodeId);
  const nodoMeta = getNodoMeta(currentNodoId);
  const { user, authReady, authError, signingIn, signInWithGoogle, signOutUser } =
    useFirebaseAuth();

  const {
    cloudPoints,
    cloudAudits,
    loadingAudits,
    cloudError,
    savingCloud,
    loadCloudData,
    saveAudit,
    toggleAuditHonestState,
    deleteAudit,
  } = useStreetViewAudits(authReady, user);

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

  const [analysisMode, setAnalysisMode] = useState<'evaluate' | 'compare'>('evaluate');
  const [baseEpochPanoId, setBaseEpochPanoId] = useState<string>('');
  const [baseEpochDate, setBaseEpochDate] = useState<string>('');
  const [fieldImageDataUrl, setFieldImageDataUrl] = useState<string | null>(null);
  const [fieldImageName, setFieldImageName] = useState<string>('');

  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [evalResult, setEvalResult] = useState<ResultadoEvaluacionIA | null>(null);
  const [compareResult, setCompareResult] = useState<ResultadoComparacionTemporal | null>(null);

  const [draftHonestState, setDraftHonestState] = useState<EstadoHonesto>('comunitario');
  const [draftMissionNotes, setDraftMissionNotes] = useState<string>('');
  const [draftVisibility, setDraftVisibility] = useState<'public' | 'private'>('public');
  const [saveFeedback, setSaveFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(
    null
  );
  const [auditFilterScope, setAuditFilterScope] = useState<'point' | 'node' | 'all'>('node');

  useEffect(() => {
    if (launchPoint && launchPoint.nodoId === currentNodoId) {
      const existing = allNodePoints.find(
        (p) =>
          Math.abs(p.lat - launchPoint.lat) < 0.0005 &&
          Math.abs(p.lng - launchPoint.lng) < 0.0005
      );
      if (existing) {
        setSelectedPoint(existing);
      } else {
        const externalId = sanitizeId(
          `sv-launch-${launchPoint.lat.toFixed(4)}-${launchPoint.lng.toFixed(4)}`
        );
        const externalPt: PuntoEspacialMuestreo = {
          id: externalId,
          nodoId: launchPoint.nodoId,
          subnodoId: 'atlas-launch',
          subnodoNombre: 'Punto seleccionado desde Atlas',
          nombre: launchPoint.nombre.slice(0, 150),
          categoria: 'espacio-publico',
          direccion: launchPoint.direccion.slice(0, 190),
          lat: launchPoint.lat,
          lng: launchPoint.lng,
          srid: 4326,
          estadoHonesto: 'comunitario',
          privacidadNivel: 'PUBLICO',
          defaultHeading: 0,
        };
        setCustomPoints((prev) =>
          prev.some((p) => p.id === externalId) ? prev : [externalPt, ...prev]
        );
        setSelectedPoint(externalPt);
      }
      setActiveEpochPanoId(null);
      setEvalResult(null);
      setCompareResult(null);
      setAnalysisError(null);
      return;
    }

    const firstForNode =
      allNodePoints[0] ||
      PUNTOS_SEMILLA_TERRITORIALES.find((p) => p.nodoId === currentNodoId) ||
      PUNTOS_SEMILLA_TERRITORIALES[0];
    setSelectedPoint((prev) => (prev.nodoId === currentNodoId ? prev : firstForNode));
    setActiveEpochPanoId(null);
    setEvalResult(null);
    setCompareResult(null);
    setAnalysisError(null);
  }, [currentNodoId, allNodePoints, launchPoint]);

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
    if (!evalResult && !compareResult) return;
    setSaveFeedback(null);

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

    const aiSummary = evalResult ? evalResult.aiSummary : compareResult!.aiSummary;
    const missionAlignmentNotes =
      draftMissionNotes ||
      (evalResult ? evalResult.missionAlignmentNotes : compareResult!.missionAlignmentNotes);
    const alignedPillars = evalResult
      ? evalResult.alignedPillars
      : compareResult!.alignedPillars;

    const feedback = await saveAudit({
      selectedPoint,
      currentNodoId,
      panoId: cameraState.panoId,
      captureDate: cameraState.captureDate,
      heading: cameraState.heading,
      pitch: cameraState.pitch,
      fov: cameraState.fov,
      hasFieldImage: Boolean(fieldImageDataUrl),
      scores,
      deltaComposite,
      trajectoryLabel,
      aiSummary,
      missionAlignmentNotes,
      alignedPillars,
      estadoHonesto: draftHonestState,
      visibility: draftVisibility,
      comparisonBasePanoId: compareResult ? baseEpochPanoId || undefined : undefined,
      comparisonBaseDate: compareResult ? baseEpochDate || undefined : undefined,
    });
    setSaveFeedback(feedback);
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

  const activeDimensions: SpatialDimensionRow[] = evalResult
    ? [
        {
          key: 'fachadas',
          label: 'Fachadas, arbolado urbano y veredas',
          score: evalResult.scoreFachadasYArbolado,
          delta: null,
          note: evalResult.observacionesDimensiones.fachadasYArbolado,
        },
        {
          key: 'comercial',
          label: 'Dinámica comercial, carteles y frentes',
          score: evalResult.scoreDinamicaComercial,
          delta: null,
          note: evalResult.observacionesDimensiones.dinamicaComercial,
        },
        {
          key: 'uso',
          label: 'Uso del suelo, densidad y transformación',
          score: evalResult.scoreUsoSueloYDensidad,
          delta: null,
          note: evalResult.observacionesDimensiones.usoSueloYDensidad,
        },
        {
          key: 'accesibilidad',
          label: 'Accesibilidad, mobiliario y señalética',
          score: evalResult.scoreAccesibilidadYMobiliario,
          delta: null,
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
      {/* 1. Cabecera Estratégica */}
      <section className="bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#57534E]">
              <span className="font-semibold text-[#9A3412]">{nodoMeta.nombre}</span>
              <span aria-hidden="true">·</span>
              <span>{nodoMeta.region}</span>
              <span aria-hidden="true">·</span>
              <span>SRID 4326</span>
              <span aria-hidden="true">·</span>
              <span>NCAP-R2</span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917] tracking-tight text-balance">
              Laboratorio de Valoración y Evolución Espacial Street View
            </h2>
            <p className="text-sm text-[#57534E] leading-relaxed">
              <strong className="text-[#1C1917]">Visión:</strong> {DELOCALSOY_ESTRATEGIA.vision}{' '}
              <strong className="text-[#1C1917]">Misión:</strong> {DELOCALSOY_ESTRATEGIA.mision}
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
            {user ? (
              <div className="flex items-center gap-3 border border-[#E7E2D8] rounded-lg px-3 py-2 bg-[#FBF9F5]">
                <div className="text-left lg:text-right">
                  <p className="text-xs font-semibold text-[#1C1917] truncate max-w-[180px]">
                    {user.displayName || 'Auditor Territorial'}
                  </p>
                  <p className="text-[11px] font-mono text-emerald-700">
                    Sesión verificada en nube
                  </p>
                </div>
                <button
                  type="button"
                  onClick={signOutUser}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E7E2D8] bg-white text-xs font-semibold text-[#1C1917] hover:bg-[#F4F0E8] whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Salir</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={!authReady || signingIn}
                onClick={signInWithGoogle}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1C1917] text-white text-xs font-semibold hover:bg-[#292524] disabled:opacity-60 whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {signingIn ? 'Conectando...' : 'Conectar cuenta Google para guardar'}
                </span>
              </button>
            )}
            {authError && <p className="text-[11px] text-rose-700">{authError}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-[#E7E2D8]">
          {DELOCALSOY_ESTRATEGIA.objetivos.map((obj, idx) => (
            <div key={obj.id} className="space-y-1">
              <p className="text-xs font-mono text-[#57534E]">
                0{idx + 1}. {obj.titulo}
              </p>
              <p className="text-xs font-semibold text-[#1C1917]">{obj.dimension}</p>
              <p className="text-xs text-[#57534E] leading-relaxed">{obj.meta}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Selector de Nodos, Filtro por Categoría e Inventario de Puntos */}
      <section className="bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#F4F0E8] rounded-lg overflow-x-auto">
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
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {n.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F4F0E8] rounded-lg overflow-x-auto">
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
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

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
                    ? 'border-[#9A3412] bg-[#F4F0E8]'
                    : 'border-[#E7E2D8] bg-white hover:bg-[#FBF9F5]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#57534E]">
                  <span className="truncate">{pt.subnodoNombre}</span>
                  <span className="shrink-0 font-semibold text-[#1C1917]">
                    {honestMeta.glyph} {honestMeta.label.split(' ')[0]}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#1C1917] mt-1 truncate">{pt.nombre}</p>
                <p className="text-xs text-[#57534E] mt-0.5 truncate">{pt.direccion}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Visor Geoespacial Dual: Mapa + Street View 360° */}
      <section className="bg-white border border-[#E7E2D8] rounded-xl p-5">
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
      <section className="bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E7E2D8] pb-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#1C1917]">
              Análisis Espacial Multimodal y Evolución Temporal
            </h2>
            <p className="text-xs text-[#57534E]">
              Evalúa el estado actual o compara dos épocas en el tiempo ({selectedPoint.nombre} ·
              Rumbo {cameraState.heading}°)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#F4F0E8] rounded-lg">
              <button
                type="button"
                onClick={() => setAnalysisMode('evaluate')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  analysisMode === 'evaluate'
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Evaluación Puntual
              </button>
              <button
                type="button"
                onClick={() => setAnalysisMode('compare')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  analysisMode === 'compare'
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Comparativa Temporal T0 → T1
              </button>
            </div>

            <button
              type="button"
              disabled={analyzing}
              onClick={() => void handleRunAnalysis()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1C1917] text-white text-xs font-semibold hover:bg-[#292524] disabled:opacity-60 whitespace-nowrap"
            >
              {analysisMode === 'evaluate' ? (
                <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
              ) : (
                <GitCompare className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg p-4">
          {analysisMode === 'compare' && (
            <div className="lg:col-span-6 space-y-1.5">
              <label
                htmlFor="sv-base-epoch-select"
                className="text-xs font-semibold text-[#1C1917] block"
              >
                Época base de referencia (T0) para contraste temporal
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {cameraState.availableEpochs.length > 0 ? (
                  <select
                    id="sv-base-epoch-select"
                    value={baseEpochPanoId}
                    onChange={(e) => {
                      const chosen = cameraState.availableEpochs.find(
                        (ep) => ep.panoId === e.target.value
                      );
                      setBaseEpochPanoId(e.target.value);
                      setBaseEpochDate(chosen?.dateCode || '');
                    }}
                    className="text-xs font-mono bg-white border border-[#E7E2D8] rounded-md px-3 py-2 text-[#1C1917]"
                  >
                    {cameraState.availableEpochs.map((ep) => (
                      <option key={ep.panoId} value={ep.panoId}>
                        {ep.label} ({ep.panoId.slice(0, 10)}...)
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="text-xs text-[#57534E] font-mono">
                    Usa una foto de campo abajo como T1 frente al panorama Street View T0.
                  </span>
                )}
                <span className="text-xs font-mono text-[#57534E]">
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
              <p className="text-xs font-semibold text-[#1C1917]">
                Contraste con fotografía de relevo en campo (opcional)
              </p>
              <p className="text-xs text-[#57534E]">
                Útil en zonas rurales sin cobertura Street View reciente o para validar cambios actuales
                (no se almacena en la nube).
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E7E2D8] bg-white text-xs font-semibold text-[#1C1917] hover:bg-[#F4F0E8] cursor-pointer whitespace-nowrap">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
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
                  className="px-2.5 py-1.5 rounded-md border border-[#E7E2D8] text-xs text-[#57534E] hover:bg-[#F4F0E8]"
                >
                  Quitar
                </button>
              )}
            </div>
          </div>
        </div>

        {analysisError && (
          <div
            role="alert"
            className="p-4 rounded-lg border border-rose-200 bg-rose-50 text-xs text-rose-900 flex items-center justify-between gap-3"
          >
            <span className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{analysisError}</span>
            </span>
            <button
              type="button"
              onClick={() => void handleRunAnalysis()}
              className="px-2.5 py-1 rounded border border-rose-300 bg-white text-rose-800 font-semibold hover:bg-rose-50 shrink-0"
            >
              Reintentar
            </button>
          </div>
        )}

        {analyzing && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 rounded-lg border border-[#E7E2D8] bg-[#F4F0E8]" />
            ))}
          </div>
        )}

        {!analyzing && !evalResult && !compareResult && (
          <div className="py-8 text-center border border-dashed border-[#D6D3D1] rounded-lg space-y-2">
            <Camera className="w-6 h-6 text-[#78716C] mx-auto" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#1C1917]">
              Orienta la cámara Street View y ejecuta la valoración espacial
            </p>
            <p className="text-xs text-[#57534E] max-w-lg mx-auto">
              El modelo analizará fachadas, arbolado, dinámica comercial, uso del suelo y
              accesibilidad para vincular el punto con los objetivos de DELocalSoy.AR.
            </p>
          </div>
        )}

        {!analyzing && (
          <StreetViewAnalysisResults
            evalResult={evalResult}
            compareResult={compareResult}
            previousAuditForPoint={previousAuditForPoint}
            baseEpochDate={baseEpochDate}
            captureDate={cameraState.captureDate}
            hasFieldImage={Boolean(fieldImageDataUrl)}
            activeDimensions={activeDimensions}
            draftMissionNotes={draftMissionNotes}
            onChangeMissionNotes={setDraftMissionNotes}
            draftHonestState={draftHonestState}
            onChangeHonestState={setDraftHonestState}
            draftVisibility={draftVisibility}
            onChangeVisibility={setDraftVisibility}
            savingCloud={savingCloud}
            onSaveToCloud={() => void handleSaveToCloud()}
            user={user}
            saveFeedback={saveFeedback}
          />
        )}
      </section>

      {/* 5. Historial Temporal en la Nube & Exportador GeoJSON SRID 4326 */}
      <StreetViewAuditsHistory
        auditFilterScope={auditFilterScope}
        onChangeFilterScope={setAuditFilterScope}
        loadingAudits={loadingAudits}
        cloudError={cloudError}
        displayedAudits={displayedAudits}
        user={user}
        onRefresh={() => void loadCloudData(true)}
        onDownloadGeoJSON={triggerDownloadGeoJSON}
        onLoadAuditIntoViewer={handleLoadAuditIntoViewer}
        onAcknowledgeAudit={(aud, nextState) => {
          void toggleAuditHonestState(aud, nextState).then((errMsg) => {
            if (errMsg) setSaveFeedback({ type: 'err', msg: errMsg });
          });
        }}
        onDeleteAudit={(aud) => {
          void deleteAudit(aud).then((errMsg) => {
            if (errMsg) setSaveFeedback({ type: 'err', msg: errMsg });
          });
        }}
      />
    </div>
  );
};

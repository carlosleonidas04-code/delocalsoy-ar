/**
 * Datos compartidos por las pantallas: directorio de territorios, salud del
 * servidor y modelo federado. WP-2.2 (Ola 2): salió de App.tsx sin cambios de
 * comportamiento, para que el producto y el laboratorio usen la misma carga y
 * los datos sobrevivan al cambio de pantalla.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  SyntheticDataSource,
  type DataSource,
  type DataSourceHttpError,
  type DataSourceMode,
} from '../lib/dataSource';
import {
  defaultDataSource,
  fetchTerritorios,
  type FiltroActivo,
  type HealthState,
  type ModeloFederadoPayload,
  type TerritoriosState,
} from '../lib/territorioTypes';
import type { EstadoModeloFederado } from '../lib/productoTexto';
import type {
  AccreditedCustodianRecord,
  EvidenciaRecord,
  FederalSovereigntyRecord,
  InterNodeSyncPack,
  LineageChainStep,
  MultiScaleSynthesisItem,
  OfflineFieldQueueItem,
  RawEventRecord,
  SpatialGeometryRecord,
  SpatialIntersectionResult,
  TelemetryWebhookRecord,
  TemporalQuarterSnapshot,
  TerritorialReport,
  TerritorioCategory,
  TerritorioFeature,
  TerritorioLayer,
} from '../data/federatedModel';

/** VITE_MOCK_API=1: la app arranca con la fuente sintética, declarada en pantalla. */
export function sinteticoPorEntorno(): boolean {
  return typeof import.meta !== 'undefined' && (import.meta as any).env
    ? String((import.meta as any).env.VITE_MOCK_API ?? '') === '1'
    : false;
}

export function useDatosTerritorio(useSyntheticInDemo: boolean) {
  const [runtimeMode, setRuntimeMode] = useState<DataSourceMode>(() => defaultDataSource.mode);
  const [modeSourceLabel, setModeSourceLabel] = useState<string>('events_raw');
  const [lastDataSourceError, setLastDataSourceError] = useState<Error | DataSourceHttpError | null>(null);
  const [health, setHealth] = useState<HealthState>({ status: 'checking' });
  const [territorios, setTerritorios] = useState<TerritoriosState>({ status: 'loading' });
  const [filtro, setFiltro] = useState<FiltroActivo>('todos');
  const [layersByNode, setLayersByNode] = useState<Record<string, TerritorioLayer[]>>({});
  const [categoriesByNode, setCategoriesByNode] = useState<Record<string, TerritorioCategory[]>>({});
  const [features, setFeatures] = useState<TerritorioFeature[]>([]);
  const [reports, setReports] = useState<TerritorialReport[]>([]);
  const [eventsRaw, setEventsRaw] = useState<RawEventRecord[]>([]);
  const [evidencias, setEvidencias] = useState<EvidenciaRecord[]>([]);
  const [spatialGeometries, setSpatialGeometries] = useState<SpatialGeometryRecord[]>([]);
  const [syncPacks, setSyncPacks] = useState<InterNodeSyncPack[]>([]);
  const [temporalSnapshots, setTemporalSnapshots] = useState<TemporalQuarterSnapshot[]>([]);
  const [multiScaleSyntheses, setMultiScaleSyntheses] = useState<MultiScaleSynthesisItem[]>([]);
  const [lineageChain, setLineageChain] = useState<LineageChainStep[]>([]);
  const [federalSovereignty, setFederalSovereignty] = useState<FederalSovereigntyRecord[]>([]);
  const [spatialIntersections, setSpatialIntersections] = useState<SpatialIntersectionResult[]>([]);
  const [offlineFieldQueue, setOfflineFieldQueue] = useState<OfflineFieldQueueItem[]>([]);
  const [accreditedCustodians, setAccreditedCustodians] = useState<AccreditedCustodianRecord[]>([]);
  const [telemetryWebhooks, setTelemetryWebhooks] = useState<TelemetryWebhookRecord[]>([]);

  // OP-R1 (épica #724): estado visible del modelo federado (patrón REF-R5) —
  // sin fallo silencioso: cargando/ok/sin_datos/error se anuncian en Mapa.
  const [modeloFederadoEstado, setModeloFederadoEstado] =
    useState<EstadoModeloFederado>('cargando');
  const [modeloFederadoMensaje, setModeloFederadoMensaje] =
    useState<string | null>(null);

  const cargarModeloFederado = useCallback(async () => {
    setModeloFederadoEstado('cargando');
    setModeloFederadoMensaje(null);
    try {
      const res = await fetch('/api/modelo-federado');
      if (!res.ok) {
        setModeloFederadoEstado('sin_datos');
        setModeloFederadoMensaje(
          'El modelo federado no está disponible en este servidor.',
        );
        return;
      }
      const json = (await res.json()) as { success: boolean; data?: ModeloFederadoPayload };
      if (json.success && json.data) {
        setLayersByNode(json.data.layers ?? {});
        setCategoriesByNode(json.data.categories ?? {});
        setFeatures(json.data.features ?? []);
        setReports(json.data.reports ?? []);
        setEventsRaw(json.data.eventsRaw ?? []);
        setEvidencias(json.data.evidencias ?? []);
        setSpatialGeometries(json.data.spatialGeometries ?? []);
        setSyncPacks(json.data.syncPacks ?? []);
        setTemporalSnapshots(json.data.temporalSnapshots ?? []);
        setMultiScaleSyntheses(json.data.multiScaleSyntheses ?? []);
        setLineageChain(json.data.lineageChain ?? []);
        setFederalSovereignty(json.data.federalSovereignty ?? []);
        setSpatialIntersections(json.data.spatialIntersections ?? []);
        setOfflineFieldQueue(json.data.offlineFieldQueue ?? []);
        setAccreditedCustodians(json.data.accreditedCustodians ?? []);
        setTelemetryWebhooks(json.data.telemetryWebhooks ?? []);
        setModeloFederadoEstado('ok');
      } else {
        setModeloFederadoEstado('sin_datos');
      }
    } catch {
      setModeloFederadoEstado('error');
      setModeloFederadoMensaje('No se pudo consultar el modelo federado (error de red).');
    }
  }, []);

  // Hallazgo 3 (WP-0.1, rediseño ADR-094): el SyntheticDataSource se creaba en
  // cada render; la nueva identidad cambiaba las dependencias de los
  // useCallback/useEffect que lo consumen y entraban en el bucle
  // «Maximum update depth exceeded» con VITE_MOCK_API=1. Se memoriza por
  // modo: una sola instancia mientras el modo sintético no cambie (regla M0).
  const activeDataSource: DataSource = useMemo(
    () => (useSyntheticInDemo ? new SyntheticDataSource() : defaultDataSource),
    [useSyntheticInDemo],
  );

  const cargarTerritorios = useCallback(
    async (filtroActual: FiltroActivo) => {
      setTerritorios({ status: 'loading' });
      setLastDataSourceError(null);
      try {
        const items = await fetchTerritorios(filtroActual, activeDataSource);
        setTerritorios({ status: 'ok', items });
      } catch (err) {
        const normalizedErr =
          err instanceof Error ? err : new Error(String(err));

        setLastDataSourceError(normalizedErr);
        setTerritorios({
          status: 'error',
          message: normalizedErr.message,
        });
      }
    },
    [activeDataSource],
  );

  const sincronizarTodo = useCallback(async () => {
    await Promise.all([cargarTerritorios(filtro), cargarModeloFederado()]);
  }, [cargarTerritorios, cargarModeloFederado, filtro]);

  useEffect(() => {
    activeDataSource
      .health()
      .then((h) => {
        setRuntimeMode(h.mode);
        setModeSourceLabel(h.modeSource ?? 'events_raw');
        if (h.status === 'degraded') {
          setHealth({
            status: 'error',
            message: 'Parte del servidor no respondió: algunas secciones pueden no abrirse.',
          });
        } else {
          setHealth({ status: 'ok', body: JSON.stringify(h) });
        }
      })
      .catch((err: Error) => {
        setRuntimeMode('degraded');
        setLastDataSourceError(err);
        setHealth({ status: 'error', message: err.message });
      });
  }, [activeDataSource]);

  useEffect(() => {
    void cargarTerritorios(filtro);
  }, [cargarTerritorios, filtro]);

  useEffect(() => {
    void cargarModeloFederado();
  }, [cargarModeloFederado]);

  return {
    activeDataSource,
    runtimeMode,
    modeSourceLabel,
    lastDataSourceError,
    health,
    territorios,
    setTerritorios,
    territoriosItems: territorios.status === 'ok' ? territorios.items : [],
    filtro,
    setFiltro,
    cargarTerritorios,
    cargarModeloFederado,
    sincronizarTodo,
    modeloFederadoEstado,
    modeloFederadoMensaje,
    layersByNode,
    categoriesByNode,
    features,
    reports,
    eventsRaw,
    evidencias,
    spatialGeometries,
    syncPacks,
    temporalSnapshots,
    multiScaleSyntheses,
    lineageChain,
    federalSovereignty,
    spatialIntersections,
    offlineFieldQueue,
    accreditedCustodians,
    telemetryWebhooks,
  };
}

export type DatosTerritorio = ReturnType<typeof useDatosTerritorio>;

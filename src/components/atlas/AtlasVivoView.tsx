import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  Compass,
  ShieldAlert,
  Camera,
  Store,
  FileText,
  Layers,
  Bus,
  HeartPulse,
  Trees,
  Landmark,
  Globe,
  Download,
  Search,
  X,
} from 'lucide-react';
import { NodoId } from '../../../packages/contracts/src/index';
import { useFirebaseAuth } from '../common/FirebaseContext';
import { HonestStateSignal } from '../common/HonestStateSignal';
import { PlacesSearchInput } from '../common/PlacesSearchInput';
import {
  AtlasLayerCategory,
  NODOS_ATLAS_META,
  UNIFIED_ATLAS_ENTITIES,
  UnifiedAtlasEntity,
} from '../../data/territorialCatalog';
import {
  ReportCategory,
  useTerritorialReports,
} from '../../hooks/useTerritorialReports';
import { AtlasNodeContextPanel } from './AtlasNodeContextPanel';
import { AtlasReportPanel } from './AtlasReportPanel';

export interface AtlasVivoViewProps {
  activeNodeId: NodoId;
  targetEntityId?: string | null;
  onChangeNode: (nodeId: NodoId) => void;
  onInspectInStreetView: (payload: {
    nodoId: NodoId;
    lat: number;
    lng: number;
    nombre: string;
    direccion: string;
  }) => void;
  onOpenInVidriera: (vidrieraId: string, nodoId: NodoId) => void;
}

type DossierTab = 'ficha' | 'contexto' | 'reportes';

const LAYER_OPTIONS: Array<{
  id: AtlasLayerCategory | 'all';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'all', label: 'Todas las capas', icon: Layers },
  { id: 'espacio-publico', label: 'Espacios y Subnodos', icon: Trees },
  { id: 'comercio-productivo', label: 'Comercios', icon: Store },
  { id: 'patrimonio-resguardo', label: 'Patrimonio ADR-036', icon: Landmark },
  { id: 'salud-educacion', label: 'Salud REFES', icon: HeartPulse },
  { id: 'movilidad', label: 'RedTulum', icon: Bus },
  { id: 'streetview', label: 'Muestreo SV', icon: Camera },
];

function getPinPalette(entity: UnifiedAtlasEntity, selected: boolean) {
  if (selected) {
    return { background: '#9A3412', borderColor: '#FFF7ED', glyphColor: '#FFFFFF', scale: 1.28 };
  }
  switch (entity.estadoHonesto) {
    case 'validado':
      return { background: '#15803D', borderColor: '#ECFDF5', glyphColor: '#FFFFFF', scale: 1.0 };
    case 'comunitario':
      return { background: '#B45309', borderColor: '#FEF3C7', glyphColor: '#FFFFFF', scale: 1.0 };
    case 'pendiente':
      return { background: '#57534E', borderColor: '#F5F5F4', glyphColor: '#FFFFFF', scale: 0.95 };
    case 'sintetico':
      return { background: '#CA8A04', borderColor: '#FEF9C3', glyphColor: '#1C1917', scale: 0.95 };
  }
}

const MapViewportController: React.FC<{
  center: { lat: number; lng: number };
  zoom: number | null;
  triggerKey: string;
}> = ({ center, zoom, triggerKey }) => {
  const map = useMap('atlas-vivo-map');
  const lastTriggerRef = useRef<string | null>(null);

  useEffect(() => {
    if (!map) return;
    if (lastTriggerRef.current === triggerKey) return;
    lastTriggerRef.current = triggerKey;
    map.panTo(center);
    if (zoom !== null) {
      map.setZoom(zoom);
    }
  }, [map, center.lat, center.lng, zoom, triggerKey]);

  return null;
};

export const AtlasVivoView: React.FC<AtlasVivoViewProps> = ({
  activeNodeId,
  targetEntityId = null,
  onChangeNode,
  onInspectInStreetView,
  onOpenInVidriera,
}) => {
  const { user, authReady, signInWithGoogle, signingIn } = useFirebaseAuth();

  const [panoramicView, setPanoramicView] = useState(false);
  const [activeLayer, setActiveLayer] = useState<AtlasLayerCategory | 'all'>('all');
  const [entitySearch, setEntitySearch] = useState('');
  const [dossierTab, setDossierTab] = useState<DossierTab>('ficha');
  const [selectedEntityId, setSelectedEntityId] = useState<string>('esp-plaza-25-de-mayo');
  const [viewportMode, setViewportMode] = useState<'node' | 'panoramic' | 'search' | 'entity' | 'marker'>('node');
  const [viewportSeq, setViewportSeq] = useState(0);
  const [searchedSpot, setSearchedSpot] = useState<{
    lat: number;
    lng: number;
    nombre: string;
    direccion: string;
  } | null>(null);

  const [reportTitulo, setReportTitulo] = useState('');
  const [reportCategoria, setReportCategoria] = useState<ReportCategory>('Espacio Público');
  const [reportSubnodo, setReportSubnodo] = useState('');
  const [reportDescripcion, setReportDescripcion] = useState('');
  const [reportVisibility, setReportVisibility] = useState<'public' | 'private'>('public');
  const [reportFeedback, setReportFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const {
    combinedNodeReports,
    reportReadError,
    submittingReport,
    updatingReportId,
    submitReport,
    advanceReportStatus,
    refreshPublicReports,
  } = useTerritorialReports(activeNodeId, authReady, user);

  const nodeMeta = NODOS_ATLAS_META[activeNodeId];

  useEffect(() => {
    if (!targetEntityId) return;
    const match = UNIFIED_ATLAS_ENTITIES.find((e) => e.id === targetEntityId);
    if (!match) return;
    setPanoramicView(false);
    setActiveLayer('all');
    setEntitySearch('');
    setSearchedSpot(null);
    setSelectedEntityId(match.id);
    setDossierTab('ficha');
    setViewportMode('entity');
    setViewportSeq((s) => s + 1);
  }, [targetEntityId]);

  const filteredEntities = useMemo(() => {
    const q = entitySearch.trim().toLowerCase();
    return UNIFIED_ATLAS_ENTITIES.filter((e) => {
      const matchesNode = panoramicView ? true : e.nodoId === activeNodeId;
      const matchesLayer = activeLayer === 'all' ? true : e.layer === activeLayer;
      if (!matchesNode || !matchesLayer) return false;
      if (q) {
        const hay = `${e.nombre} ${e.subnodoNombre} ${e.subtipo} ${e.direccion}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeNodeId, activeLayer, entitySearch, panoramicView]);

  const mappableEntities = useMemo(
    () =>
      filteredEntities.filter(
        (e): e is UnifiedAtlasEntity & { lat: number; lng: number } =>
          typeof e.lat === 'number' && typeof e.lng === 'number'
      ),
    [filteredEntities]
  );

  const protectedEntitiesCount = useMemo(
    () => filteredEntities.filter((e) => e.coordsProtected).length,
    [filteredEntities]
  );

  const selectedEntity = useMemo(() => {
    return (
      filteredEntities.find((e) => e.id === selectedEntityId) ||
      UNIFIED_ATLAS_ENTITIES.find((e) => e.id === selectedEntityId) ||
      filteredEntities[0] ||
      UNIFIED_ATLAS_ENTITIES[0]
    );
  }, [filteredEntities, selectedEntityId]);

  useEffect(() => {
    if (
      filteredEntities.length > 0 &&
      !filteredEntities.some((e) => e.id === selectedEntityId)
    ) {
      setSelectedEntityId(filteredEntities[0].id);
    }
  }, [filteredEntities, selectedEntityId]);

  const subnodoOptions = useMemo(() => {
    const items = UNIFIED_ATLAS_ENTITIES.filter((e) => e.nodoId === activeNodeId);
    const seen: Record<string, string> = {};
    for (const item of items) {
      if (!seen[item.subnodoId]) {
        seen[item.subnodoId] = item.subnodoNombre;
      }
    }
    return Object.entries(seen).map(([id, nombre]) => ({ id, nombre }));
  }, [activeNodeId]);

  useEffect(() => {
    if (subnodoOptions.length > 0 && !subnodoOptions.some((s) => s.id === reportSubnodo)) {
      setReportSubnodo(subnodoOptions[0].id);
    }
  }, [subnodoOptions, reportSubnodo]);

  const mapViewport = useMemo(() => {
    if (searchedSpot && viewportMode === 'search') {
      return {
        center: { lat: searchedSpot.lat, lng: searchedSpot.lng },
        zoom: 15,
        triggerKey: `search:${searchedSpot.lat}:${searchedSpot.lng}:${viewportSeq}`,
      };
    }
    if (panoramicView && viewportMode === 'panoramic') {
      return {
        center: { lat: -30.98, lng: -68.62 },
        zoom: 8,
        triggerKey: `panoramic:${viewportSeq}`,
      };
    }
    if (
      (viewportMode === 'entity' || viewportMode === 'marker') &&
      selectedEntity &&
      selectedEntity.lat !== null &&
      selectedEntity.lng !== null
    ) {
      return {
        center: { lat: selectedEntity.lat, lng: selectedEntity.lng },
        zoom: viewportMode === 'marker' ? null : activeNodeId === 'nodo-capital-san-juan' ? 14 : 12,
        triggerKey: `${viewportMode}:${selectedEntity.id}:${viewportSeq}`,
      };
    }
    return {
      center: { lat: nodeMeta.centroLat, lng: nodeMeta.centroLng },
      zoom: nodeMeta.defaultZoom,
      triggerKey: `node:${activeNodeId}:${viewportSeq}`,
    };
  }, [searchedSpot, viewportMode, panoramicView, selectedEntity, activeNodeId, nodeMeta, viewportSeq]);

  const handleOpenQuickReport = (nombreReferencia: string, subnodoIdPreferido?: string) => {
    setReportFeedback(null);
    if (subnodoIdPreferido && subnodoOptions.some((s) => s.id === subnodoIdPreferido)) {
      setReportSubnodo(subnodoIdPreferido);
    }
    setReportTitulo(`Hallazgo en ${nombreReferencia}`.slice(0, 160));
    setDossierTab('reportes');
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setReportFeedback(null);
    const subObj = subnodoOptions.find((s) => s.id === reportSubnodo) || {
      id: activeNodeId,
      nombre: nodeMeta.nombreCorto,
    };
    const result = await submitReport({
      subnodoId: subObj.id,
      subnodoNombre: subObj.nombre,
      titulo: reportTitulo,
      categoria: reportCategoria,
      descripcion: reportDescripcion,
      visibility: reportVisibility,
    });
    setReportFeedback(result);
    if (result.type === 'success') {
      setReportTitulo('');
      setReportDescripcion('');
    }
  };

  const handleExportPublicGeoJson = () => {
    const featureCollection = {
      type: 'FeatureCollection',
      crs: { type: 'name', properties: { name: 'urn:ogc:def:crs:OGC:1.3:CRS84' } },
      metadata: {
        plataforma: 'DELocalSoy.AR',
        srid: 4326,
        nodo: panoramicView ? 'red-federada-3-nodos' : activeNodeId,
        capa: activeLayer,
        entidadesGeolocalizadasExportadas: mappableEntities.length,
        entidadesOmitidasPorResguardoADR036: protectedEntitiesCount,
        reglaAntiPII: 'ADR-027 / ADR-036 · Cero datos personales ni coordenadas protegidas',
        exportedAt: new Date().toISOString(),
      },
      features: mappableEntities.map((e) => ({
        type: 'Feature',
        id: e.id,
        geometry: {
          type: 'Point',
          coordinates: [e.lng, e.lat],
        },
        properties: {
          nombre: e.nombre,
          nodoId: e.nodoId,
          subnodoId: e.subnodoId,
          subnodoNombre: e.subnodoNombre,
          capa: e.layer,
          subtipo: e.subtipo,
          estadoHonesto: e.estadoHonesto,
          fuenteProcedencia: e.fuenteProcedencia,
          direccion: e.direccion,
        },
      })),
    };
    const blob = new Blob([JSON.stringify(featureCollection, null, 2)], {
      type: 'application/geo+json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `delocalsoy-${panoramicView ? 'san-juan-3-nodos' : activeNodeId}.geojson`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-6" aria-label="Atlas Territorial Vivo de San Juan">
      {/* Cabecera Editorial del Atlas */}
      <div className="border-b border-[#E7E2D8] pb-5 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
            Atlas Cartográfico Unificado · SRID 4326 · 3 Nodos Soberanos
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917] tracking-tight">
            {panoramicView ? 'Provincia de San Juan · Red Federada Completa' : nodeMeta.tituloEditorial}
          </h1>
          <p className="text-sm text-[#57534E] leading-relaxed">
            {panoramicView
              ? 'Vista multiescala de Capital, Caucete Este y Valle de Iglesia con resguardo patrimonial ADR-036.'
              : nodeMeta.sintesisTerritorial}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {(['nodo-capital-san-juan', 'nodo-caucete-este', 'nodo-valle-de-iglesia'] as NodoId[]).map(
            (nId) => {
              const meta = NODOS_ATLAS_META[nId];
              const isSelected = !panoramicView && activeNodeId === nId;
              return (
                <button
                  key={nId}
                  type="button"
                  onClick={() => {
                    setPanoramicView(false);
                    setSearchedSpot(null);
                    setViewportMode('node');
                    setViewportSeq((s) => s + 1);
                    onChangeNode(nId);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors min-h-[40px] border whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                      : 'bg-white text-[#1C1917] border-[#E7E2D8] hover:bg-[#F4F0E8]'
                  }`}
                >
                  {meta.nombreCorto}
                </button>
              );
            }
          )}
          <button
            type="button"
            onClick={() => {
              setPanoramicView((prev) => {
                const next = !prev;
                setViewportMode(next ? 'panoramic' : 'node');
                setViewportSeq((s) => s + 1);
                return next;
              });
              setSearchedSpot(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors min-h-[40px] border whitespace-nowrap shrink-0 ${
              panoramicView
                ? 'bg-[#9A3412] text-white border-[#9A3412]'
                : 'bg-[#F4F0E8] text-[#1C1917] border-[#E7E2D8] hover:bg-[#E7E2D8]'
            }`}
          >
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>3 Nodos</span>
          </button>
        </div>
      </div>

      {/* Barra de búsqueda Places API (New) + Filtros de Capas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
        <div className="lg:col-span-5">
          <PlacesSearchInput
            biasCenter={{ lat: nodeMeta.centroLat, lng: nodeMeta.centroLng }}
            onPlaceSelected={(lat, lng, nombre, direccion) => {
              setSearchedSpot({ lat, lng, nombre, direccion });
              setViewportMode('search');
              setViewportSeq((s) => s + 1);
            }}
          />
        </div>
        <div
          className="lg:col-span-7 flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          role="tablist"
          aria-label="Capas territoriales"
        >
          {LAYER_OPTIONS.map((layer) => {
            const Icon = layer.icon;
            const active = activeLayer === layer.id;
            return (
              <button
                key={layer.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveLayer(layer.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[38px] border ${
                  active
                    ? 'bg-[#9A3412] text-white border-[#9A3412]'
                    : 'bg-white text-[#57534E] border-[#E7E2D8] hover:text-[#1C1917] hover:bg-[#F4F0E8]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{layer.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Espacio Principal Split 60 / 40: Cartografía Protagónica + Dossier Editorial */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Columna Izquierda: Mapa Interactivo Google Maps Platform */}
        <div className="lg:col-span-7 bg-white border border-[#E7E2D8] rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E7E2D8] bg-[#F4F0E8]/60 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-[#1C1917] font-semibold">
              <Compass className="w-4 h-4 text-[#9A3412]" aria-hidden="true" />
              <span>
                {mappableEntities.length} puntos geolocalizados
                {protectedEntitiesCount > 0 &&
                  ` · ${protectedEntitiesCount} registros sin pin por resguardo ADR-036 / R15`}
              </span>
            </div>
            <span className="font-mono text-[11px] text-[#57534E] tabular-nums">
              INDEC {nodeMeta.codigoIndec} · {nodeMeta.altitudRango}
            </span>
          </div>

          <div className="w-full h-[460px] lg:h-[600px] relative">
            <GoogleMap
              id="atlas-vivo-map"
              mapId="DEMO_MAP_ID"
              defaultCenter={mapViewport.center}
              defaultZoom={mapViewport.zoom ?? 13}
              gestureHandling="greedy"
              streetViewControl={true}
              mapTypeControl={true}
              fullscreenControl={true}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '100%' }}
            >
              <MapViewportController
                center={mapViewport.center}
                zoom={mapViewport.zoom}
                triggerKey={mapViewport.triggerKey}
              />

              {mappableEntities.map((entity) => {
                const isSelected = selectedEntity?.id === entity.id;
                const pin = getPinPalette(entity, isSelected);
                return (
                  <AdvancedMarker
                    key={entity.id}
                    position={{ lat: entity.lat, lng: entity.lng }}
                    title={entity.nombre}
                    onClick={() => {
                      setSearchedSpot(null);
                      setSelectedEntityId(entity.id);
                      setDossierTab('ficha');
                      setViewportMode('marker');
                      setViewportSeq((s) => s + 1);
                      if (entity.nodoId !== activeNodeId && !panoramicView) {
                        onChangeNode(entity.nodoId);
                      }
                    }}
                  >
                    <Pin
                      background={pin.background}
                      borderColor={pin.borderColor}
                      glyphColor={pin.glyphColor}
                      scale={pin.scale}
                    />
                  </AdvancedMarker>
                );
              })}

              {searchedSpot && (
                <AdvancedMarker
                  position={{ lat: searchedSpot.lat, lng: searchedSpot.lng }}
                  title={searchedSpot.nombre}
                >
                  <Pin
                    background="#1C1917"
                    borderColor="#F59E0B"
                    glyphColor="#FDE68A"
                    scale={1.3}
                  />
                </AdvancedMarker>
              )}
            </GoogleMap>
          </div>

          <div className="px-4 py-2.5 border-t border-[#E7E2D8] bg-[#FBF9F5] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#57534E]">
            <span className="font-mono tabular-nums">
              {searchedSpot
                ? `Búsqueda activa: ${searchedSpot.nombre} (${searchedSpot.lat.toFixed(5)}, ${searchedSpot.lng.toFixed(5)})`
                : selectedEntity && selectedEntity.lat !== null && selectedEntity.lng !== null
                  ? `Foco: ${selectedEntity.lat.toFixed(5)}, ${selectedEntity.lng.toFixed(5)} (EPSG:4326)`
                  : 'Georreferencia puntual resguardada por normativa provincial'}
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExportPublicGeoJson}
                className="inline-flex items-center gap-1 font-semibold text-[#1C1917] hover:text-[#9A3412]"
              >
                <Download className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
                <span>Exportar GeoJSON (SRID 4326)</span>
              </button>
              {searchedSpot && (
                <>
                  <button
                    type="button"
                    onClick={() => handleOpenQuickReport(searchedSpot.nombre)}
                    className="inline-flex items-center gap-1 font-semibold text-[#1C1917] hover:text-[#9A3412]"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
                    <span>Reportar este punto</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onInspectInStreetView({
                        nodoId: activeNodeId,
                        lat: searchedSpot.lat,
                        lng: searchedSpot.lng,
                        nombre: searchedSpot.nombre,
                        direccion: searchedSpot.direccion,
                      })
                    }
                    className="inline-flex items-center gap-1.5 font-semibold text-[#9A3412] hover:underline"
                  >
                    <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Auditar ubicación en Street View</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Columna Derecha: Dossier Editorial + Contexto + Reportes Firestore */}
        <aside className="lg:col-span-5 bg-white border border-[#E7E2D8] rounded-xl overflow-hidden">
          <div className="flex border-b border-[#E7E2D8] bg-[#F4F0E8]/50">
            {[
              { id: 'ficha' as DossierTab, label: 'Ficha e Índice' },
              { id: 'contexto' as DossierTab, label: 'Contexto del Nodo' },
              { id: 'reportes' as DossierTab, label: `Reportes (${combinedNodeReports.length})` },
            ].map((tab) => {
              const active = dossierTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDossierTab(tab.id)}
                  className={`flex-1 py-3 px-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#9A3412] text-[#1C1917] bg-white'
                      : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-5 space-y-5 max-h-[640px] overflow-y-auto">
            {dossierTab === 'ficha' && selectedEntity && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-[#57534E]">
                      {selectedEntity.subtipo}
                    </p>
                    <HonestStateSignal state={selectedEntity.estadoHonesto} compact />
                  </div>
                  <h2 className="font-editorial text-xl font-semibold text-[#1C1917] leading-snug">
                    {selectedEntity.nombre}
                  </h2>
                  <p className="text-sm text-[#44403C] leading-relaxed">
                    {selectedEntity.descripcion}
                  </p>
                </div>

                {selectedEntity.coordsProtected && selectedEntity.protectedNotice && (
                  <div className="p-3.5 rounded-lg bg-[#FEF3C7]/60 border border-[#D97706]/40 text-xs text-[#78350F] flex items-start gap-2.5">
                    <ShieldAlert
                      className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <p className="leading-relaxed">{selectedEntity.protectedNotice}</p>
                  </div>
                )}

                {selectedEntity.cautelaGobernanza && (
                  <div className="p-3 rounded-lg bg-[#F4F0E8] border border-[#E7E2D8] text-xs text-[#44403C] leading-relaxed">
                    <span className="font-semibold text-[#9A3412]">Cautela territorial: </span>
                    {selectedEntity.cautelaGobernanza}
                  </div>
                )}

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 border-t border-b border-[#E7E2D8] py-3.5 text-xs">
                  <div>
                    <dt className="text-[11px] font-mono uppercase tracking-wider text-[#57534E]">
                      Subnodo / Área
                    </dt>
                    <dd className="font-medium text-[#1C1917] mt-0.5">
                      {selectedEntity.subnodoNombre}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-mono uppercase tracking-wider text-[#57534E]">
                      Procedencia ADR-035
                    </dt>
                    <dd className="font-medium text-[#1C1917] mt-0.5">
                      {selectedEntity.fuenteProcedencia}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[11px] font-mono uppercase tracking-wider text-[#57534E]">
                      Ubicación / Referencia
                    </dt>
                    <dd className="font-medium text-[#1C1917] mt-0.5">
                      {selectedEntity.direccion}
                    </dd>
                  </div>
                </dl>

                {selectedEntity.equipamientoOAtributos.length > 0 && (
                  <div className="space-y-1.5">
                    <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#57534E]">
                      Atributos y equipamiento registrado
                    </h3>
                    <ul className="space-y-1 text-xs text-[#44403C]">
                      {selectedEntity.equipamientoOAtributos.map((attr, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[#9A3412] font-bold" aria-hidden="true">
                            ·
                          </span>
                          <span>{attr}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  {selectedEntity.streetViewEligible &&
                    selectedEntity.lat !== null &&
                    selectedEntity.lng !== null && (
                      <button
                        type="button"
                        onClick={() =>
                          onInspectInStreetView({
                            nodoId: selectedEntity.nodoId,
                            lat: selectedEntity.lat!,
                            lng: selectedEntity.lng!,
                            nombre: selectedEntity.nombre,
                            direccion: selectedEntity.direccion,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1C1917] text-white text-xs font-semibold hover:bg-[#292524] transition-colors min-h-[40px]"
                      >
                        <Camera className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
                        <span>Inspeccionar en Street View IA</span>
                      </button>
                    )}

                  {selectedEntity.linkedVidrieraId && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenInVidriera(selectedEntity.linkedVidrieraId!, selectedEntity.nodoId)
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#9A3412] text-[#9A3412] text-xs font-semibold hover:bg-[#9A3412]/5 transition-colors min-h-[40px]"
                    >
                      <Store className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Ver en Vidriera Local</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      handleOpenQuickReport(selectedEntity.nombre, selectedEntity.subnodoId)
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E7E2D8] bg-[#FBF9F5] text-[#1C1917] text-xs font-semibold hover:bg-[#F4F0E8] transition-colors min-h-[40px]"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
                    <span>Reportar este punto</span>
                  </button>
                </div>

                {/* Índice navegable de entidades filtradas */}
                <div className="pt-3 border-t border-[#E7E2D8] space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#57534E]">
                    <span>Índice de registros ({filteredEntities.length})</span>
                    <span>Clic para enfocar</span>
                  </div>
                  <div className="relative">
                    <Search
                      className="w-3.5 h-3.5 text-[#57534E] absolute left-2.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={entitySearch}
                      onChange={(e) => setEntitySearch(e.target.value)}
                      placeholder="Filtrar registro por nombre o subnodo..."
                      aria-label="Filtrar índice de registros"
                      className="w-full pl-8 pr-8 py-1.5 text-xs bg-[#FBF9F5] border border-[#E7E2D8] rounded-md text-[#1C1917] focus:outline-none focus:border-[#9A3412]"
                    />
                    {entitySearch && (
                      <button
                        type="button"
                        aria-label="Limpiar filtro del índice"
                        onClick={() => setEntitySearch('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-[#57534E] hover:text-[#1C1917]"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-[#F4F0E8] border border-[#E7E2D8] rounded-lg max-h-56 overflow-y-auto">
                    {filteredEntities.length === 0 ? (
                      <p className="p-4 text-xs text-[#57534E] text-center">
                        No hay registros que coincidan con &ldquo;{entitySearch}&rdquo;.
                      </p>
                    ) : (
                      filteredEntities.map((item) => {
                        const active = item.id === selectedEntity.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setSearchedSpot(null);
                              setSelectedEntityId(item.id);
                              setViewportMode('entity');
                              setViewportSeq((s) => s + 1);
                            }}
                            className={`w-full text-left px-3 py-2.5 flex items-center justify-between gap-2 transition-colors ${
                              active ? 'bg-[#F4F0E8] font-semibold' : 'bg-white hover:bg-[#FBF9F5]'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-xs text-[#1C1917] truncate">{item.nombre}</p>
                              <p className="text-[11px] text-[#57534E] truncate">
                                {item.subnodoNombre}
                                {item.coordsProtected ? ' · Sin pin público' : ''}
                              </p>
                            </div>
                            <span
                              className="text-[11px] font-mono text-[#57534E] shrink-0"
                              aria-hidden="true"
                            >
                              {item.estadoHonesto === 'validado'
                                ? '✓'
                                : item.estadoHonesto === 'comunitario'
                                  ? '◈'
                                  : item.estadoHonesto === 'pendiente'
                                    ? '◐'
                                    : '◇'}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            )}

            {dossierTab === 'contexto' && (
              <AtlasNodeContextPanel activeNodeId={activeNodeId} nodeMeta={nodeMeta} />
            )}

            {dossierTab === 'reportes' && (
              <AtlasReportPanel
                nodeMeta={nodeMeta}
                user={user}
                signingIn={signingIn}
                onSignIn={signInWithGoogle}
                subnodoOptions={subnodoOptions}
                reportCategoria={reportCategoria}
                onChangeCategoria={setReportCategoria}
                reportSubnodo={reportSubnodo}
                onChangeSubnodo={setReportSubnodo}
                reportTitulo={reportTitulo}
                onChangeTitulo={setReportTitulo}
                reportDescripcion={reportDescripcion}
                onChangeDescripcion={setReportDescripcion}
                reportVisibility={reportVisibility}
                onChangeVisibility={setReportVisibility}
                submittingReport={submittingReport}
                onSubmitReport={(e) => void handleSubmitReport(e)}
                reportFeedback={reportFeedback}
                reportReadError={reportReadError}
                combinedNodeReports={combinedNodeReports}
                updatingReportId={updatingReportId}
                onAdvanceStatus={(rep, next) => {
                  void advanceReportStatus(rep, next).then((res) => {
                    if (res) setReportFeedback(res);
                  });
                }}
                onRefreshReports={() => void refreshPublicReports()}
              />
            )}
          </div>
        </aside>
      </div>
    </section>
  );
};

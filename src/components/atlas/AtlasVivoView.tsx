import React, { useEffect, useMemo, useState } from 'react';
import {
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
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
  Send,
  CheckCircle2,
  AlertTriangle,
  Globe,
  Download,
} from 'lucide-react';
import { NodoId } from '../../../packages/contracts/src/index';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '../../lib/firebase';
import { useFirebaseAuth } from '../common/FirebaseContext';
import {
  HonestStateSignal,
  CanonicalHonestState,
  normalizeHonestState,
} from '../common/HonestStateSignal';
import { PlacesSearchInput } from '../common/PlacesSearchInput';
import {
  AtlasLayerCategory,
  detectPIIViolation,
  HIDRICOS_VIG_SUMMARY,
  NODOS_ATLAS_META,
  UNIFIED_ATLAS_ENTITIES,
  UnifiedAtlasEntity,
} from '../../data/territorialCatalog';
import { DISTRITOS_CAPITAL } from '../stage-capital/distritosCapitalData';
import {
  BADENES_CRITICOS_RN141,
  CATALOGO_CAPS_DETALLADO,
  DIMENSIONES_VALORACION_PLAZA_HOSPITAL,
  LINEAS_REDTULUM_CAUCETE,
  REPORTES_CIUDADANOS_INICIALES,
} from '../stage-caucete/cauceteData';
import {
  CALENDARIO_AGROECOLOGICO_VIG,
  DISTRITOS_RATIFICADOS_IGLESIA,
} from '../stage-vig/valleDeIglesiaData';

export interface AtlasVivoViewProps {
  activeNodeId: NodoId;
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
type ReportCategory =
  | 'Vialidad'
  | 'Alumbrado'
  | 'Accesibilidad'
  | 'Hídrico / Pluvial'
  | 'Espacio Público';
type ReportStatus = 'recibido' | 'en_revision' | 'resuelto' | 'sugerencia_duplicada';

interface TerritorialReportDoc {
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
  createdAtIso?: string;
}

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
  zoom: number;
}> = ({ center, zoom }) => {
  const map = useMap('atlas-vivo-map');
  useEffect(() => {
    if (!map) return;
    map.panTo(center);
    map.setZoom(zoom);
  }, [map, center.lat, center.lng, zoom]);
  return null;
};

export const AtlasVivoView: React.FC<AtlasVivoViewProps> = ({
  activeNodeId,
  onChangeNode,
  onInspectInStreetView,
  onOpenInVidriera,
}) => {
  const { user, authReady, signInWithGoogle, signingIn } = useFirebaseAuth();

  const [panoramicView, setPanoramicView] = useState(false);
  const [activeLayer, setActiveLayer] = useState<AtlasLayerCategory | 'all'>('all');
  const [dossierTab, setDossierTab] = useState<DossierTab>('ficha');
  const [selectedEntityId, setSelectedEntityId] = useState<string>('esp-plaza-25-de-mayo');
  const [searchedSpot, setSearchedSpot] = useState<{
    lat: number;
    lng: number;
    nombre: string;
    direccion: string;
  } | null>(null);

  // Estado Firestore para territorial_reports
  const [firestoreReports, setFirestoreReports] = useState<TerritorialReportDoc[]>([]);
  const [reportTitulo, setReportTitulo] = useState('');
  const [reportCategoria, setReportCategoria] = useState<ReportCategory>('Espacio Público');
  const [reportSubnodo, setReportSubnodo] = useState('');
  const [reportDescripcion, setReportDescripcion] = useState('');
  const [reportVisibility, setReportVisibility] = useState<'public' | 'private'>('public');
  const [submittingReport, setSubmittingReport] = useState(false);
  const [reportFeedback, setReportFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [reportReadError, setReportReadError] = useState<string | null>(null);
  const [updatingReportId, setUpdatingReportId] = useState<string | null>(null);

  const nodeMeta = NODOS_ATLAS_META[activeNodeId];

  const filteredEntities = useMemo(() => {
    return UNIFIED_ATLAS_ENTITIES.filter((e) => {
      const matchesNode = panoramicView ? true : e.nodoId === activeNodeId;
      const matchesLayer = activeLayer === 'all' ? true : e.layer === activeLayer;
      return matchesNode && matchesLayer;
    });
  }, [activeNodeId, activeLayer, panoramicView]);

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
      filteredEntities[0] ||
      UNIFIED_ATLAS_ENTITIES[0]
    );
  }, [filteredEntities, selectedEntityId]);

  useEffect(() => {
    if (!filteredEntities.some((e) => e.id === selectedEntityId) && filteredEntities.length > 0) {
      setSelectedEntityId(filteredEntities[0].id);
    }
  }, [filteredEntities, selectedEntityId]);

  // Subnodos sugeridos para el compositor de reportes según nodo activo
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

  // Suscripción Firestore acotada a reportes públicos o propios del nodo activo
  useEffect(() => {
    if (!authReady) return;
    const reportsCol = collection(db, 'territorial_reports');
    const q = user
      ? query(
          reportsCol,
          where('ownerId', '==', user.uid),
          orderBy('createdAt', 'desc'),
          limit(20)
        )
      : query(
          reportsCol,
          where('visibility', '==', 'public'),
          orderBy('createdAt', 'desc'),
          limit(20)
        );

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const next: TerritorialReportDoc[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          const rawTs = d.createdAt as { toDate?: () => Date } | undefined;
          next.push({
            id: d.id || docSnap.id,
            nodoId: d.nodoId,
            subnodoId: d.subnodoId,
            subnodoNombre: d.subnodoNombre,
            titulo: d.titulo,
            categoria: d.categoria,
            descripcion: d.descripcion,
            justificacionPublica: d.justificacionPublica,
            estado: d.estado,
            estadoHonesto: normalizeHonestState(d.estadoHonesto || 'comunitario'),
            visibility: d.visibility || 'public',
            ownerId: d.ownerId,
            authorAlias: d.authorAlias || 'Auditor territorial',
            createdAtIso: rawTs?.toDate ? rawTs.toDate().toISOString().slice(0, 10) : undefined,
          });
        });
        setFirestoreReports(next);
        setReportReadError(null);
      },
      (err) => {
        setReportReadError(
          err instanceof Error
            ? `Lectura en vivo limitada (${err.message}); se muestra el registro base local.`
            : 'Lectura en vivo de reportes temporalmente no disponible.'
        );
      }
    );
    return () => unsubscribe();
  }, [authReady, user]);

  // Además cargamos reportes públicos de otros usuarios cuando está logueado para tener feed completo
  const [publicCommunityReports, setPublicCommunityReports] = useState<TerritorialReportDoc[]>([]);
  useEffect(() => {
    if (!authReady || !user) {
      setPublicCommunityReports([]);
      return;
    }
    const qPublic = query(
      collection(db, 'territorial_reports'),
      where('visibility', '==', 'public'),
      orderBy('createdAt', 'desc'),
      limit(15)
    );
    const unsub = onSnapshot(
      qPublic,
      (snap) => {
        const list: TerritorialReportDoc[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          const rawTs = d.createdAt as { toDate?: () => Date } | undefined;
          list.push({
            id: d.id || docSnap.id,
            nodoId: d.nodoId,
            subnodoId: d.subnodoId,
            subnodoNombre: d.subnodoNombre,
            titulo: d.titulo,
            categoria: d.categoria,
            descripcion: d.descripcion,
            justificacionPublica: d.justificacionPublica,
            estado: d.estado,
            estadoHonesto: normalizeHonestState(d.estadoHonesto || 'comunitario'),
            visibility: d.visibility || 'public',
            ownerId: d.ownerId,
            authorAlias: d.authorAlias || 'Auditor territorial',
            createdAtIso: rawTs?.toDate ? rawTs.toDate().toISOString().slice(0, 10) : undefined,
          });
        });
        setPublicCommunityReports(list);
      },
      () => {
        // Silencioso en caso de que la consulta principal ya cubra los propios
      }
    );
    return () => unsub();
  }, [authReady, user]);

  const combinedNodeReports = useMemo(() => {
    const byId: Record<string, TerritorialReportDoc> = {};
    for (const r of [...firestoreReports, ...publicCommunityReports]) {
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
            createdAtIso: rep.fechaIso.slice(0, 10),
          }))
        : [];
    return [...Object.values(byId), ...seeded];
  }, [firestoreReports, publicCommunityReports, activeNodeId]);

  const mapViewport = useMemo(() => {
    if (searchedSpot) {
      return { center: { lat: searchedSpot.lat, lng: searchedSpot.lng }, zoom: 15 };
    }
    if (panoramicView) {
      return { center: { lat: -30.98, lng: -68.62 }, zoom: 8 };
    }
    if (selectedEntity && selectedEntity.lat !== null && selectedEntity.lng !== null) {
      return {
        center: { lat: selectedEntity.lat, lng: selectedEntity.lng },
        zoom: activeNodeId === 'nodo-capital-san-juan' ? 14 : 12,
      };
    }
    return {
      center: { lat: nodeMeta.centroLat, lng: nodeMeta.centroLng },
      zoom: nodeMeta.defaultZoom,
    };
  }, [searchedSpot, panoramicView, selectedEntity, activeNodeId, nodeMeta]);

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setReportFeedback(null);

    if (!user || !user.emailVerified) {
      setReportFeedback({
        type: 'error',
        text: 'Inicia sesión con tu cuenta verificada de Google (botón Acceso Auditor) para registrar reportes persistentes.',
      });
      return;
    }

    const cleanTitle = reportTitulo.trim().slice(0, 160);
    const cleanDesc = reportDescripcion.trim().slice(0, 1000);
    if (cleanTitle.length < 3 || cleanDesc.length < 5) {
      setReportFeedback({
        type: 'error',
        text: 'Completa un título (mín. 3 caracteres) y una descripción territorial clara (mín. 5 caracteres).',
      });
      return;
    }

    const piiError = detectPIIViolation(`${cleanTitle} ${cleanDesc}`);
    if (piiError) {
      setReportFeedback({ type: 'error', text: piiError });
      return;
    }

    const subObj = subnodoOptions.find((s) => s.id === reportSubnodo) || {
      id: activeNodeId,
      nombre: nodeMeta.nombreCorto,
    };
    const reportId = `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const authorAlias = (user.displayName || 'Auditor Territorial')
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, 'Auditor')
      .slice(0, 80);

    setSubmittingReport(true);
    try {
      await setDoc(doc(db, 'territorial_reports', reportId), {
        id: reportId,
        nodoId: activeNodeId,
        subnodoId: subObj.id.slice(0, 128),
        subnodoNombre: subObj.nombre.slice(0, 160),
        titulo: cleanTitle,
        categoria: reportCategoria,
        descripcion: cleanDesc,
        justificacionPublica: 'Registrado por auditoría vecinal/institucional; pendiente de inspección en campo.',
        estado: 'recibido',
        estadoHonesto: 'comunitario',
        visibility: reportVisibility,
        ownerId: user.uid,
        authorAlias,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setReportTitulo('');
      setReportDescripcion('');
      setReportFeedback({
        type: 'success',
        text: 'Reporte territorial registrado con trazabilidad en Firestore.',
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `territorial_reports/${reportId}`);
    } finally {
      setSubmittingReport(false);
    }
  };

  const handleAdvanceReportStatus = async (rep: TerritorialReportDoc, nextStatus: ReportStatus) => {
    if (!user || rep.ownerId !== user.uid) return;
    setUpdatingReportId(rep.id);
    try {
      await updateDoc(doc(db, 'territorial_reports', rep.id), {
        estado: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `territorial_reports/${rep.id}`);
    } finally {
      setUpdatingReportId(null);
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
                    onChangeNode(nId);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors min-h-[40px] border ${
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
              setPanoramicView((v) => !v);
              setSearchedSpot(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors min-h-[40px] border ${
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
              defaultZoom={mapViewport.zoom}
              gestureHandling="greedy"
              streetViewControl={true}
              mapTypeControl={true}
              fullscreenControl={true}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '100%' }}
            >
              <MapViewportController center={mapViewport.center} zoom={mapViewport.zoom} />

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
                  <span>Auditar ubicación buscada en Street View</span>
                </button>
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
                    <p className="text-[11px] font-mono uppercase tracking-wider text-[#78716C]">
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
                    <ShieldAlert className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="leading-relaxed">{selectedEntity.protectedNotice}</p>
                  </div>
                )}

                {selectedEntity.cautelaGobernanza && (
                  <div className="p-3 rounded-lg bg-[#F4F0E8] border border-[#E7E2D8] text-xs text-[#44403C] leading-relaxed">
                    <span className="font-semibold text-[#9A3412]">Cautela territorial: </span>
                    {selectedEntity.cautelaGobernanza}
                  </div>
                )}

                {/* Metadata estilo catálogo de museo */}
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 border-t border-b border-[#E7E2D8] py-3.5 text-xs">
                  <div>
                    <dt className="text-[11px] font-mono uppercase tracking-wider text-[#78716C]">
                      Subnodo / Área
                    </dt>
                    <dd className="font-medium text-[#1C1917] mt-0.5">
                      {selectedEntity.subnodoNombre}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-mono uppercase tracking-wider text-[#78716C]">
                      Procedencia ADR-035
                    </dt>
                    <dd className="font-medium text-[#1C1917] mt-0.5">
                      {selectedEntity.fuenteProcedencia}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[11px] font-mono uppercase tracking-wider text-[#78716C]">
                      Ubicación / Referencia
                    </dt>
                    <dd className="font-medium text-[#1C1917] mt-0.5">
                      {selectedEntity.direccion}
                    </dd>
                  </div>
                </dl>

                {selectedEntity.equipamientoOAtributos.length > 0 && (
                  <div className="space-y-1.5">
                    <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#78716C]">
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
                </div>

                {/* Índice navegable de entidades filtradas */}
                <div className="pt-3 border-t border-[#E7E2D8] space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#78716C]">
                    <span>Índice de registros ({filteredEntities.length})</span>
                    <span>Clic para enfocar</span>
                  </div>
                  <div className="divide-y divide-[#F4F0E8] border border-[#E7E2D8] rounded-lg max-h-56 overflow-y-auto">
                    {filteredEntities.map((item) => {
                      const active = item.id === selectedEntity.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSearchedSpot(null);
                            setSelectedEntityId(item.id);
                          }}
                          className={`w-full text-left px-3 py-2.5 flex items-center justify-between gap-2 transition-colors ${
                            active ? 'bg-[#F4F0E8] font-semibold' : 'bg-white hover:bg-[#FBF9F5]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs text-[#1C1917] truncate">{item.nombre}</p>
                            <p className="text-[11px] text-[#78716C] truncate">
                              {item.subnodoNombre}
                              {item.coordsProtected ? ' · Sin pin público' : ''}
                            </p>
                          </div>
                          <span
                            className="text-[11px] font-mono text-[#78716C] shrink-0"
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
                    })}
                  </div>
                </div>
              </div>
            )}

            {dossierTab === 'contexto' && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-lg bg-[#F4F0E8] border border-[#E7E2D8] text-xs text-[#44403C]">
                  <p className="font-semibold text-[#1C1917]">{nodeMeta.censo2022Nota}</p>
                </div>

                {activeNodeId === 'nodo-capital-san-juan' && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-[#78716C]">
                      4 Distritos Históricos (Límites Provisionales · Ordenanza en Trámite)
                    </h3>
                    {DISTRITOS_CAPITAL.map((dist) => (
                      <div
                        key={dist.id}
                        className="p-3.5 rounded-lg border border-dashed border-[#A8A29E] bg-[#FBF9F5] space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#1C1917]">{dist.nombre}</span>
                          <HonestStateSignal state="pendiente" compact />
                        </div>
                        <p className="text-xs text-[#57534E]">{dist.denominacionHistorica}</p>
                        <p className="text-[11px] text-[#57534E] leading-relaxed">
                          {dist.antecedentesHistoricos.sintesis}
                        </p>
                        <p className="text-[11px] font-mono text-[#78716C]">
                          RedTulum: {dist.movilidad.lineasRedTulum.join(', ')}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {activeNodeId === 'nodo-caucete-este' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-xs font-mono uppercase tracking-wider text-[#78716C]">
                        Valoración de Accesibilidad · Plaza Área 2 (Ley 24.314)
                      </h3>
                      <div className="divide-y divide-[#E7E2D8] border border-[#E7E2D8] rounded-lg">
                        {DIMENSIONES_VALORACION_PLAZA_HOSPITAL.map((dim) => (
                          <div key={dim.id} className="p-3 text-xs space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[#1C1917]">{dim.nombre}</span>
                              <span className="font-mono font-bold text-[#9A3412] tabular-nums">
                                {dim.puntajeDemo}/5
                              </span>
                            </div>
                            <p className="text-[#57534E]">{dim.descripcion}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xs font-mono uppercase tracking-wider text-[#78716C]">
                        Red Sanitaria CAPS ({CATALOGO_CAPS_DETALLADO.length}) y Badenes Críticos RN 141
                      </h3>
                      {BADENES_CRITICOS_RN141.map((bad) => (
                        <div
                          key={bad.id}
                          className="p-3 rounded-lg bg-[#FEF3C7]/40 border border-[#D97706]/30 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between font-semibold text-[#78350F]">
                            <span>{bad.nombre}</span>
                            <span className="font-mono tabular-nums">km {bad.kmRuta}</span>
                          </div>
                          <p className="text-[#57534E]">{bad.protocoloVial}</p>
                        </div>
                      ))}
                      <p className="text-[11px] text-[#57534E]">
                        Conectividad RedTulum: {LINEAS_REDTULUM_CAUCETE.map((l) => l.codigo).join(' · ')}.
                      </p>
                    </div>
                  </div>
                )}

                {activeNodeId === 'nodo-valle-de-iglesia' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-xs font-mono uppercase tracking-wider text-[#78716C]">
                        Indicadores Hídricos de Cuenca
                      </h3>
                      <div className="divide-y divide-[#E7E2D8] border border-[#E7E2D8] rounded-lg">
                        {HIDRICOS_VIG_SUMMARY.map((h) => (
                          <div key={h.origen} className="p-3 text-xs flex items-center justify-between gap-2">
                            <div>
                              <p className="font-semibold text-[#1C1917]">{h.origen}</p>
                              <p className="text-[#57534E]">{h.calidadUso}</p>
                            </div>
                            <div className="text-right font-mono tabular-nums text-[#1C1917] shrink-0">
                              <p>{h.caudalM3s} m³/s</p>
                              <p className="text-[11px] text-[#78716C]">{h.temperaturaC} °C</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xs font-mono uppercase tracking-wider text-[#78716C]">
                        Distritos Ratificados R1 y Calendario Agroecológico
                      </h3>
                      <p className="text-xs text-[#44403C]">
                        {DISTRITOS_RATIFICADOS_IGLESIA.map((d) => d.nombre).join(' · ')}
                      </p>
                      <div className="divide-y divide-[#E7E2D8] border border-[#E7E2D8] rounded-lg">
                        {CALENDARIO_AGROECOLOGICO_VIG.slice(0, 4).map((cal) => (
                          <div key={cal.epoca} className="p-2.5 text-xs">
                            <span className="font-semibold text-[#9A3412]">{cal.epoca}: </span>
                            <span className="text-[#44403C]">{cal.actividad}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {dossierTab === 'reportes' && (
              <div className="space-y-5">
                <form
                  onSubmit={handleSubmitReport}
                  className="p-4 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold text-[#1C1917] flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
                      <span>Nuevo Reporte Territorial ({nodeMeta.nombreCorto})</span>
                    </h3>
                    {!user && (
                      <button
                        type="button"
                        onClick={signInWithGoogle}
                        disabled={signingIn}
                        className="text-[11px] font-semibold text-[#9A3412] underline hover:text-[#7C2D12]"
                      >
                        {signingIn ? 'Conectando...' : 'Iniciar sesión Google'}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-medium text-[#57534E] mb-1">
                        Categoría
                      </label>
                      <select
                        value={reportCategoria}
                        onChange={(e) => setReportCategoria(e.target.value as ReportCategory)}
                        className="w-full text-xs bg-white border border-[#E7E2D8] rounded-md px-2.5 py-2 text-[#1C1917]"
                      >
                        <option value="Espacio Público">Espacio Público</option>
                        <option value="Accesibilidad">Accesibilidad</option>
                        <option value="Alumbrado">Alumbrado</option>
                        <option value="Vialidad">Vialidad</option>
                        <option value="Hídrico / Pluvial">Hídrico / Pluvial</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#57534E] mb-1">
                        Subnodo
                      </label>
                      <select
                        value={reportSubnodo}
                        onChange={(e) => setReportSubnodo(e.target.value)}
                        className="w-full text-xs bg-white border border-[#E7E2D8] rounded-md px-2.5 py-2 text-[#1C1917]"
                      >
                        {subnodoOptions.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.nombre}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#57534E] mb-1">
                      Título del hallazgo (sin datos personales)
                    </label>
                    <input
                      type="text"
                      value={reportTitulo}
                      onChange={(e) => setReportTitulo(e.target.value)}
                      maxLength={160}
                      placeholder="Ej.: Rampa obstruida en esquina oeste de la plaza"
                      className="w-full text-xs bg-white border border-[#E7E2D8] rounded-md px-2.5 py-2 text-[#1C1917]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#57534E] mb-1">
                      Descripción territorial objetiva
                    </label>
                    <textarea
                      rows={3}
                      value={reportDescripcion}
                      onChange={(e) => setReportDescripcion(e.target.value)}
                      maxLength={1000}
                      placeholder="Describe el estado físico del espacio, acceso o servicio sin incluir nombres ni teléfonos..."
                      className="w-full text-xs bg-white border border-[#E7E2D8] rounded-md px-2.5 py-2 text-[#1C1917]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <select
                      value={reportVisibility}
                      onChange={(e) => setReportVisibility(e.target.value as 'public' | 'private')}
                      aria-label="Visibilidad del reporte"
                      className="text-[11px] bg-white border border-[#E7E2D8] rounded-md px-2 py-1.5 text-[#57534E]"
                    >
                      <option value="public">Visibilidad: Pública</option>
                      <option value="private">Visibilidad: Privada</option>
                    </select>

                    <button
                      type="submit"
                      disabled={submittingReport}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#9A3412] text-white text-xs font-semibold hover:bg-[#7C2D12] disabled:opacity-60 min-h-[38px]"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{submittingReport ? 'Guardando...' : 'Registrar reporte'}</span>
                    </button>
                  </div>

                  {reportFeedback && (
                    <p
                      className={`text-xs flex items-start gap-1.5 ${
                        reportFeedback.type === 'success' ? 'text-[#15803D]' : 'text-[#9A3412]'
                      }`}
                    >
                      {reportFeedback.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      <span>{reportFeedback.text}</span>
                    </p>
                  )}
                </form>

                {/* Lista de Reportes Territoriales */}
                <div className="space-y-3">
                  <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#78716C]">
                    Bitácora de reportes en {nodeMeta.nombreCorto}
                  </h3>
                  {reportReadError && (
                    <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded p-2">
                      {reportReadError}
                    </p>
                  )}
                  {combinedNodeReports.length === 0 ? (
                    <p className="text-xs text-[#78716C] italic">
                      Sin reportes registrados en este nodo todavía.
                    </p>
                  ) : (
                    combinedNodeReports.map((rep) => {
                      const isOwner = Boolean(user && rep.ownerId === user.uid);
                      return (
                        <article
                          key={rep.id}
                          className="p-3.5 rounded-lg border border-[#E7E2D8] bg-white space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[11px] font-mono text-[#78716C]">
                              {rep.categoria} · {rep.subnodoNombre}
                            </span>
                            <HonestStateSignal state={rep.estadoHonesto} compact />
                          </div>
                          <h4 className="text-sm font-semibold text-[#1C1917] leading-snug">
                            {rep.titulo}
                          </h4>
                          <p className="text-xs text-[#44403C] leading-relaxed">
                            {rep.descripcion}
                          </p>
                          <div className="pt-2 border-t border-[#F4F0E8] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#57534E]">
                            <span className="font-mono">
                              Estado: <strong className="text-[#1C1917]">{rep.estado}</strong>
                              {rep.createdAtIso ? ` · ${rep.createdAtIso}` : ''}
                            </span>
                            {isOwner && rep.estado === 'recibido' && (
                              <button
                                type="button"
                                disabled={updatingReportId === rep.id}
                                onClick={() => handleAdvanceReportStatus(rep, 'en_revision')}
                                className="text-[#9A3412] font-semibold hover:underline"
                              >
                                Pasar a revisión
                              </button>
                            )}
                            {isOwner && rep.estado === 'en_revision' && (
                              <button
                                type="button"
                                disabled={updatingReportId === rep.id}
                                onClick={() => handleAdvanceReportStatus(rep, 'resuelto')}
                                className="text-[#15803D] font-semibold hover:underline"
                              >
                                Marcar resuelto
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Route as RouteIcon,
  Camera,
  Landmark,
  ShieldAlert,
  Clock,
  Navigation,
  AlertTriangle,
} from 'lucide-react';
import { NodoId } from '../../../packages/contracts/src/index';
import {
  NODOS_ATLAS_META,
  RUTAS_PATRIMONIALES,
  RutaPatrimonial,
} from '../../data/territorialCatalog';
import { HonestStateSignal } from '../common/HonestStateSignal';
import { AchangoApoyoPanel } from '../stage-vig/AchangoApoyoPanel';
import { StreetViewLabDashboard } from '../streetview-lab/StreetViewLabDashboard';

export interface RutasYLabViewProps {
  activeNodeId: NodoId;
  onChangeNode: (nodeId: NodoId) => void;
  launchPoint?: {
    nodoId: NodoId;
    lat: number;
    lng: number;
    nombre: string;
    direccion: string;
  } | null;
  onOpenStreetViewLab?: (point: {
    nodoId: NodoId;
    lat: number;
    lng: number;
    nombre: string;
    direccion: string;
  }) => void;
}

type RutasSubTab = 'circuitos' | 'streetview' | 'achango';

interface ComputedRouteSummary {
  distanceMeters: number;
  durationMillis: number;
}

interface CachedRouteEntry {
  path: Array<{ lat: number; lng: number }>;
  distanceMeters: number;
  durationMillis: number;
  bounds: { north: number; south: number; east: number; west: number } | null;
}

const ROUTE_CACHE: Record<string, CachedRouteEntry> = {};
const IN_FLIGHT_ROUTES: Record<string, Promise<CachedRouteEntry | null>> = {};

function isQuotaError(err: unknown): boolean {
  const msg = String(err instanceof Error ? err.message : err);
  return (
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('429') ||
    msg.includes('QuotaExceededError')
  );
}

function fitBoundsFromStops(
  mapInstance: google.maps.Map,
  stops: RutaPatrimonial['paradasPublicas']
) {
  if (!stops.length || typeof google === 'undefined' || !google.maps) return;
  const bounds = new google.maps.LatLngBounds();
  for (const s of stops) {
    bounds.extend({ lat: s.lat, lng: s.lng });
  }
  mapInstance.fitBounds(bounds, 48);
}

const PatrimonialRoutePolyline: React.FC<{
  ruta: RutaPatrimonial;
  onSummary: (summary: ComputedRouteSummary | null, errorMsg: string | null) => void;
}> = ({ ruta, onSummary }) => {
  const map = useMap('rutas-patrimoniales-map');
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastAppliedKeyRef = useRef<string | null>(null);
  const onSummaryRef = useRef(onSummary);
  onSummaryRef.current = onSummary;

  const stops = ruta.paradasPublicas;
  const routeKey = `${ruta.id}:${ruta.modoViaje}:${stops.map((s) => `${s.lat},${s.lng}`).join('|')}`;

  useEffect(() => {
    if (!map || !routesLib || stops.length < 2) return;
    if (lastAppliedKeyRef.current === routeKey) return;

    let cancelled = false;
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    const drawCachedEntry = (entry: CachedRouteEntry) => {
      const polyline = new google.maps.Polyline({
        path: entry.path,
        strokeColor: '#9A3412',
        strokeOpacity: 0.9,
        strokeWeight: 5,
      });
      polyline.setMap(map);
      polylinesRef.current = [polyline];
      if (entry.bounds) {
        map.fitBounds(entry.bounds);
      } else {
        fitBoundsFromStops(map, stops);
      }
      onSummaryRef.current(
        {
          distanceMeters: entry.distanceMeters,
          durationMillis: entry.durationMillis,
        },
        null
      );
    };

    const cached = ROUTE_CACHE[routeKey];
    if (cached) {
      lastAppliedKeyRef.current = routeKey;
      drawCachedEntry(cached);
      return;
    }

    const runCompute = async (): Promise<CachedRouteEntry | null> => {
      const origin = { lat: stops[0].lat, lng: stops[0].lng };
      const destination = { lat: stops[stops.length - 1].lat, lng: stops[stops.length - 1].lng };
      const intermediates = stops.slice(1, -1).map((s) => ({
        location: { lat: s.lat, lng: s.lng },
      }));
      const travelMode: google.maps.TravelModeString =
        ruta.modoViaje === 'WALK' ? 'WALKING' : 'DRIVING';

      const { routes } = await routesLib.Route.computeRoutes({
        origin,
        destination,
        ...(intermediates.length > 0 ? { intermediates } : {}),
        travelMode,
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
      });

      if (!routes || routes.length === 0) {
        return null;
      }

      const primaryRoute = routes[0];
      const pathLiterals = (primaryRoute.path || []).map((pt) => {
        const rawPt = pt as unknown as { lat: number | (() => number); lng: number | (() => number) };
        return {
          lat: typeof rawPt.lat === 'function' ? rawPt.lat() : Number(rawPt.lat),
          lng: typeof rawPt.lng === 'function' ? rawPt.lng() : Number(rawPt.lng),
        };
      });
      const boundsLiteral = primaryRoute.viewport ? primaryRoute.viewport.toJSON() : null;

      const entry: CachedRouteEntry = {
        path: pathLiterals,
        distanceMeters: primaryRoute.distanceMeters ?? 0,
        durationMillis: primaryRoute.durationMillis ?? 0,
        bounds: boundsLiteral,
      };
      ROUTE_CACHE[routeKey] = entry;
      return entry;
    };

    let promise = IN_FLIGHT_ROUTES[routeKey];
    if (!promise) {
      promise = runCompute().finally(() => {
        delete IN_FLIGHT_ROUTES[routeKey];
      });
      IN_FLIGHT_ROUTES[routeKey] = promise;
    }

    promise
      .then((entry) => {
        if (cancelled) return;
        lastAppliedKeyRef.current = routeKey;
        if (!entry) {
          fitBoundsFromStops(map, stops);
          onSummaryRef.current(null, 'No se pudo trazar la ruta vial entre las paradas.');
          return;
        }
        drawCachedEntry(entry);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        lastAppliedKeyRef.current = routeKey;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        fitBoundsFromStops(map, stops);
        onSummaryRef.current(
          null,
          'Ruta vial no disponible temporalmente (se muestran las paradas públicas verificadas).'
        );
      });

    return () => {
      cancelled = true;
    };
  }, [map, routesLib, routeKey, ruta.modoViaje, stops]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
};

export const RutasYLabView: React.FC<RutasYLabViewProps> = ({
  activeNodeId,
  onChangeNode,
  launchPoint = null,
  onOpenStreetViewLab,
}) => {
  const [subTab, setSubTab] = useState<RutasSubTab>(launchPoint ? 'streetview' : 'circuitos');
  const [selectedRouteId, setSelectedRouteId] = useState<string>(
    () =>
      RUTAS_PATRIMONIALES.find((r) => r.nodoId === activeNodeId)?.id || RUTAS_PATRIMONIALES[0].id
  );
  const [localLaunchPoint, setLocalLaunchPoint] = useState(launchPoint);
  const [routeSummary, setRouteSummary] = useState<ComputedRouteSummary | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);

  useEffect(() => {
    if (launchPoint) {
      setLocalLaunchPoint(launchPoint);
      setSubTab('streetview');
    }
  }, [launchPoint]);

  useEffect(() => {
    const matchForNode = RUTAS_PATRIMONIALES.find((r) => r.nodoId === activeNodeId);
    if (matchForNode) {
      setSelectedRouteId(matchForNode.id);
    }
  }, [activeNodeId]);

  const activeRoute = useMemo(
    () =>
      RUTAS_PATRIMONIALES.find((r) => r.id === selectedRouteId) || RUTAS_PATRIMONIALES[0],
    [selectedRouteId]
  );

  const openStopInStreetView = (stop: RutaPatrimonial['paradasPublicas'][number]) => {
    onChangeNode(activeRoute.nodoId);
    const payload = {
      nodoId: activeRoute.nodoId,
      lat: stop.lat,
      lng: stop.lng,
      nombre: stop.nombre,
      direccion: stop.rol,
    };
    if (onOpenStreetViewLab) {
      onOpenStreetViewLab(payload);
      return;
    }
    setLocalLaunchPoint(payload);
    setSubTab('streetview');
  };

  return (
    <section className="space-y-6" aria-label="Rutas Patrimoniales, Capilla de Achango y Laboratorio Street View">
      {/* Cabecera Editorial + Selector de Experiencia */}
      <div className="border-b border-[#E7E2D8] pb-5 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
            Trazado Vial Público · Memoria Constructiva · Evolución Multimodal T0 → T1
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917] tracking-tight">
            Rutas Patrimoniales & Laboratorio Visual IA
          </h1>
          <p className="text-sm text-[#57534E] leading-relaxed">
            Integra circuitos viales calculados sobre caminos públicos (Routes API), la estación de
            apoyo sin recaudación a la Capilla de Achango (MHN) y la auditoría temporal Street View
            con Gemini IA y firma SHA-256.
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-2 shrink-0"
          role="tablist"
          aria-label="Herramientas de rutas patrimoniales y Capilla de Achango"
        >
          {[
            { id: 'circuitos' as RutasSubTab, label: 'Circuitos Patrimoniales', icon: RouteIcon },
            { id: 'achango' as RutasSubTab, label: 'Capilla de Achango (MHN)', icon: Landmark },
            ...(!onOpenStreetViewLab
              ? [{ id: 'streetview' as RutasSubTab, label: 'Laboratorio Street View IA', icon: Camera }]
              : []),
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors min-h-[40px] border ${
                  active
                    ? 'bg-[#1C1917] text-white border-[#1C1917]'
                    : 'bg-white text-[#1C1917] border-[#E7E2D8] hover:bg-[#F4F0E8]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-[#9A3412]" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}

          {onOpenStreetViewLab && (
            <button
              type="button"
              onClick={() => {
                const firstStop = activeRoute.paradasPublicas[0];
                if (firstStop) openStopInStreetView(firstStop);
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors min-h-[40px] border bg-[#FFF7ED] text-[#9A3412] border-[#9A3412]/40 hover:bg-[#FFEDD5]"
            >
              <Camera className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Abrir en Lab Street View IA</span>
            </button>
          )}
        </div>
      </div>

      {/* Subvista 1: Circuitos Patrimoniales con Google Routes API */}
      {subTab === 'circuitos' && (
        <div className="space-y-5">
          {/* Selector de los 3 Circuitos */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {RUTAS_PATRIMONIALES.map((ruta) => {
              const isSelected = ruta.id === activeRoute.id;
              return (
                <button
                  key={ruta.id}
                  type="button"
                  onClick={() => {
                    setSelectedRouteId(ruta.id);
                    onChangeNode(ruta.nodoId);
                  }}
                  className={`text-left p-4 rounded-xl border transition-colors flex flex-col justify-between gap-2 ${
                    isSelected
                      ? 'bg-[#F4F0E8] border-[#9A3412]'
                      : 'bg-white border-[#E7E2D8] hover:border-[#A8A29E]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412] font-semibold">
                      {NODOS_ATLAS_META[ruta.nodoId].nombreCorto}
                    </span>
                    <HonestStateSignal state={ruta.estadoHonesto} compact />
                  </div>
                  <h2 className="font-editorial text-base font-semibold text-[#1C1917] leading-snug">
                    {ruta.titulo}
                  </h2>
                  <p className="text-xs text-[#57534E] line-clamp-2">{ruta.subtitulo}</p>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Mapa del Circuito (Routes API) */}
            <div className="lg:col-span-7 bg-white border border-[#E7E2D8] rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E7E2D8] bg-[#F4F0E8]/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#1C1917] flex items-center gap-1.5">
                  <Navigation className="w-4 h-4 text-[#9A3412]" aria-hidden="true" />
                  <span>{activeRoute.titulo}</span>
                </span>
                {routeSummary ? (
                  <span className="font-mono text-[#1C1917] tabular-nums">
                    {(routeSummary.distanceMeters / 1000).toFixed(1)} km ·{' '}
                    {Math.max(1, Math.round(routeSummary.durationMillis / 60000))} min est.
                  </span>
                ) : (
                  <span className="font-mono text-[#78716C] flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Calculando traza vial...</span>
                  </span>
                )}
              </div>

              <div className="w-full h-[420px] lg:h-[520px] relative">
                <GoogleMap
                  id="rutas-patrimoniales-map"
                  mapId="DEMO_MAP_ID"
                  defaultCenter={{
                    lat: activeRoute.paradasPublicas[0].lat,
                    lng: activeRoute.paradasPublicas[0].lng,
                  }}
                  defaultZoom={12}
                  gestureHandling="greedy"
                  fullscreenControl={true}
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  style={{ width: '100%', height: '100%' }}
                >
                  <PatrimonialRoutePolyline
                    ruta={activeRoute}
                    onSummary={(summary, errMsg) => {
                      setRouteSummary(summary);
                      setRouteError(errMsg);
                    }}
                  />
                  {activeRoute.paradasPublicas.map((stop) => (
                    <AdvancedMarker
                      key={`${activeRoute.id}-${stop.orden}`}
                      position={{ lat: stop.lat, lng: stop.lng }}
                      title={`${stop.orden}. ${stop.nombre}`}
                    >
                      <Pin
                        background="#9A3412"
                        borderColor="#FFF7ED"
                        glyphColor="#FFFFFF"
                        glyph={String(stop.orden)}
                      />
                    </AdvancedMarker>
                  ))}
                </GoogleMap>
              </div>

              {routeError && (
                <div className="px-4 py-2.5 border-t border-[#E7E2D8] bg-[#FEF3C7]/60 text-xs text-[#78350F] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{routeError}</span>
                </div>
              )}
            </div>

            {/* Itinerario Editorial + Paradas Protegidas ADR-036 */}
            <aside className="lg:col-span-5 bg-white border border-[#E7E2D8] rounded-xl p-5 space-y-4">
              <div className="space-y-1.5 border-b border-[#E7E2D8] pb-3.5">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#78716C]">
                  Itinerario público verificado ({activeRoute.paradasPublicas.length} paradas)
                </p>
                <p className="text-xs text-[#44403C] leading-relaxed">{activeRoute.resumen}</p>
              </div>

              {activeRoute.alertaTerritorial && (
                <div className="p-3 rounded-lg bg-[#FEF3C7]/60 border border-[#D97706]/40 text-xs text-[#78350F] leading-relaxed">
                  <strong>Advertencia territorial:</strong> {activeRoute.alertaTerritorial}
                </div>
              )}

              <ol className="divide-y divide-[#E7E2D8] border border-[#E7E2D8] rounded-lg">
                {activeRoute.paradasPublicas.map((stop) => (
                  <li key={stop.orden} className="p-3.5 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1C1917]">
                        <span className="font-mono text-[#9A3412] mr-1.5">
                          0{stop.orden}.
                        </span>
                        {stop.nombre}
                      </span>
                      <button
                        type="button"
                        onClick={() => openStopInStreetView(stop)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9A3412] hover:underline shrink-0"
                      >
                        <Camera className="w-3 h-3" aria-hidden="true" />
                        <span>Street View</span>
                      </button>
                    </div>
                    <p className="text-xs text-[#57534E]">{stop.rol}</p>
                    <p className="text-[11px] font-mono text-[#78716C] tabular-nums">
                      WGS-84 público: {stop.lat.toFixed(4)}, {stop.lng.toFixed(4)}
                    </p>
                  </li>
                ))}
              </ol>

              {activeRoute.paradasProtegidasAdr036.length > 0 && (
                <div className="space-y-2 pt-2">
                  <h3 className="text-[11px] font-mono uppercase tracking-wider text-[#9A3412] flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sitios excluidos del ruteo GPS (Resguardo ADR-036)</span>
                  </h3>
                  {activeRoute.paradasProtegidasAdr036.map((prot) => (
                    <div
                      key={prot.nombre}
                      className="p-3 rounded-lg bg-[#F4F0E8] border border-[#E7E2D8] text-xs space-y-1"
                    >
                      <p className="font-semibold text-[#1C1917]">{prot.nombre}</p>
                      <p className="text-[#44403C]">{prot.motivo}</p>
                      <p className="text-[11px] font-mono text-[#78716C]">{prot.marcoLegal}</p>
                    </div>
                  ))}
                </div>
              )}
            </aside>
          </div>
        </div>
      )}

      {/* Subvista 2: Laboratorio Street View & Gemini IA */}
      {subTab === 'streetview' && (
        <StreetViewLabDashboard
          activeNodeId={activeNodeId}
          onChangeNode={onChangeNode}
          launchPoint={localLaunchPoint}
        />
      )}

      {/* Subvista 3: Estación Capilla de Achango (MHN) sin recaudación */}
      {subTab === 'achango' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-white border border-[#E7E2D8] text-xs text-[#44403C] flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-[#9A3412] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong>Principio VIG-009:</strong> DELocalSoy.AR no recauda fondos ni administra
              dinero. Esta estación aporta visibilidad estructurada del deterioro del adobe,
              divergencias cronológicas honestas y trazabilidad institucional verificable.
            </p>
          </div>
          <AchangoApoyoPanel />
        </div>
      )}
    </section>
  );
};

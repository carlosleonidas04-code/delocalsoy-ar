import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Compass, MapPin, Search, AlertTriangle, Calendar, Navigation } from 'lucide-react';
import { PuntoEspacialMuestreo } from './streetViewLabData';

export interface HistoricalEpochOption {
  panoId: string;
  label: string;
  dateCode: string;
}

export interface StreetViewCameraState {
  panoId: string;
  captureDate: string;
  heading: number;
  pitch: number;
  fov: number;
  description: string;
  availableEpochs: HistoricalEpochOption[];
  hasCoverage: boolean;
}

interface StreetViewMapAndPanoProps {
  points: PuntoEspacialMuestreo[];
  selectedPoint: PuntoEspacialMuestreo;
  cameraState: StreetViewCameraState;
  activeEpochPanoId: string | null;
  onSelectPoint: (point: PuntoEspacialMuestreo) => void;
  onCreateCustomPoint: (lat: number, lng: number, label?: string, address?: string) => void;
  onCameraUpdate: (next: Partial<StreetViewCameraState>) => void;
  onSelectEpochPano: (panoId: string, dateCode: string) => void;
}

function formatEpochDate(rawTimeItem: Record<string, unknown>, fallbackIndex: number): string {
  for (const val of Object.values(rawTimeItem)) {
    if (val instanceof Date && !Number.isNaN(val.getTime())) {
      const y = val.getFullYear();
      const m = String(val.getMonth() + 1).padStart(2, '0');
      return `${y}-${m}`;
    }
    if (typeof val === 'string' && /^\d{4}-\d{2}/.test(val)) {
      return val.slice(0, 7);
    }
  }
  return `Época ${fallbackIndex + 1}`;
}

function isQuotaError(err: unknown): boolean {
  const msg = String(err instanceof Error ? err.message : err);
  return (
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('429') ||
    msg.includes('QuotaExceededError')
  );
}

const PlacesSearchBar: React.FC<{
  onPlaceSelected: (lat: number, lng: number, name: string, address: string) => void;
}> = ({ onPlaceSelected }) => {
  const placesLib = useMapsLibrary('places');
  const [queryText, setQueryText] = useState('');
  const [suggestions, setSuggestions] = useState<
    Array<{ placeId: string; text: string; suggestion: google.maps.places.AutocompleteSuggestion }>
  >([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const lastFetchedQueryRef = useRef<string>('');

  useEffect(() => {
    if (!placesLib) return;
    const trimmed = queryText.trim();
    if (trimmed.length < 3) {
      setSuggestions([]);
      setSearchError(null);
      return;
    }
    if (lastFetchedQueryRef.current === trimmed) return;

    const timer = setTimeout(async () => {
      lastFetchedQueryRef.current = trimmed;
      setSearching(true);
      setSearchError(null);
      try {
        if (!sessionTokenRef.current) {
          sessionTokenRef.current = new placesLib.AutocompleteSessionToken();
        }
        const response = await placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: trimmed,
          sessionToken: sessionTokenRef.current,
          includedRegionCodes: ['ar'],
          locationBias: {
            center: { lat: -31.5375, lng: -68.5252 },
            radius: 50000,
          },
        });
        const items = (response.suggestions || [])
          .filter((s) => s.placePrediction)
          .slice(0, 5)
          .map((s) => ({
            placeId: s.placePrediction!.placeId,
            text: s.placePrediction!.text.text,
            suggestion: s,
          }));
        setSuggestions(items);
      } catch (err: unknown) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setSearchError('No se pudieron obtener sugerencias de lugares.');
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [placesLib, queryText]);

  const handleChooseSuggestion = async (item: {
    placeId: string;
    text: string;
    suggestion: google.maps.places.AutocompleteSuggestion;
  }) => {
    if (!item.suggestion.placePrediction) return;
    try {
      const place = item.suggestion.placePrediction.toPlace();
      await place.fetchFields({
        fields: ['displayName', 'formattedAddress', 'location'],
      });
      sessionTokenRef.current = null;
      if (place.location) {
        const lat = place.location.lat();
        const lng = place.location.lng();
        onPlaceSelected(
          lat,
          lng,
          place.displayName || item.text,
          place.formattedAddress || item.text
        );
        setQueryText(place.displayName || item.text);
        setSuggestions([]);
      }
    } catch (err: unknown) {
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      setSearchError('No se pudieron cargar las coordenadas del lugar.');
    }
  };

  return (
    <div className="relative w-full">
      <div className="flex items-center gap-2 bg-white border border-stone-300 rounded-lg px-3 py-2 focus-within:border-stone-900 transition-colors">
        <Search className="w-4 h-4 text-stone-400 shrink-0" />
        <input
          type="text"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder="Buscar calle, plaza o comercio en San Juan..."
          className="w-full text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none bg-transparent"
        />
        {searching && (
          <span className="text-[11px] font-mono text-stone-400 shrink-0">Buscando...</span>
        )}
      </div>

      {searchError && (
        <p className="text-[11px] text-amber-800 mt-1">{searchError}</p>
      )}

      {suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 top-full mt-1 z-30 bg-white border border-stone-200 rounded-lg shadow-lg divide-y divide-stone-100 max-h-56 overflow-y-auto">
          {suggestions.map((item) => (
            <li key={item.placeId}>
              <button
                type="button"
                onClick={() => handleChooseSuggestion(item)}
                className="w-full text-left px-3 py-2 text-xs text-stone-700 hover:bg-stone-50 flex items-center gap-2"
              >
                <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                <span className="truncate">{item.text}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export const StreetViewMapAndPano: React.FC<StreetViewMapAndPanoProps> = ({
  points,
  selectedPoint,
  cameraState,
  activeEpochPanoId,
  onSelectPoint,
  onCreateCustomPoint,
  onCameraUpdate,
  onSelectEpochPano,
}) => {
  const map = useMap('streetview-lab-map');
  const streetViewLib = useMapsLibrary('streetView');

  const panoContainerRef = useRef<HTMLDivElement | null>(null);
  const panoramaRef = useRef<google.maps.StreetViewPanorama | null>(null);
  const onCameraUpdateRef = useRef(onCameraUpdate);
  onCameraUpdateRef.current = onCameraUpdate;

  const lastLookupKeyRef = useRef<string | null>(null);
  const [svStatusMessage, setSvStatusMessage] = useState<string | null>(null);
  const [loadingPano, setLoadingPano] = useState(false);

  const selectedLat = selectedPoint.lat;
  const selectedLng = selectedPoint.lng;
  const targetHeading = cameraState.heading;
  const targetPitch = cameraState.pitch;
  const targetZoom = Math.max(0, Math.min(3, Math.round((120 - cameraState.fov) / 30)));

  // Pan map smoothly when selected point changes
  useEffect(() => {
    if (!map) return;
    map.panTo({ lat: selectedLat, lng: selectedLng });
  }, [map, selectedLat, selectedLng]);

  // Initialize imperative StreetViewPanorama once streetViewLib and container exist
  useEffect(() => {
    if (!streetViewLib || !panoContainerRef.current || panoramaRef.current) return;

    const pano = new streetViewLib.StreetViewPanorama(panoContainerRef.current, {
      position: { lat: selectedLat, lng: selectedLng },
      pov: { heading: targetHeading, pitch: targetPitch },
      zoom: 1,
      addressControl: true,
      fullscreenControl: true,
      motionTracking: false,
      motionTrackingControl: false,
      linksControl: true,
      panControl: true,
      zoomControl: true,
      visible: true,
    });

    panoramaRef.current = pano;

    const povListener = pano.addListener('pov_changed', () => {
      const pov = pano.getPov();
      const zoom = pano.getZoom() ?? 1;
      const computedFov = Math.max(25, Math.min(120, Math.round(120 - zoom * 30)));
      onCameraUpdateRef.current({
        heading: Math.round(((pov.heading % 360) + 360) % 360),
        pitch: Math.round(Math.max(-90, Math.min(90, pov.pitch))),
        fov: computedFov,
      });
    });

    const panoListener = pano.addListener('pano_changed', () => {
      const currentPano = pano.getPano();
      if (currentPano) {
        onCameraUpdateRef.current({ panoId: currentPano, hasCoverage: true });
      }
    });

    if (map) {
      map.setStreetView(pano);
    }

    return () => {
      povListener.remove();
      panoListener.remove();
    };
  }, [streetViewLib, map, selectedLat, selectedLng, targetHeading, targetPitch]);

  // Link StreetViewPanorama to map if map initializes after panorama
  useEffect(() => {
    if (map && panoramaRef.current) {
      map.setStreetView(panoramaRef.current);
    }
  }, [map]);

  // Query StreetViewService for metadata and historical snapshots on coordinate or explicit epoch changes
  useEffect(() => {
    if (!streetViewLib) return;
    const lookupKey = `${selectedLat.toFixed(6)},${selectedLng.toFixed(6)}|${activeEpochPanoId || 'latest'}`;
    if (lastLookupKeyRef.current === lookupKey) return;
    lastLookupKeyRef.current = lookupKey;

    let cancelled = false;
    setLoadingPano(true);
    setSvStatusMessage(null);

    const svService = new streetViewLib.StreetViewService();
    const request: google.maps.StreetViewLocationRequest | google.maps.StreetViewPanoRequest =
      activeEpochPanoId
        ? { pano: activeEpochPanoId }
        : { location: { lat: selectedLat, lng: selectedLng }, radius: 80 };

    svService
      .getPanorama(request)
      .then(({ data }) => {
        if (cancelled) return;
        const panoId = data.location?.pano || '';
        const imageDate = (data as unknown as { imageDate?: string }).imageDate || 'Fecha no informada';
        const rawTime = (data as unknown as { time?: Array<Record<string, unknown>> }).time;

        const epochs: HistoricalEpochOption[] = [];
        if (Array.isArray(rawTime)) {
          rawTime.forEach((entry, idx) => {
            const p = typeof entry.pano === 'string' ? entry.pano : '';
            if (p) {
              const dateCode = formatEpochDate(entry, idx);
              epochs.push({
                panoId: p,
                dateCode,
                label: dateCode,
              });
            }
          });
        }
        if (panoId && !epochs.some((e) => e.panoId === panoId)) {
          epochs.push({ panoId, dateCode: imageDate, label: imageDate });
        }

        if (panoramaRef.current && panoId) {
          panoramaRef.current.setPano(panoId);
          panoramaRef.current.setPov({
            heading: targetHeading,
            pitch: targetPitch,
          });
          panoramaRef.current.setVisible(true);
        }

        onCameraUpdateRef.current({
          panoId,
          captureDate: imageDate,
          description: data.location?.description || selectedPoint.nombre,
          availableEpochs: epochs,
          hasCoverage: Boolean(panoId),
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setSvStatusMessage(
          'Sin cobertura Street View dentro de 80 m de esta coordenada. Haz clic en una vía cercana o adjunta una foto de relevo en campo.'
        );
        onCameraUpdateRef.current({
          panoId: '',
          captureDate: 'Sin cobertura',
          availableEpochs: [],
          hasCoverage: false,
        });
      })
      .finally(() => {
        if (!cancelled) setLoadingPano(false);
      });

    return () => {
      cancelled = true;
    };
  }, [streetViewLib, selectedLat, selectedLng, activeEpochPanoId, selectedPoint.nombre, targetHeading, targetPitch]);

  const applyPov = useCallback((heading: number, pitch: number, fov?: number) => {
    const nextFov = fov ?? cameraState.fov;
    if (panoramaRef.current) {
      panoramaRef.current.setPov({ heading, pitch });
      if (fov !== undefined) {
        const z = Math.max(0, Math.min(3, Math.round((120 - fov) / 30)));
        panoramaRef.current.setZoom(z);
      }
    }
    onCameraUpdate({ heading, pitch, fov: nextFov });
  }, [cameraState.fov, onCameraUpdate]);

  const cardinalButtons = [
    { label: 'N 0°', heading: 0 },
    { label: 'E 90°', heading: 90 },
    { label: 'S 180°', heading: 180 },
    { label: 'O 270°', heading: 270 },
  ];

  return (
    <div className="space-y-4">
      {/* Barra superior de búsqueda Places API (New) + parámetros activos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
        <div className="lg:col-span-6">
          <PlacesSearchBar
            onPlaceSelected={(lat, lng, name, address) => {
              onCreateCustomPoint(lat, lng, name, address);
            }}
          />
        </div>
        <div className="lg:col-span-6 flex flex-wrap items-center justify-start lg:justify-end gap-3 text-xs font-mono text-stone-600 tabular-nums">
          <span>
            WGS-84: {selectedLat.toFixed(5)}, {selectedLng.toFixed(5)}
          </span>
          <span aria-hidden="true">·</span>
          <span>Azimut: {cameraState.heading}°</span>
          <span aria-hidden="true">·</span>
          <span>Captura: {cameraState.captureDate || '—'}</span>
        </div>
      </div>

      {/* Grilla 2 columnas equilibrada: Mapa + Visor Street View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Panel Izquierdo: Mapa interactivo SRID 4326 */}
        <div className="lg:col-span-5 flex flex-col border border-stone-200 rounded-xl bg-white overflow-hidden">
          <div className="px-4 py-2.5 border-b border-stone-200 flex items-center justify-between gap-2 bg-stone-50">
            <span className="text-xs font-semibold text-stone-800 whitespace-nowrap">
              Cartografía de Muestreo (SRID 4326)
            </span>
            <span className="text-[11px] font-mono text-stone-500 whitespace-nowrap">
              Clic en mapa para nuevo punto
            </span>
          </div>
          <div className="w-full h-[380px] lg:h-[460px] relative">
            <GoogleMap
              id="streetview-lab-map"
              mapId="DEMO_MAP_ID"
              defaultCenter={{ lat: selectedLat, lng: selectedLng }}
              defaultZoom={15}
              gestureHandling="greedy"
              streetViewControl={true}
              mapTypeControl={true}
              fullscreenControl={false}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              onClick={(e) => {
                if (e.detail.latLng) {
                  onCreateCustomPoint(e.detail.latLng.lat, e.detail.latLng.lng);
                }
              }}
              style={{ width: '100%', height: '100%' }}
            >
              {points.map((pt) => {
                const isSelected = pt.id === selectedPoint.id;
                return (
                  <AdvancedMarker
                    key={pt.id}
                    position={{ lat: pt.lat, lng: pt.lng }}
                    title={pt.nombre}
                    onClick={() => onSelectPoint(pt)}
                  >
                    <Pin
                      background={isSelected ? '#1C1917' : '#059669'}
                      borderColor={isSelected ? '#F59E0B' : '#ECFDF5'}
                      glyphColor="#FFFFFF"
                      scale={isSelected ? 1.25 : 0.95}
                    />
                  </AdvancedMarker>
                );
              })}
            </GoogleMap>
          </div>
        </div>

        {/* Panel Derecho: Visor Street View Panorama + Controles Temporales y Cardinales */}
        <div className="lg:col-span-7 flex flex-col border border-stone-200 rounded-xl bg-white overflow-hidden">
          <div className="px-4 py-2.5 border-b border-stone-200 flex flex-wrap items-center justify-between gap-2 bg-stone-50">
            <div className="flex items-center gap-2 min-w-0">
              <Compass className="w-4 h-4 text-stone-700 shrink-0" />
              <span className="text-xs font-semibold text-stone-800 truncate">
                {selectedPoint.nombre}
              </span>
            </div>

            {/* Botones de rumbo cardinal */}
            <div className="flex items-center gap-1 p-0.5 bg-stone-200/70 rounded-lg">
              {cardinalButtons.map((btn) => {
                const active = Math.abs(cameraState.heading - btn.heading) <= 15;
                return (
                  <button
                    key={btn.heading}
                    type="button"
                    onClick={() => applyPov(btn.heading, cameraState.pitch)}
                    className={`px-2 py-1 text-[11px] font-mono font-semibold rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-700 hover:bg-white'
                    }`}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Contenedor del Panorama con altura explícita (CF2) */}
          <div className="relative w-full h-[320px] lg:h-[396px] bg-stone-900">
            <div
              ref={panoContainerRef}
              className="w-full h-full"
              style={{ display: cameraState.hasCoverage || loadingPano ? 'block' : 'none' }}
            />

            {loadingPano && (
              <div className="absolute inset-0 bg-stone-900/60 flex items-center justify-center text-xs font-mono text-stone-200">
                Consultando cobertura Street View...
              </div>
            )}

            {!loadingPano && !cameraState.hasCoverage && (
              <div className="absolute inset-0 bg-stone-900 text-stone-200 flex flex-col items-center justify-center p-6 text-center space-y-3">
                <AlertTriangle className="w-7 h-7 text-amber-400" />
                <p className="text-sm font-semibold text-white max-w-md">
                  Sin cobertura Street View en este punto exacto
                </p>
                <p className="text-xs text-stone-300 max-w-md leading-relaxed">
                  {svStatusMessage ||
                    'Algunos tramos cordilleranos o peatonales no cuentan con captura de vehículo. Selecciona una ruta cercana en el mapa o adjunta una fotografía de campo abajo.'}
                </p>
              </div>
            )}
          </div>

          {/* Barra inferior: Épocas Históricas de Captura + Inclinación/Zoom */}
          <div className="px-4 py-2.5 border-t border-stone-200 bg-white flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-medium text-stone-500 flex items-center gap-1 whitespace-nowrap">
                <Calendar className="w-3.5 h-3.5" />
                Épocas disponibles:
              </span>
              {cameraState.availableEpochs.length > 0 ? (
                <div className="flex items-center gap-1 flex-wrap">
                  {cameraState.availableEpochs.slice(-6).map((ep) => {
                    const isCurrent = cameraState.panoId === ep.panoId;
                    return (
                      <button
                        key={ep.panoId}
                        type="button"
                        onClick={() => onSelectEpochPano(ep.panoId, ep.dateCode)}
                        className={`px-2 py-1 rounded text-[11px] font-mono tabular-nums border transition-colors whitespace-nowrap ${
                          isCurrent
                            ? 'bg-stone-900 text-white border-stone-900'
                            : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        {ep.label}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <span className="text-[11px] font-mono text-stone-400">
                  {cameraState.hasCoverage ? cameraState.captureDate : 'Sin registro'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-[11px] font-mono text-stone-600">
              <Navigation className="w-3.5 h-3.5 text-stone-400" />
              <span>Pitch {cameraState.pitch}°</span>
              <button
                type="button"
                onClick={() => applyPov(cameraState.heading, 0, 90)}
                className="px-2 py-1 rounded border border-stone-200 hover:bg-stone-100 text-stone-700 font-sans font-medium"
              >
                Nivelar cámara
              </button>
              <span className="hidden sm:inline text-stone-400">Zoom {targetZoom}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

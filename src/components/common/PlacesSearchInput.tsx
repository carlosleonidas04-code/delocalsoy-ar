import React, { useEffect, useRef, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { Search, MapPin, X } from 'lucide-react';

interface PlacesSearchInputProps {
  placeholder?: string;
  biasCenter?: { lat: number; lng: number };
  onPlaceSelected: (lat: number, lng: number, name: string, address: string) => void;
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

/**
 * Buscador territorial con Places API (New): AutocompleteSuggestion + Place.fetchFields
 * restringido a Argentina ('ar') y con sesgo hacia la provincia de San Juan.
 */
export const PlacesSearchInput: React.FC<PlacesSearchInputProps> = ({
  placeholder = 'Buscar calle, plaza, localidad o comercio en San Juan...',
  biasCenter = { lat: -31.5375, lng: -68.5252 },
  onPlaceSelected,
}) => {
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
            center: biasCenter,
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
  }, [placesLib, queryText, biasCenter]);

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
        onPlaceSelected(
          place.location.lat(),
          place.location.lng(),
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
      <div className="flex items-center gap-2 bg-white border border-[#E7E2D8] rounded-lg px-3 py-2 min-h-[40px] focus-within:border-[#9A3412] transition-colors">
        <Search className="w-4 h-4 text-[#78716C] shrink-0" aria-hidden="true" />
        <input
          type="text"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder={placeholder}
          aria-label="Buscar ubicación territorial en San Juan"
          className="w-full text-xs text-[#1C1917] placeholder:text-[#78716C] focus:outline-none bg-transparent"
        />
        {searching && (
          <span className="text-[11px] font-mono text-[#78716C] shrink-0">Buscando...</span>
        )}
        {queryText && !searching && (
          <button
            type="button"
            onClick={() => {
              setQueryText('');
              setSuggestions([]);
              lastFetchedQueryRef.current = '';
            }}
            aria-label="Limpiar búsqueda"
            className="text-[#78716C] hover:text-[#1C1917] p-0.5 rounded"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {searchError && (
        <p className="text-[11px] text-[#9A3412] mt-1">{searchError}</p>
      )}

      {suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 top-full mt-1 z-30 bg-white border border-[#E7E2D8] rounded-lg shadow-lg divide-y divide-[#F4F0E8] max-h-60 overflow-y-auto">
          {suggestions.map((item) => (
            <li key={item.placeId}>
              <button
                type="button"
                onClick={() => handleChooseSuggestion(item)}
                className="w-full text-left px-3 py-2.5 text-xs text-[#1C1917] hover:bg-[#FBF9F5] flex items-center gap-2"
              >
                <MapPin className="w-3.5 h-3.5 text-[#9A3412] shrink-0" aria-hidden="true" />
                <span className="truncate">{item.text}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

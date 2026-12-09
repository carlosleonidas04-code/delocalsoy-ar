import React, { useEffect, useId, useRef, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { Search, MapPin, X } from 'lucide-react';

interface PlacesSearchInputProps {
  placeholder?: string;
  biasCenter?: { lat: number; lng: number };
  onPlaceSelected: (lat: number, lng: number, name: string, address: string) => void;
}

interface PlaceSuggestionItem {
  placeId: string;
  text: string;
  suggestion: google.maps.places.AutocompleteSuggestion;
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
 * restringido a Argentina ('ar'), con sesgo hacia San Juan y navegación accesible por teclado.
 */
export const PlacesSearchInput: React.FC<PlacesSearchInputProps> = ({
  placeholder = 'Buscar calle, plaza, localidad o comercio en San Juan...',
  biasCenter = { lat: -31.5375, lng: -68.5252 },
  onPlaceSelected,
}) => {
  const placesLib = useMapsLibrary('places');
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [queryText, setQueryText] = useState('');
  const [suggestions, setSuggestions] = useState<PlaceSuggestionItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const lastFetchedQueryRef = useRef<string>('');

  const biasLat = biasCenter.lat;
  const biasLng = biasCenter.lng;

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setSuggestions([]);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (!placesLib) return;
    const trimmed = queryText.trim();
    if (trimmed.length < 3) {
      setSuggestions([]);
      setActiveIndex(-1);
      setSearchError(null);
      return;
    }
    if (lastFetchedQueryRef.current === trimmed) return;

    let cancelled = false;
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
            center: { lat: biasLat, lng: biasLng },
            radius: 50000,
          },
        });
        if (cancelled) return;
        const items = (response.suggestions || [])
          .filter((s) => s.placePrediction)
          .slice(0, 5)
          .map((s) => ({
            placeId: s.placePrediction!.placeId,
            text: s.placePrediction!.text.text,
            suggestion: s,
          }));
        setSuggestions(items);
        setActiveIndex(-1);
      } catch (err: unknown) {
        if (cancelled) return;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setSearchError('No se pudieron obtener sugerencias de lugares.');
        setSuggestions([]);
        setActiveIndex(-1);
      } finally {
        if (!cancelled) {
          setSearching(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [placesLib, queryText, biasLat, biasLng]);

  const handleChooseSuggestion = async (item: PlaceSuggestionItem) => {
    if (!item.suggestion.placePrediction) return;
    try {
      const place = item.suggestion.placePrediction.toPlace();
      await place.fetchFields({
        fields: ['displayName', 'formattedAddress', 'location'],
      });
      sessionTokenRef.current = null;
      if (place.location) {
        const displayName = place.displayName || item.text;
        lastFetchedQueryRef.current = displayName;
        onPlaceSelected(
          place.location.lat(),
          place.location.lng(),
          displayName,
          place.formattedAddress || item.text
        );
        setQueryText(displayName);
        setSuggestions([]);
        setActiveIndex(-1);
      }
    } catch (err: unknown) {
      if (isQuotaError(err)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      setSearchError('No se pudieron cargar las coordenadas del lugar.');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0 && suggestions[activeIndex]) {
      e.preventDefault();
      void handleChooseSuggestion(suggestions[activeIndex]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setSuggestions([]);
      setActiveIndex(-1);
    }
  };

  const isExpanded = suggestions.length > 0;
  const activeOptionId =
    activeIndex >= 0 && suggestions[activeIndex]
      ? `${listboxId}-opt-${suggestions[activeIndex].placeId}`
      : undefined;

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="flex items-center gap-2 bg-white border border-[#E7E2D8] rounded-lg px-3 py-2 min-h-[40px] focus-within:border-[#9A3412] transition-colors">
        <Search className="w-4 h-4 text-[#78716C] shrink-0" aria-hidden="true" />
        <input
          type="text"
          role="combobox"
          aria-expanded={isExpanded}
          aria-controls={listboxId}
          aria-activedescendant={activeOptionId}
          aria-autocomplete="list"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          onKeyDown={handleKeyDown}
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
              setActiveIndex(-1);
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
        <p className="text-[11px] text-[#9A3412] mt-1" role="status">
          {searchError}
        </p>
      )}

      {isExpanded && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label="Sugerencias de lugares"
          className="absolute left-0 right-0 top-full mt-1 z-30 bg-white border border-[#E7E2D8] rounded-lg shadow-lg divide-y divide-[#F4F0E8] max-h-60 overflow-y-auto"
        >
          {suggestions.map((item, idx) => {
            const isHighlighted = idx === activeIndex;
            return (
              <li
                key={item.placeId}
                id={`${listboxId}-opt-${item.placeId}`}
                role="option"
                aria-selected={isHighlighted}
              >
                <button
                  type="button"
                  onClick={() => void handleChooseSuggestion(item)}
                  className={`w-full text-left px-3 py-2.5 text-xs text-[#1C1917] flex items-center gap-2 transition-colors ${
                    isHighlighted ? 'bg-[#F4F0E8] font-semibold' : 'hover:bg-[#FBF9F5]'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 text-[#9A3412] shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.text}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

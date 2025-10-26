'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2 } from 'lucide-react';

interface PlaceResult {
  place_id: string;
  name: string;
  formatted_address: string;
  rating?: number;
  user_ratings_total?: number;
}

interface MapSearchProps {
  onPlaceSelect: (place: PlaceResult) => void;
  className?: string;
}

export function MapSearch({ onPlaceSelect, className = '' }: MapSearchProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<PlaceResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [autocompleteService, setAutocompleteService] = useState<google.maps.places.AutocompleteService | null>(null);
  const [placesService, setPlacesService] = useState<google.maps.places.PlacesService | null>(null);
  
  const mapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const initMap = async () => {
      try {
        // Load Google Maps script
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places&callback=Function.prototype`;
        script.async = true;
        script.defer = true;

        await new Promise<void>((resolve, reject) => {
          script.onload = () => resolve();
          script.onerror = reject;
          if (!document.querySelector(`script[src^="https://maps.googleapis.com/maps/api/js"]`)) {
            document.head.appendChild(script);
          } else {
            resolve();
          }
        });

        // Wait for google.maps to be available
        await new Promise<void>((resolve) => {
          const checkGoogleMaps = setInterval(() => {
            if (window.google && window.google.maps) {
              clearInterval(checkGoogleMaps);
              resolve();
            }
          }, 100);
        });

        // Initialize map
        if (mapRef.current && window.google && window.google.maps) {
          const mapInstance = new google.maps.Map(mapRef.current, {
            center: { lat: 35.6762, lng: 139.6503 }, // Tokyo
            zoom: 12,
            styles: [
              {
                featureType: 'poi',
                elementType: 'labels',
                stylers: [{ visibility: 'off' }]
              }
            ]
          });
          setMap(mapInstance);

          // Initialize services
          setAutocompleteService(new google.maps.places.AutocompleteService());
          setPlacesService(new google.maps.places.PlacesService(mapInstance));
        }
      } catch (error) {
        console.error('Error loading Google Maps:', error);
      }
    };

    initMap();
  }, []);

  const handleInputChange = async (value: string) => {
    setQuery(value);
    
    if (value.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    if (!autocompleteService) return;

    setIsLoading(true);
    try {
      const request = {
        input: value,
        types: ['establishment'],
        componentRestrictions: { country: 'jp' }
      };

      autocompleteService.getPlacePredictions(request, (predictions, status) => {
        setIsLoading(false);
        if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
          const results = predictions.map(prediction => ({
            place_id: prediction.place_id,
            name: prediction.structured_formatting.main_text,
            formatted_address: prediction.description
          }));
          setSuggestions(results);
          setShowSuggestions(true);
        }
      });
    } catch (error) {
      setIsLoading(false);
      console.error('Error fetching suggestions:', error);
    }
  };

  const handlePlaceSelect = async (place: PlaceResult) => {
    setQuery(place.name);
    setShowSuggestions(false);
    setSuggestions([]);

    if (map && placesService) {
      const request = {
        placeId: place.place_id,
        fields: ['place_id', 'name', 'formatted_address', 'rating', 'user_ratings_total', 'geometry']
      };

      placesService.getDetails(request, (result, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && result) {
          const placeResult: PlaceResult = {
            place_id: result.place_id || place.place_id, // Fallback to original place_id
            name: result.name!,
            formatted_address: result.formatted_address!,
            rating: result.rating,
            user_ratings_total: result.user_ratings_total
          };

          onPlaceSelect(placeResult);
          
          // Center map on selected place
          if (result.geometry?.location) {
            map.setCenter(result.geometry.location);
            map.setZoom(15);
          }
        }
      });
    }
  };

  return (
    <div className={`relative ${className}`}>
      {/* Search Input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-400" />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => setShowSuggestions(suggestions.length > 0)}
          placeholder="店舗名や住所を検索..."
          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all duration-200 bg-white shadow-sm"
        />
        {isLoading && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            <Loader2 className="h-5 w-5 text-gray-400 animate-spin" />
          </div>
        )}
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
          {suggestions.map((suggestion, index) => (
            <button
              key={suggestion.place_id}
              onClick={() => handlePlaceSelect(suggestion)}
              className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors duration-150 border-b border-gray-100 last:border-b-0"
            >
              <div className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {suggestion.name}
                  </p>
                  <p className="text-sm text-gray-500 truncate">
                    {suggestion.formatted_address}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Map Container */}
      <div 
        ref={mapRef} 
        className="w-full h-64 mt-4 rounded-xl shadow-sm border border-gray-200"
        style={{ minHeight: '256px' }}
      />
    </div>
  );
}

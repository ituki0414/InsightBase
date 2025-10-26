// Google Places API Nearby Search - 候補収集
// Gemini Maps GroundingがJSON modeと併用できないため、Places APIを直接使用

export interface PlacesCandidate {
  place_id: string;
  name: string;
  formatted_address?: string;
  location: { lat: number; lng: number };
  types: string[];
  rating?: number;
  user_ratings_total?: number;
  price_level?: number;
  opening_hours?: any;
  business_status?: string;
  distance_m?: number;
}

export interface PlacesSearchRequest {
  location: { lat: number; lng: number };
  radius_m: number;
  keywords: string[];
  types?: string[];
}

export interface PlacesSearchResponse {
  candidates: PlacesCandidate[];
  search_log: {
    total_results: number;
    api_calls: number;
    notes?: string;
  };
}

/**
 * Google Places API Nearby Searchで競合候補を収集
 */
export async function fetchCandidatesWithPlaces(
  req: PlacesSearchRequest
): Promise<PlacesSearchResponse> {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY || process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    throw new Error('GOOGLE_MAPS_API_KEY or GOOGLE_PLACES_API_KEY not configured');
  }

  console.log(`🔍 Places API Nearby Search:`);
  console.log(`   Location: ${req.location.lat}, ${req.location.lng}`);
  console.log(`   Radius: ${req.radius_m}m`);
  console.log(`   Keywords: ${req.keywords.join(', ')}`);

  const allCandidates: PlacesCandidate[] = [];
  let apiCalls = 0;

  // Search with each keyword
  for (const keyword of req.keywords) {
    try {
      const url = new URL('https://maps.googleapis.com/maps/api/place/nearbysearch/json');
      url.searchParams.set('location', `${req.location.lat},${req.location.lng}`);
      url.searchParams.set('radius', req.radius_m.toString());
      url.searchParams.set('keyword', keyword);
      url.searchParams.set('key', apiKey);

      if (req.types && req.types.length > 0) {
        url.searchParams.set('type', req.types[0]); // Places API supports only 1 type at a time
      }

      const response = await fetch(url.toString());
      apiCalls++;

      const data = await response.json();

      if (data.status === 'OK' && Array.isArray(data.results)) {
        console.log(`   ✅ Keyword "${keyword}": ${data.results.length} results`);

        for (const place of data.results) {
          // Calculate distance
          const distance_m = haversineDistance(
            req.location,
            {
              lat: place.geometry?.location?.lat || 0,
              lng: place.geometry?.location?.lng || 0
            }
          );

          allCandidates.push({
            place_id: place.place_id,
            name: place.name,
            formatted_address: place.vicinity,
            location: {
              lat: place.geometry?.location?.lat || 0,
              lng: place.geometry?.location?.lng || 0
            },
            types: place.types || [],
            rating: place.rating,
            user_ratings_total: place.user_ratings_total,
            price_level: place.price_level,
            opening_hours: place.opening_hours,
            business_status: place.business_status,
            distance_m
          });
        }
      } else {
        console.warn(`   ⚠️  Keyword "${keyword}": ${data.status}`);
      }
    } catch (error) {
      console.error(`   ❌ Keyword "${keyword}" failed:`, error);
    }
  }

  // Deduplicate by place_id
  const uniqueCandidates = Array.from(
    new Map(allCandidates.map(c => [c.place_id, c])).values()
  );

  // Sort by distance
  uniqueCandidates.sort((a, b) => (a.distance_m || 0) - (b.distance_m || 0));

  console.log(`✅ Places API search complete:`);
  console.log(`   Total results: ${allCandidates.length}`);
  console.log(`   Unique places: ${uniqueCandidates.length}`);
  console.log(`   API calls: ${apiCalls}`);

  return {
    candidates: uniqueCandidates,
    search_log: {
      total_results: allCandidates.length,
      api_calls: apiCalls,
      notes: `Found ${uniqueCandidates.length} unique candidates from ${req.keywords.length} keywords`
    }
  };
}

/**
 * Haversine distance calculation
 */
function haversineDistance(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number }
): number {
  const R = 6371000; // Earth radius in meters
  const lat1 = (from.lat * Math.PI) / 180;
  const lat2 = (to.lat * Math.PI) / 180;
  const deltaLat = ((to.lat - from.lat) * Math.PI) / 180;
  const deltaLng = ((to.lng - from.lng) * Math.PI) / 180;

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

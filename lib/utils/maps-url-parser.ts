/**
 * Google Maps URL Parser
 * Extract place_id from various Google Maps URL formats
 */

/**
 * Extract place_id from Google Maps URL
 * Supports multiple URL formats:
 * - https://maps.app.goo.gl/xxx (short URL)
 * - https://www.google.com/maps/place/...
 * - https://goo.gl/maps/xxx
 */
export function extractPlaceIdFromUrl(url: string): string | null {
  try {
    console.log('🔍 Parsing URL:', url);

    // Format 1: ChI... format place_id in data parameter (most common)
    // Example: data=!3m1!4b1!4m6!3m5!1sChIJlzNRKzP1GGARAf5vQP5_DDI
    const chiPlaceIdMatch = url.match(/!1s(ChI[A-Za-z0-9_-]+)/);
    if (chiPlaceIdMatch) {
      console.log('✅ Found ChI place_id:', chiPlaceIdMatch[1]);
      return chiPlaceIdMatch[1];
    }

    // Format 2: Hex format place_id in data parameter
    // Example: data=!4m6!3m5!1s0x60188b5b...
    const hexPlaceIdMatch = url.match(/!1s(0x[a-f0-9]+:[a-z0-9]+)/i);
    if (hexPlaceIdMatch) {
      console.log('✅ Found hex place_id:', hexPlaceIdMatch[1]);
      return hexPlaceIdMatch[1];
    }

    // Format 3: place_id query parameter
    // Example: ?place_id=ChIJlzNRKzP1GGARAf5vQP5_DDI
    const queryPlaceIdMatch = url.match(/[?&]place_id[=:]([A-Za-z0-9_-]+)/);
    if (queryPlaceIdMatch) {
      console.log('✅ Found query place_id:', queryPlaceIdMatch[1]);
      return queryPlaceIdMatch[1];
    }

    // Format 3b: place_id in URL path
    // Example: ?q=place_id:ChIJlzNRKzP1GGARAf5vQP5_DDI
    const pathPlaceIdMatch = url.match(/q=place_id:([A-Za-z0-9_-]+)/);
    if (pathPlaceIdMatch) {
      console.log('✅ Found path place_id:', pathPlaceIdMatch[1]);
      return pathPlaceIdMatch[1];
    }

    // Format 4: CID (Customer ID) format - needs special handling
    // Example: https://www.google.com/maps?cid=12345678901234567890
    const cidMatch = url.match(/[?&]cid=(\d+)/);
    if (cidMatch) {
      console.log('⚠️  CID format detected (conversion needed):', cidMatch[1]);
      return null;
    }

    // Format 5: ftid (Feature ID) format
    const ftidMatch = url.match(/[?&]ftid=([A-Za-z0-9_:-]+)/);
    if (ftidMatch) {
      console.log('✅ Found ftid:', ftidMatch[1]);
      return ftidMatch[1];
    }

    console.log('⚠️  No place_id pattern matched');
    return null;
  } catch (error) {
    console.error('❌ Error parsing Maps URL:', error);
    return null;
  }
}

/**
 * Fetch place details from Google Maps URL
 * If URL contains place_id, fetch directly
 * If URL is a short link, resolve it first
 */
export async function getPlaceDetailsFromUrl(
  mapsUrl: string,
  apiKey: string
): Promise<{
  place_id: string;
  name: string;
  formatted_address: string;
  location: { lat: number; lng: number };
  types: string[];
  rating?: number;
  user_ratings_total?: number;
  price_level?: number;
  opening_hours?: {
    open_now?: boolean;
    periods?: Array<{
      open: { day: number; time: string };
      close?: { day: number; time: string };
    }>;
    weekday_text?: string[];
  };
} | null> {
  try {
    // Step 1: Extract place_id from URL
    let placeId = extractPlaceIdFromUrl(mapsUrl);

    // Step 2: If short URL (goo.gl or maps.app.goo.gl), resolve it first
    if (
      mapsUrl.includes('goo.gl') ||
      mapsUrl.includes('maps.app.goo.gl')
    ) {
      console.log('🔗 Short URL detected, resolving...');
      const resolvedUrl = await resolveShortUrl(mapsUrl);
      if (resolvedUrl) {
        placeId = extractPlaceIdFromUrl(resolvedUrl);
      }
    }

    if (!placeId) {
      console.error('❌ Could not extract place_id from URL:', mapsUrl);
      return null;
    }

    console.log('✅ Extracted place_id:', placeId);

    // Step 3: Fetch place details using Place Details API
    const detailsUrl = new URL(
      'https://maps.googleapis.com/maps/api/place/details/json'
    );
    detailsUrl.searchParams.set('place_id', placeId);
    detailsUrl.searchParams.set('key', apiKey);
    detailsUrl.searchParams.set(
      'fields',
      'place_id,name,formatted_address,geometry,types,rating,user_ratings_total,price_level,opening_hours'
    );
    detailsUrl.searchParams.set('language', 'ja');

    const response = await fetch(detailsUrl.toString());
    const data = await response.json();

    if (data.status !== 'OK' || !data.result) {
      console.error('❌ Place Details API error:', data.status, data.error_message);
      return null;
    }

    const result = data.result;

    return {
      place_id: result.place_id,
      name: result.name,
      formatted_address: result.formatted_address,
      location: {
        lat: result.geometry.location.lat,
        lng: result.geometry.location.lng
      },
      types: result.types || [],
      rating: result.rating,
      user_ratings_total: result.user_ratings_total,
      price_level: result.price_level,
      opening_hours: result.opening_hours
    };
  } catch (error) {
    console.error('❌ Error fetching place details from URL:', error);
    return null;
  }
}

/**
 * Resolve short URL to full URL
 */
async function resolveShortUrl(shortUrl: string): Promise<string | null> {
  try {
    // Use fetch with redirect: 'manual' to get the final URL
    const response = await fetch(shortUrl, {
      method: 'HEAD',
      redirect: 'follow'
    });

    return response.url;
  } catch (error) {
    console.error('Error resolving short URL:', error);
    return null;
  }
}

/**
 * Generate Google Maps URL from place_id
 * This creates a standard Google Maps URL that can be used to view the place
 */
export function generateMapsUrlFromPlaceId(placeId: string): string {
  // Standard format: https://www.google.com/maps/place/?q=place_id:PLACE_ID
  return `https://www.google.com/maps/place/?q=place_id:${placeId}`;
}

/**
 * Check if input is a place_id or a URL
 */
export function isPlaceId(input: string): boolean {
  // place_id formats:
  // 1. ChI... format (most common)
  // 2. 0x... hex format
  const chiFormat = /^ChI[A-Za-z0-9_-]+$/;
  const hexFormat = /^0x[a-f0-9]+:[a-z0-9]+$/i;

  return chiFormat.test(input) || hexFormat.test(input);
}

/**
 * Normalize input - convert place_id to URL if needed
 */
export function normalizeMapInput(input: string): string {
  if (isPlaceId(input)) {
    console.log('📍 Detected place_id, generating Maps URL...');
    return generateMapsUrlFromPlaceId(input);
  }
  return input;
}

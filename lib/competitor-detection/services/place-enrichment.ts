/**
 * Place Details Enrichment Service
 *
 * Takes a list of Place IDs and fetches detailed information from Places API
 */

export interface PlaceReview {
  author_name: string;
  rating: number;
  text: string;
  time: number;
  relative_time_description?: string;
}

export interface EnrichedPlace {
  place_id: string;
  name: string;
  formatted_address: string;
  location: { lat: number; lng: number };
  types: string[];
  rating?: number;
  user_ratings_total?: number;
  price_level?: number;
  opening_hours?: any;
  business_status?: string;
  photos?: any[];
  website?: string;
  phone_number?: string;
  reviews?: PlaceReview[];
}

interface EnrichmentResult {
  enriched: EnrichedPlace[];
  failed: Array<{ place_id: string; error: string }>;
}

/**
 * Fetch place details from Google Places API
 */
async function fetchPlaceDetails(placeId: string, apiKey: string): Promise<EnrichedPlace | null> {
  const url = new URL('https://maps.googleapis.com/maps/api/place/details/json');
  url.searchParams.set('place_id', placeId);
  url.searchParams.set('key', apiKey);
  url.searchParams.set('fields', 'place_id,name,formatted_address,geometry,types,rating,user_ratings_total,price_level,opening_hours,business_status,photos,website,formatted_phone_number,reviews');
  url.searchParams.set('language', 'ja');

  try {
    const response = await fetch(url.toString());
    const data = await response.json();

    if (data.status !== 'OK') {
      console.warn(`⚠️  Place Details API error for ${placeId}: ${data.status}`);
      return null;
    }

    const result = data.result;

    return {
      place_id: result.place_id,
      name: result.name,
      formatted_address: result.formatted_address || '',
      location: {
        lat: result.geometry?.location?.lat || 0,
        lng: result.geometry?.location?.lng || 0
      },
      types: result.types || [],
      rating: result.rating,
      user_ratings_total: result.user_ratings_total,
      price_level: result.price_level,
      opening_hours: result.opening_hours,
      business_status: result.business_status,
      photos: result.photos,
      website: result.website,
      phone_number: result.formatted_phone_number,
      reviews: result.reviews ? result.reviews.map((review: any) => ({
        author_name: review.author_name,
        rating: review.rating,
        text: review.text,
        time: review.time,
        relative_time_description: review.relative_time_description
      })) : []
    };

  } catch (error: any) {
    console.error(`❌ Failed to fetch details for ${placeId}:`, error.message);
    return null;
  }
}

/**
 * Enrich multiple Place IDs with detailed information
 */
export async function enrichPlaceIds(
  placeIds: string[],
  apiKey: string,
  batchSize: number = 5,
  delayMs: number = 100
): Promise<EnrichmentResult> {
  console.log('\n📍 PLACE ENRICHMENT');
  console.log('================================================================================');
  console.log(`Enriching ${placeIds.length} Place IDs...`);

  const enriched: EnrichedPlace[] = [];
  const failed: Array<{ place_id: string; error: string }> = [];

  // Process in batches to avoid rate limits
  for (let i = 0; i < placeIds.length; i += batchSize) {
    const batch = placeIds.slice(i, i + batchSize);
    console.log(`\n📦 Batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(placeIds.length / batchSize)} (${batch.length} places)`);

    const promises = batch.map(async (placeId) => {
      const details = await fetchPlaceDetails(placeId, apiKey);
      if (details) {
        enriched.push(details);
        console.log(`  ✅ ${details.name}`);
      } else {
        failed.push({ place_id: placeId, error: 'Failed to fetch details' });
        console.log(`  ❌ ${placeId}`);
      }
    });

    await Promise.all(promises);

    // Delay between batches
    if (i + batchSize < placeIds.length) {
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }

  console.log('\n📊 Enrichment Summary:');
  console.log(`   Total: ${placeIds.length}`);
  console.log(`   Enriched: ${enriched.length}`);
  console.log(`   Failed: ${failed.length}`);
  console.log('================================================================================\n');

  return {
    enriched,
    failed
  };
}

import { NextRequest, NextResponse } from 'next/server';
import { getCache, setCache } from '@/lib/cache/file-cache';

/**
 * Google Places API - Text Search
 * 店舗検索API（7日間キャッシュ）
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('query');
  const location = searchParams.get('location'); // lat,lng format
  const radius = searchParams.get('radius') || '5000'; // default 5km

  if (!query) {
    return NextResponse.json(
      { error: 'Query parameter is required' },
      { status: 400 }
    );
  }

  const apiKey = process.env.GOOGLE_PLACES_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'Google Places API key not configured' },
      { status: 500 }
    );
  }

  try {
    // 💰 Check cache first (7 days, skip in development)
    const cacheKey = `place_search_${query}_${location || 'no_location'}_${radius}`;
    const isDevelopment = process.env.NODE_ENV === 'development';

    if (!isDevelopment) {
      const cached = await getCache(cacheKey);
      if (cached) {
        console.log(`✅ Cache hit for search: "${query}" (API cost: ¥0)`);
        return NextResponse.json(cached);
      }
    }

    // Google Places API Text Search
    console.log(`🔍 API call for search: "${query}" (API cost: ¥4.80)`);
    const url = new URL('https://maps.googleapis.com/maps/api/place/textsearch/json');
    url.searchParams.set('query', query);
    url.searchParams.set('key', apiKey);
    url.searchParams.set('language', 'ja');

    if (location) {
      url.searchParams.set('location', location);
      url.searchParams.set('radius', radius);
    }

    const response = await fetch(url.toString());
    const data = await response.json();

    if (data.status === 'OK') {
      const result = {
        success: true,
        results: data.results,
        next_page_token: data.next_page_token,
      };

      // Save to cache (7 days)
      if (!isDevelopment) {
        await setCache(cacheKey, result);
      }

      return NextResponse.json(result);
    } else {
      return NextResponse.json(
        { error: `Places API error: ${data.status}`, details: data },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Places search error:', error);
    return NextResponse.json(
      { error: 'Failed to search places' },
      { status: 500 }
    );
  }
}

// app/api/places/nearby/route.ts - Nearby Places Search (Competitor Detection)

import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const location = searchParams.get('location'); // "lat,lng" format
  const radius = searchParams.get('radius') || '1000'; // Default 1km
  const type = searchParams.get('type') || 'restaurant'; // Default type
  const keyword = searchParams.get('keyword'); // Optional keyword
  const pageToken = searchParams.get('pagetoken'); // For pagination

  if (!location) {
    return NextResponse.json(
      { error: 'Location parameter is required (format: "lat,lng")' },
      { status: 400 }
    );
  }

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'Google Maps API key is not configured' },
      { status: 500 }
    );
  }

  try {
    // Google Places Nearby Search API
    const url = new URL('https://maps.googleapis.com/maps/api/place/nearbysearch/json');

    // If pageToken is provided, use it instead of location/radius/type
    if (pageToken) {
      url.searchParams.append('pagetoken', pageToken);
    } else {
      url.searchParams.append('location', location);
      url.searchParams.append('radius', radius);
      url.searchParams.append('type', type);
      if (keyword) {
        url.searchParams.append('keyword', keyword);
      }
    }

    url.searchParams.append('language', 'ja'); // 日本語で店舗名を取得
    url.searchParams.append('key', apiKey);

    const response = await fetch(url.toString());
    const data = await response.json();

    if (data.status === 'OK' || data.status === 'ZERO_RESULTS') {
      return NextResponse.json({
        status: data.status,
        results: data.results || [],
        next_page_token: data.next_page_token,
      });
    } else {
      console.error('Google Places API error:', data);
      return NextResponse.json(
        { error: `Google Places API error: ${data.status}`, details: data.error_message },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Nearby search error:', error);
    return NextResponse.json(
      { error: 'Failed to search nearby places' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';

/**
 * Google Places API - Place Details
 * 店舗詳細情報とレビュー取得API
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const placeId = searchParams.get('place_id');

  if (!placeId) {
    return NextResponse.json(
      { error: 'place_id parameter is required' },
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
    // Google Places API Place Details
    const url = new URL('https://maps.googleapis.com/maps/api/place/details/json');
    url.searchParams.set('place_id', placeId);
    url.searchParams.set('key', apiKey);
    url.searchParams.set('language', 'ja');
    url.searchParams.set('fields', [
      'place_id',
      'name',
      'formatted_address',
      'geometry',
      'rating',
      'user_ratings_total',
      'reviews',
      'types',
      'formatted_phone_number',
      'opening_hours',
      'website',
      'price_level',
      'photos',
    ].join(','));

    const response = await fetch(url.toString());
    const data = await response.json();

    if (data.status === 'OK') {
      const place = data.result;

      return NextResponse.json({
        success: true,
        place: {
          place_id: place.place_id,
          name: place.name,
          address: place.formatted_address,
          geometry: place.geometry, // 位置情報をgeometryオブジェクトとして保持
          location: place.geometry?.location, // 後方互換性のため
          rating: place.rating,
          ratings_total: place.user_ratings_total,
          reviews: place.reviews || [],
          types: place.types || [],
          phone: place.formatted_phone_number,
          opening_hours: place.opening_hours,
          website: place.website,
          price_level: place.price_level,
          photos: place.photos || [],
        },
      });
    } else {
      return NextResponse.json(
        { error: `Places API error: ${data.status}`, details: data },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Place details error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch place details' },
      { status: 500 }
    );
  }
}

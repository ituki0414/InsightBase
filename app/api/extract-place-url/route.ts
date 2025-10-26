import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Google Maps API key not configured' },
        { status: 500 }
      );
    }

    // Extract place_id from Google Maps URL
    let placeId: string | null = null;

    // Pattern 1: https://maps.app.goo.gl/... (short URL)
    if (url.includes('maps.app.goo.gl') || url.includes('goo.gl/maps')) {
      // Follow redirect to get the full URL
      try {
        const response = await fetch(url, {
          method: 'HEAD',
          redirect: 'follow',
        });
        const finalUrl = response.url;

        // Extract from final URL
        const match = finalUrl.match(/place\/([^\/]+)\/data=!.*1s(0x[0-9a-f]+:0x[0-9a-f]+)/i);
        if (match && match[2]) {
          // Use the hex ID to get place_id via Find Place API
          const findPlaceUrl = `https://maps.googleapis.com/maps/api/place/findplacefromtext/json?input=${encodeURIComponent(match[1])}&inputtype=textquery&fields=place_id,name&key=${apiKey}`;
          const findResponse = await fetch(findPlaceUrl);
          const findData = await findResponse.json();

          if (findData.candidates && findData.candidates.length > 0) {
            placeId = findData.candidates[0].place_id;
          }
        }
      } catch (error) {
        console.error('Error following short URL:', error);
      }
    }

    // Pattern 2: Direct place_id in URL
    const directMatch = url.match(/place_id=([^&]+)/);
    if (directMatch) {
      placeId = directMatch[1];
    }

    // Pattern 3: Extract from data parameter
    if (!placeId) {
      const dataMatch = url.match(/!1s(0x[0-9a-f]+:0x[0-9a-f]+)/i);
      if (dataMatch) {
        // Use geocoding to convert coordinates to place_id
        const coords = dataMatch[1];
        // This is a CID, we need to search for it
        const searchMatch = url.match(/place\/([^\/]+)/);
        if (searchMatch) {
          const placeName = decodeURIComponent(searchMatch[1].replace(/\+/g, ' '));
          const findPlaceUrl = `https://maps.googleapis.com/maps/api/place/findplacefromtext/json?input=${encodeURIComponent(placeName)}&inputtype=textquery&fields=place_id,name,formatted_address&key=${apiKey}`;
          const findResponse = await fetch(findPlaceUrl);
          const findData = await findResponse.json();

          if (findData.candidates && findData.candidates.length > 0) {
            placeId = findData.candidates[0].place_id;
          }
        }
      }
    }

    if (!placeId) {
      return NextResponse.json(
        { error: 'Could not extract place_id from URL' },
        { status: 400 }
      );
    }

    // Get place details using place_id
    const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=place_id,name,formatted_address,types,rating,user_ratings_total,geometry,vicinity,business_status,opening_hours,website,formatted_phone_number,photos&language=ja&key=${apiKey}`;

    const detailsResponse = await fetch(detailsUrl);
    const detailsData = await detailsResponse.json();

    if (detailsData.status !== 'OK' || !detailsData.result) {
      return NextResponse.json(
        { error: 'Failed to get place details', details: detailsData },
        { status: 500 }
      );
    }

    return NextResponse.json({
      place_id: placeId,
      place: detailsData.result,
    });
  } catch (error) {
    console.error('Extract place URL error:', error);
    return NextResponse.json(
      { error: 'Failed to extract place information' },
      { status: 500 }
    );
  }
}

'use client';

// components/MapView.tsx
import { useCallback, useState } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';

// ===========================================
// 型定義
// ===========================================

export interface POIMarker {
  place_id: string;
  name: string;
  lat: number;
  lng: number;
  score?: number;
  rating?: number;
  review_count?: number;
}

interface MapViewProps {
  pois: POIMarker[];
  center?: { lat: number; lng: number };
  zoom?: number;
  height?: string;
  onMarkerClick?: (poi: POIMarker) => void;
}

// ===========================================
// デフォルト設定
// ===========================================

const DEFAULT_CENTER = { lat: 35.6762, lng: 139.6503 }; // 東京
const DEFAULT_ZOOM = 12;
const MAP_CONTAINER_STYLE = {
  width: '100%',
  height: '500px',
};

// Google Maps APIキー
const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || 'AIzaSyCsZfi9-SVfeS7bNOpoYryMZj7XOUfvT0k';

// ===========================================
// MapViewコンポーネント
// ===========================================

export function MapView({
  pois,
  center = DEFAULT_CENTER,
  zoom = DEFAULT_ZOOM,
  height = '500px',
  onMarkerClick,
}: MapViewProps) {
  const [selectedPOI, setSelectedPOI] = useState<POIMarker | null>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);

  const onLoad = useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance);
  }, []);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  const handleMarkerClick = (poi: POIMarker) => {
    setSelectedPOI(poi);
    if (onMarkerClick) {
      onMarkerClick(poi);
    }
  };

  // スコアに基づいてマーカーの色を決定
  const getMarkerIcon = (score?: number) => {
    if (!score || typeof window === 'undefined' || !window.google) return undefined;

    let color = '#6B7280'; // グレー（デフォルト）
    if (score >= 80) color = '#10B981'; // 緑（高評価）
    else if (score >= 60) color = '#3B82F6'; // 青（中評価）
    else if (score >= 40) color = '#F59E0B'; // オレンジ（低評価）
    else color = '#EF4444'; // 赤（非常に低評価）

    return {
      path: window.google.maps.SymbolPath.CIRCLE,
      scale: 8,
      fillColor: color,
      fillOpacity: 0.8,
      strokeColor: '#FFFFFF',
      strokeWeight: 2,
    };
  };

  return (
    <div className="w-full" style={{ height }}>
      <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
        <GoogleMap
          mapContainerStyle={{ ...MAP_CONTAINER_STYLE, height }}
          center={center}
          zoom={zoom}
          onLoad={onLoad}
          onUnmount={onUnmount}
          options={{
            zoomControl: true,
            streetViewControl: false,
            mapTypeControl: false,
            fullscreenControl: true,
          }}
        >
          {/* POIマーカー */}
          {pois.map((poi) => (
            <Marker
              key={poi.place_id}
              position={{ lat: poi.lat, lng: poi.lng }}
              onClick={() => handleMarkerClick(poi)}
              icon={getMarkerIcon(poi.score)}
              title={poi.name}
            />
          ))}

          {/* 情報ウィンドウ */}
          {selectedPOI && (
            <InfoWindow
              position={{ lat: selectedPOI.lat, lng: selectedPOI.lng }}
              onCloseClick={() => setSelectedPOI(null)}
            >
              <div className="p-2 max-w-xs">
                <h3 className="font-bold text-lg mb-2">{selectedPOI.name}</h3>

                {selectedPOI.score && (
                  <div className="mb-2">
                    <span className="text-sm text-gray-600">AIスコア: </span>
                    <span className="font-semibold text-blue-600">
                      {selectedPOI.score.toFixed(1)}点
                    </span>
                  </div>
                )}

                {selectedPOI.rating && (
                  <div className="mb-2">
                    <span className="text-sm text-gray-600">Google評価: </span>
                    <span className="font-semibold">
                      ⭐ {selectedPOI.rating.toFixed(1)}
                    </span>
                  </div>
                )}

                {selectedPOI.review_count && (
                  <div className="text-sm text-gray-500">
                    レビュー数: {selectedPOI.review_count}件
                  </div>
                )}

                <button
                  onClick={() => {
                    window.open(
                      `https://www.google.com/maps/place/?q=place_id:${selectedPOI.place_id}`,
                      '_blank'
                    );
                  }}
                  className="mt-3 text-xs text-blue-600 hover:underline"
                >
                  Google Mapsで開く →
                </button>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </LoadScript>
    </div>
  );
}

// ===========================================
// シンプル版（マーカーのみ）
// ===========================================

export function SimpleMapView({
  lat,
  lng,
  name,
  zoom = 15,
}: {
  lat: number;
  lng: number;
  name: string;
  zoom?: number;
}) {
  return (
    <div className="w-full h-64 rounded-lg overflow-hidden">
      <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
        <GoogleMap
          mapContainerStyle={MAP_CONTAINER_STYLE}
          center={{ lat, lng }}
          zoom={zoom}
          options={{
            zoomControl: true,
            streetViewControl: false,
            mapTypeControl: false,
            fullscreenControl: false,
          }}
        >
          <Marker position={{ lat, lng }} title={name} />
        </GoogleMap>
      </LoadScript>
    </div>
  );
}

// ===========================================
// ヒートマップ版（今後実装）
// ===========================================

// export function HeatmapView({ pois }: { pois: POIMarker[] }) {
//   // Google Maps Heatmap Layer を使用
//   // 高スコアエリアをヒートマップで可視化
// }

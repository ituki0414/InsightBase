// アクセスノード（駅改札/出口、バス停、館入口）管理
// 店舗の"主アクセス先"を特定し、競合の商圏重なりを計算

import { haversineDistance, distanceToWalkMinutes } from '../utils/distance';

export interface AccessNode {
  node_id: string;
  node_type: 'rail_gate' | 'rail_exit' | 'bus_stop' | 'mall_entry' | 'transit_station';
  name: string;
  lat: number;
  lng: number;
  footfall_daily?: number; // 日間通行量
  parent_poi_id?: string;
}

export interface StoreAccessProfile {
  store_id: string;
  primary_nodes: Array<{
    node: AccessNode;
    walk_minutes: number;
    weight: number; // 0-1（全体に対する比率）
  }>;
  cumulative_80_threshold: number; // 上位何件で80%に達するか
}

/**
 * Google Places APIから付近のアクセスノードを取得
 */
export async function findNearbyAccessNodes(
  location: { lat: number; lng: number },
  radiusM: number = 2000
): Promise<AccessNode[]> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    throw new Error('GOOGLE_PLACES_API_KEY not configured');
  }

  const nodes: AccessNode[] = [];
  const seenIds = new Set<string>();

  // 駅（鉄道）
  const stationTypes = ['train_station', 'subway_station', 'light_rail_station'];
  for (const type of stationTypes) {
    const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${location.lat},${location.lng}&radius=${radiusM}&type=${type}&language=ja&key=${apiKey}`;

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && data.results) {
        for (const place of data.results) {
          if (!seenIds.has(place.place_id)) {
            seenIds.add(place.place_id);

            nodes.push({
              node_id: place.place_id,
              node_type: 'rail_gate', // 改札/出口は別途細分化可能
              name: place.name,
              lat: place.geometry.location.lat,
              lng: place.geometry.location.lng,
              parent_poi_id: place.place_id
            });
          }
        }
      }

      await new Promise(resolve => setTimeout(resolve, 300)); // Rate limit
    } catch (error) {
      console.error(`Failed to fetch ${type}:`, error);
    }
  }

  // バス停
  try {
    const busUrl = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${location.lat},${location.lng}&radius=${radiusM}&type=bus_station&language=ja&key=${apiKey}`;
    const response = await fetch(busUrl);
    const data = await response.json();

    if (data.status === 'OK' && data.results) {
      for (const place of data.results.slice(0, 10)) { // バス停は上位10件のみ
        if (!seenIds.has(place.place_id)) {
          seenIds.add(place.place_id);

          nodes.push({
            node_id: place.place_id,
            node_type: 'bus_stop',
            name: place.name,
            lat: place.geometry.location.lat,
            lng: place.geometry.location.lng
          });
        }
      }
    }
  } catch (error) {
    console.error('Failed to fetch bus stops:', error);
  }

  return nodes.sort((a, b) => {
    const distA = haversineDistance(location, { lat: a.lat, lng: a.lng });
    const distB = haversineDistance(location, { lat: b.lat, lng: b.lng });
    return distA - distB;
  });
}

/**
 * 店舗のアクセスプロファイルを生成
 * - 各ノードまでの徒歩時間を計算
 * - exp(-α*分) で重み付け
 * - 累積80%を主アクセスとする
 */
export function buildAccessProfile(
  storeId: string,
  storeLocation: { lat: number; lng: number },
  nodes: AccessNode[],
  alpha: number = 0.15 // 減衰係数（調整可能）
): StoreAccessProfile {
  const nodeWeights = nodes.map(node => {
    const distM = haversineDistance(storeLocation, { lat: node.lat, lng: node.lng });
    const walkMin = distanceToWalkMinutes(distM);
    const weight = Math.exp(-alpha * walkMin);

    return {
      node,
      walk_minutes: walkMin,
      weight,
      distance_m: distM
    };
  });

  // 重みの合計で正規化
  const totalWeight = nodeWeights.reduce((sum, nw) => sum + nw.weight, 0);

  const normalized = nodeWeights.map(nw => ({
    node: nw.node,
    walk_minutes: nw.walk_minutes,
    weight: totalWeight > 0 ? nw.weight / totalWeight : 0
  }));

  // 重み降順ソート
  normalized.sort((a, b) => b.weight - a.weight);

  // 累積80%のノード数を計算
  let cumulative = 0;
  let threshold80 = 0;
  for (let i = 0; i < normalized.length; i++) {
    cumulative += normalized[i].weight;
    threshold80 = i + 1;
    if (cumulative >= 0.80) break;
  }

  return {
    store_id: storeId,
    primary_nodes: normalized.slice(0, threshold80),
    cumulative_80_threshold: threshold80
  };
}

/**
 * 2店舗のアクセス重なり（加重Jaccard）
 * - 共通ノードの重みを合計
 * - Jaccardライクに正規化
 */
export function calculateAccessOverlap(
  profileA: StoreAccessProfile,
  profileB: StoreAccessProfile
): number {
  const nodesA = new Map(profileA.primary_nodes.map(pn => [pn.node.node_id, pn.weight]));
  const nodesB = new Map(profileB.primary_nodes.map(pn => [pn.node.node_id, pn.weight]));

  let intersection = 0;
  let unionA = 0;
  let unionB = 0;

  for (const [nodeId, weightA] of nodesA) {
    const weightB = nodesB.get(nodeId) || 0;
    intersection += Math.min(weightA, weightB);
    unionA += weightA;
  }

  for (const weightB of nodesB.values()) {
    unionB += weightB;
  }

  const union = unionA + unionB - intersection;

  return union > 0 ? intersection / union : 0.0;
}

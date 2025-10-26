// lib/api/client.ts
import { AnalyzeResponse, GetAnalysisResponse, ApiResponse } from '@/types';

// ===========================================
// API クライアント基本設定
// ===========================================

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = '') {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.details || 'API request failed');
      }

      return data;
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error);
      throw error;
    }
  }

  // ===========================================
  // 店舗分析API
  // ===========================================

  async analyzeStore(placeId: string, userId: string): Promise<AnalyzeResponse> {
    return this.request<AnalyzeResponse>('/api/analyze', {
      method: 'POST',
      body: JSON.stringify({ place_id: placeId, user_id: userId }),
    });
  }

  // ===========================================
  // 分析結果取得API
  // ===========================================

  async getAnalysis(storeId: string): Promise<GetAnalysisResponse> {
    return this.request<GetAnalysisResponse>(`/api/analyze?store_id=${storeId}`, {
      method: 'GET',
    });
  }

  // ===========================================
  // 感情分析API（将来の拡張用）
  // ===========================================

  async emotionAnalysis(text: string): Promise<ApiResponse<any>> {
    return this.request<ApiResponse<any>>('/api/emotion-analysis', {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
  }
}

// ===========================================
// シングルトンインスタンス
// ===========================================

export const apiClient = new ApiClient();

// ===========================================
// 個別のヘルパー関数（後方互換性のため）
// ===========================================

export async function analyzeStore(placeId: string, userId: string) {
  return apiClient.analyzeStore(placeId, userId);
}

export async function getAnalysis(storeId: string) {
  return apiClient.getAnalysis(storeId);
}

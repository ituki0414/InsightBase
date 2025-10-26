// app/api/webhooks/n8n/route.ts - n8n Webhook Integration

import { NextRequest, NextResponse } from 'next/server';

const WEBHOOK_SECRET = process.env.N8N_WEBHOOK_SECRET || 'your-secret-key';

export async function POST(request: NextRequest) {
  try {
    // Webhook認証
    const authHeader = request.headers.get('x-webhook-secret');
    if (authHeader !== WEBHOOK_SECRET) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { action, data } = body;

    switch (action) {
      case 'analyze_store':
        return await handleAnalyzeStore(data);

      case 'schedule_analysis':
        return await handleScheduleAnalysis(data);

      case 'generate_report':
        return await handleGenerateReport(data);

      case 'check_alerts':
        return await handleCheckAlerts(data);

      default:
        return NextResponse.json(
          { error: 'Unknown action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      {
        error: 'Webhook processing failed',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

async function handleAnalyzeStore(data: any) {
  const { place_id, notify_email } = data;

  if (!place_id) {
    return NextResponse.json(
      { error: 'place_id is required' },
      { status: 400 }
    );
  }

  // 分析処理をトリガー（実際のAPIを呼び出し）
  const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/places/details?place_id=${place_id}`);
  const placeData = await response.json();

  if (!response.ok) {
    return NextResponse.json(
      { error: 'Failed to fetch place data' },
      { status: 500 }
    );
  }

  // レビュー分析
  const analysisResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/analyze/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      reviews: placeData.place.reviews,
      store_name: placeData.place.name,
    }),
  });

  const analysisData = await analysisResponse.json();

  return NextResponse.json({
    success: true,
    action: 'analyze_store',
    result: {
      place_id,
      name: placeData.place.name,
      analysis: analysisData.analysis,
      analyzed_at: new Date().toISOString(),
      notify_email,
    },
  });
}

async function handleScheduleAnalysis(data: any) {
  const { place_ids, schedule, notify_email } = data;

  if (!place_ids || !Array.isArray(place_ids)) {
    return NextResponse.json(
      { error: 'place_ids array is required' },
      { status: 400 }
    );
  }

  return NextResponse.json({
    success: true,
    action: 'schedule_analysis',
    result: {
      scheduled_stores: place_ids.length,
      schedule: schedule || 'daily',
      notify_email,
      next_run: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    },
  });
}

async function handleGenerateReport(data: any) {
  const { place_id, report_type, format } = data;

  if (!place_id) {
    return NextResponse.json(
      { error: 'place_id is required' },
      { status: 400 }
    );
  }

  // レポート生成ロジック
  const reportData = {
    place_id,
    report_type: report_type || 'summary',
    format: format || 'pdf',
    generated_at: new Date().toISOString(),
    download_url: `${process.env.NEXT_PUBLIC_APP_URL}/reports/${place_id}.${format}`,
  };

  return NextResponse.json({
    success: true,
    action: 'generate_report',
    result: reportData,
  });
}

async function handleCheckAlerts(data: any) {
  const { place_id, thresholds } = data;

  if (!place_id) {
    return NextResponse.json(
      { error: 'place_id is required' },
      { status: 400 }
    );
  }

  // アラートチェックロジック
  const alerts = [];

  // 例: 評価が閾値を下回った場合
  if (thresholds?.rating && thresholds.rating > 4.0) {
    alerts.push({
      type: 'rating_drop',
      severity: 'high',
      message: '評価が基準を下回りました',
      threshold: thresholds.rating,
      current_value: 3.8,
    });
  }

  return NextResponse.json({
    success: true,
    action: 'check_alerts',
    result: {
      place_id,
      alerts,
      checked_at: new Date().toISOString(),
    },
  });
}

// GET method for webhook verification
export async function GET(request: NextRequest) {
  const challenge = request.nextUrl.searchParams.get('challenge');

  if (challenge) {
    return NextResponse.json({ challenge });
  }

  return NextResponse.json({
    status: 'active',
    webhook_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/n8n`,
    supported_actions: [
      'analyze_store',
      'schedule_analysis',
      'generate_report',
      'check_alerts',
    ],
  });
}

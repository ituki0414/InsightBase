/**
 * API Route: Create Stripe Checkout Session
 * POST /api/stripe/create-checkout-session
 */

import { NextRequest, NextResponse } from 'next/server';
import { createCheckoutSession, STRIPE_PRICE_IDS } from '@/lib/stripe/stripe';

export async function POST(request: NextRequest) {
  try {
    const { planId, billingPeriod, customerEmail } = await request.json();

    if (!planId || !billingPeriod || !customerEmail) {
      return NextResponse.json(
        { error: 'planId, billingPeriod, and customerEmail are required' },
        { status: 400 }
      );
    }

    // プランIDと支払い期間からStripe Price IDを取得
    const priceIdKey = `${planId}_${billingPeriod}` as keyof typeof STRIPE_PRICE_IDS;
    const priceId = STRIPE_PRICE_IDS[priceIdKey];

    if (!priceId) {
      return NextResponse.json(
        { error: `Invalid plan: ${planId} with ${billingPeriod} billing` },
        { status: 400 }
      );
    }

    // Checkout Sessionを作成
    const session = await createCheckoutSession({
      priceId,
      customerEmail,
      successUrl: `${request.nextUrl.origin}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${request.nextUrl.origin}/pricing`,
      metadata: {
        planId,
        billingPeriod,
      },
    });

    return NextResponse.json({ sessionId: session.id, url: session.url });
  } catch (error: any) {
    console.error('Error creating checkout session:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}

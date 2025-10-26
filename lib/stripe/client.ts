/**
 * Stripe Client-side Utilities
 */

import { loadStripe } from '@stripe/stripe-js';

// Stripe公開可能キーを使用してStripeインスタンスを初期化
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

/**
 * Stripe Checkoutへリダイレクト
 */
export async function redirectToCheckout({
  planId,
  billingPeriod,
  customerEmail,
}: {
  planId: 'light' | 'pro';
  billingPeriod: 'monthly' | 'yearly';
  customerEmail: string;
}) {
  try {
    // Checkout Sessionを作成
    const response = await fetch('/api/stripe/create-checkout-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        planId,
        billingPeriod,
        customerEmail,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create checkout session');
    }

    const { sessionId } = await response.json();

    // Stripeインスタンスを取得してCheckoutにリダイレクト
    const stripe = await stripePromise;

    if (!stripe) {
      throw new Error('Stripe failed to load');
    }

    const { error } = await stripe.redirectToCheckout({ sessionId });

    if (error) {
      throw error;
    }
  } catch (error) {
    console.error('Error redirecting to checkout:', error);
    throw error;
  }
}

/**
 * カスタマーポータルへリダイレクト
 */
export async function redirectToCustomerPortal() {
  try {
    const response = await fetch('/api/stripe/create-portal-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create portal session');
    }

    const { url } = await response.json();

    // カスタマーポータルへリダイレクト
    window.location.href = url;
  } catch (error) {
    console.error('Error redirecting to customer portal:', error);
    throw error;
  }
}

/**
 * Supabase Subscription Management
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Service role client for server-side operations (bypasses RLS)
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

export interface Subscription {
  id: string;
  user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  stripe_price_id: string | null;
  plan_id: 'free' | 'light' | 'pro' | 'enterprise';
  billing_period: 'monthly' | 'yearly' | null;
  status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete' | 'incomplete_expired' | 'unpaid';
  trial_start: string | null;
  trial_end: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at: string | null;
  canceled_at: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * ユーザーのサブスクリプション情報を取得
 */
export async function getUserSubscription(userId: string): Promise<Subscription | null> {
  const { data, error } = await supabaseAdmin
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error) {
    console.error('Error fetching subscription:', error);
    return null;
  }

  return data;
}

/**
 * Stripe Customer IDからサブスクリプション情報を取得
 */
export async function getSubscriptionByStripeCustomerId(
  stripeCustomerId: string
): Promise<Subscription | null> {
  const { data, error } = await supabaseAdmin
    .from('subscriptions')
    .select('*')
    .eq('stripe_customer_id', stripeCustomerId)
    .single();

  if (error) {
    console.error('Error fetching subscription by stripe customer id:', error);
    return null;
  }

  return data;
}

/**
 * Stripe Subscription IDからサブスクリプション情報を取得
 */
export async function getSubscriptionByStripeSubscriptionId(
  stripeSubscriptionId: string
): Promise<Subscription | null> {
  const { data, error } = await supabaseAdmin
    .from('subscriptions')
    .select('*')
    .eq('stripe_subscription_id', stripeSubscriptionId)
    .single();

  if (error) {
    console.error('Error fetching subscription by stripe subscription id:', error);
    return null;
  }

  return data;
}

/**
 * サブスクリプション情報を作成
 */
export async function createSubscription(subscription: Partial<Subscription>): Promise<Subscription | null> {
  const { data, error } = await supabaseAdmin
    .from('subscriptions')
    .insert(subscription)
    .select()
    .single();

  if (error) {
    console.error('Error creating subscription:', error);
    return null;
  }

  return data;
}

/**
 * サブスクリプション情報を更新
 */
export async function updateSubscription(
  userId: string,
  updates: Partial<Subscription>
): Promise<Subscription | null> {
  const { data, error } = await supabaseAdmin
    .from('subscriptions')
    .update(updates)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) {
    console.error('Error updating subscription:', error);
    return null;
  }

  return data;
}

/**
 * Stripe Subscription IDでサブスクリプション情報を更新
 */
export async function updateSubscriptionByStripeId(
  stripeSubscriptionId: string,
  updates: Partial<Subscription>
): Promise<Subscription | null> {
  const { data, error } = await supabaseAdmin
    .from('subscriptions')
    .update(updates)
    .eq('stripe_subscription_id', stripeSubscriptionId)
    .select()
    .single();

  if (error) {
    console.error('Error updating subscription by stripe id:', error);
    return null;
  }

  return data;
}

/**
 * ユーザーのプラン制限をチェック
 */
export async function checkPlanLimits(userId: string) {
  const subscription = await getUserSubscription(userId);

  if (!subscription) {
    return {
      maxStores: 1,
      maxMembers: 1,
      competitorAnalysis: 3,
      reviewAnalysis: 5,
      canExport: false,
      hasApiAccess: false,
    };
  }

  // プランごとの制限を返す
  switch (subscription.plan_id) {
    case 'free':
      return {
        maxStores: 1,
        maxMembers: 1,
        competitorAnalysis: 3,
        reviewAnalysis: 5,
        canExport: false,
        hasApiAccess: false,
      };
    case 'light':
      return {
        maxStores: 3,
        maxMembers: 1,
        competitorAnalysis: 30,
        reviewAnalysis: 50,
        canExport: true,
        hasApiAccess: false,
      };
    case 'pro':
      return {
        maxStores: 15,
        maxMembers: 5,
        competitorAnalysis: 100,
        reviewAnalysis: 150,
        canExport: true,
        hasApiAccess: true,
        apiRequests: 10000,
      };
    case 'enterprise':
      return {
        maxStores: 999,
        maxMembers: 999,
        competitorAnalysis: Infinity,
        reviewAnalysis: Infinity,
        canExport: true,
        hasApiAccess: true,
        apiRequests: 100000,
      };
    default:
      return {
        maxStores: 1,
        maxMembers: 1,
        competitorAnalysis: 3,
        reviewAnalysis: 5,
        canExport: false,
        hasApiAccess: false,
      };
  }
}

/**
 * ユーザーがアクティブなサブスクリプションを持っているかチェック
 */
export async function hasActiveSubscription(userId: string): Promise<boolean> {
  const subscription = await getUserSubscription(userId);

  if (!subscription) {
    return false;
  }

  // activeまたはtrialingステータスの場合はアクティブとみなす
  return subscription.status === 'active' || subscription.status === 'trialing';
}

/**
 * トライアル期間中かチェック
 */
export async function isInTrial(userId: string): Promise<boolean> {
  const subscription = await getUserSubscription(userId);

  if (!subscription || !subscription.trial_end) {
    return false;
  }

  const now = new Date();
  const trialEnd = new Date(subscription.trial_end);

  return subscription.status === 'trialing' && now < trialEnd;
}

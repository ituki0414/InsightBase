/**
 * API Route: Stripe Webhook Handler
 * POST /api/stripe/webhook
 *
 * このエンドポイントはStripeからのwebhookイベントを処理し、Supabaseにサブスクリプション情報を保存します
 */

import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe/stripe';
import {
  getSubscriptionByStripeCustomerId,
  getSubscriptionByStripeSubscriptionId,
  updateSubscription,
  updateSubscriptionByStripeId,
} from '@/lib/supabase/subscriptions';
import Stripe from 'stripe';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'No signature provided' }, { status: 400 });
  }

  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    console.error('STRIPE_WEBHOOK_SECRET is not configured');
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (error: any) {
    console.error('Webhook signature verification failed:', error.message);
    return NextResponse.json({ error: `Webhook Error: ${error.message}` }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        console.log('✅ Checkout session completed:', session.id);

        // Subscriptionを取得
        if (session.subscription && session.customer) {
          const subscriptionId =
            typeof session.subscription === 'string'
              ? session.subscription
              : session.subscription.id;

          const customerId =
            typeof session.customer === 'string' ? session.customer : session.customer.id;

          const stripeSubscription = await stripe.subscriptions.retrieve(subscriptionId);

          // metadataからplanIdとbillingPeriodを取得
          const planId = session.metadata?.planId || 'light';
          const billingPeriod = session.metadata?.billingPeriod || 'monthly';

          // Supabaseのサブスクリプション情報を更新
          const existingSub = await getSubscriptionByStripeCustomerId(customerId);

          if (existingSub) {
            await updateSubscription(existingSub.user_id, {
              stripe_customer_id: customerId,
              stripe_subscription_id: subscriptionId,
              stripe_price_id: stripeSubscription.items.data[0]?.price.id,
              plan_id: planId as any,
              billing_period: billingPeriod as any,
              status: stripeSubscription.status as any,
              trial_start: stripeSubscription.trial_start
                ? new Date(stripeSubscription.trial_start * 1000).toISOString()
                : null,
              trial_end: stripeSubscription.trial_end
                ? new Date(stripeSubscription.trial_end * 1000).toISOString()
                : null,
              current_period_start: new Date(
                stripeSubscription.current_period_start * 1000
              ).toISOString(),
              current_period_end: new Date(
                stripeSubscription.current_period_end * 1000
              ).toISOString(),
            });

            console.log('✅ Subscription saved to Supabase for user:', existingSub.user_id);
          }
        }

        break;
      }

      case 'customer.subscription.created': {
        const subscription = event.data.object as Stripe.Subscription;
        console.log('✅ Subscription created:', subscription.id);
        console.log('Trial end:', subscription.trial_end);

        // Supabaseのサブスクリプション情報を更新
        const customerId =
          typeof subscription.customer === 'string'
            ? subscription.customer
            : subscription.customer.id;

        const existingSub = await getSubscriptionByStripeCustomerId(customerId);

        if (existingSub) {
          await updateSubscription(existingSub.user_id, {
            stripe_subscription_id: subscription.id,
            stripe_price_id: subscription.items.data[0]?.price.id,
            status: subscription.status as any,
            trial_start: subscription.trial_start
              ? new Date(subscription.trial_start * 1000).toISOString()
              : null,
            trial_end: subscription.trial_end
              ? new Date(subscription.trial_end * 1000).toISOString()
              : null,
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
          });

          console.log('✅ Trial info saved for user:', existingSub.user_id);
        }

        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        console.log('✅ Subscription updated:', subscription.id);
        console.log('Status:', subscription.status);

        // Supabaseのサブスクリプション情報を更新
        await updateSubscriptionByStripeId(subscription.id, {
          status: subscription.status as any,
          trial_end: subscription.trial_end
            ? new Date(subscription.trial_end * 1000).toISOString()
            : null,
          current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
          current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
          cancel_at: subscription.cancel_at
            ? new Date(subscription.cancel_at * 1000).toISOString()
            : null,
          canceled_at: subscription.canceled_at
            ? new Date(subscription.canceled_at * 1000).toISOString()
            : null,
        });

        console.log('✅ Subscription status updated in Supabase');

        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        console.log('✅ Subscription deleted:', subscription.id);

        // Supabaseのサブスクリプション情報を更新（freeプランに戻す）
        await updateSubscriptionByStripeId(subscription.id, {
          plan_id: 'free',
          status: 'canceled',
          canceled_at: new Date().toISOString(),
        });

        console.log('✅ Subscription canceled, reverted to free plan');

        break;
      }

      case 'customer.subscription.trial_will_end': {
        const subscription = event.data.object as Stripe.Subscription;
        console.log('⏰ Trial will end soon for subscription:', subscription.id);
        console.log('Trial end date:', new Date(subscription.trial_end! * 1000));

        // TODO: トライアル終了3日前に通知を送信
        // メール通知やプッシュ通知を実装する

        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        console.log('✅ Payment succeeded for invoice:', invoice.id);
        console.log('Subscription:', invoice.subscription);

        // 支払い成功時、サブスクリプションをactiveに更新
        if (invoice.subscription) {
          const subscriptionId =
            typeof invoice.subscription === 'string'
              ? invoice.subscription
              : invoice.subscription.id;

          await updateSubscriptionByStripeId(subscriptionId, {
            status: 'active',
          });

          console.log('✅ Payment recorded successfully');
        }

        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        console.log('❌ Payment failed for invoice:', invoice.id);
        console.log('Subscription:', invoice.subscription);

        // 支払い失敗時、サブスクリプションをpast_dueに更新
        if (invoice.subscription) {
          const subscriptionId =
            typeof invoice.subscription === 'string'
              ? invoice.subscription
              : invoice.subscription.id;

          await updateSubscriptionByStripeId(subscriptionId, {
            status: 'past_due',
          });

          console.log('⚠️ Payment failure recorded');
        }

        // TODO: ユーザーに支払い失敗の通知を送信

        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Error processing webhook:', error);
    return NextResponse.json(
      { error: `Webhook handler failed: ${error.message}` },
      { status: 500 }
    );
  }
}

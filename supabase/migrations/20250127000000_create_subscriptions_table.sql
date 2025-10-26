-- Create subscriptions table for managing user subscription plans
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Stripe関連
  stripe_customer_id TEXT UNIQUE,
  stripe_subscription_id TEXT UNIQUE,
  stripe_price_id TEXT,

  -- プラン情報
  plan_id TEXT NOT NULL CHECK (plan_id IN ('free', 'light', 'pro', 'enterprise')),
  billing_period TEXT CHECK (billing_period IN ('monthly', 'yearly')),

  -- ステータス
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'trialing', 'past_due', 'canceled', 'incomplete', 'incomplete_expired', 'unpaid')),

  -- トライアル期間
  trial_start TIMESTAMPTZ,
  trial_end TIMESTAMPTZ,

  -- 課金期間
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,

  -- キャンセル情報
  cancel_at TIMESTAMPTZ,
  canceled_at TIMESTAMPTZ,

  -- タイムスタンプ
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- インデックス用の制約
  UNIQUE(user_id)
);

-- RLS (Row Level Security) を有効化
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- ユーザーは自分のサブスクリプション情報のみ閲覧可能
CREATE POLICY "Users can view their own subscription"
  ON public.subscriptions
  FOR SELECT
  USING (auth.uid() = user_id);

-- ユーザーは自分のサブスクリプション情報のみ更新可能（キャンセルなど）
CREATE POLICY "Users can update their own subscription"
  ON public.subscriptions
  FOR UPDATE
  USING (auth.uid() = user_id);

-- サービス側（API）はすべてのサブスクリプションを管理可能
CREATE POLICY "Service role can manage all subscriptions"
  ON public.subscriptions
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- インデックスを作成（パフォーマンス向上）
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON public.subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_customer_id ON public.subscriptions(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_subscription_id ON public.subscriptions(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON public.subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_subscriptions_plan_id ON public.subscriptions(plan_id);

-- updated_at を自動更新するトリガー
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_subscriptions_updated_at
  BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- デフォルトで全ユーザーにfreeプランを設定する関数
CREATE OR REPLACE FUNCTION create_default_subscription()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.subscriptions (user_id, plan_id, status)
  VALUES (NEW.id, 'free', 'active');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 新規ユーザー登録時に自動的にfreeプランを作成
CREATE TRIGGER create_default_subscription_on_signup
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_default_subscription();

-- コメント追加
COMMENT ON TABLE public.subscriptions IS 'User subscription plans and Stripe integration';
COMMENT ON COLUMN public.subscriptions.stripe_customer_id IS 'Stripe Customer ID';
COMMENT ON COLUMN public.subscriptions.stripe_subscription_id IS 'Stripe Subscription ID';
COMMENT ON COLUMN public.subscriptions.plan_id IS 'Plan: free, light, pro, enterprise';
COMMENT ON COLUMN public.subscriptions.status IS 'Subscription status from Stripe';
COMMENT ON COLUMN public.subscriptions.trial_end IS '14-day trial end date for light/pro plans';

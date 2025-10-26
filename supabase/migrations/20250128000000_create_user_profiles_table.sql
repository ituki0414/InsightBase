-- ユーザープロファイルテーブルの作成（個人情報管理）
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- 個人情報
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  address TEXT NOT NULL,

  -- メタデータ
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- ユニーク制約
  UNIQUE(user_id)
);

-- インデックス作成
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON public.user_profiles(user_id);

-- RLS（Row Level Security）の有効化
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- ポリシー: ユーザーは自分のプロファイルのみ表示可能
CREATE POLICY "Users can view own profile"
  ON public.user_profiles
  FOR SELECT
  USING (auth.uid() = user_id);

-- ポリシー: ユーザーは自分のプロファイルのみ作成可能
CREATE POLICY "Users can create own profile"
  ON public.user_profiles
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ポリシー: ユーザーは自分のプロファイルのみ更新可能
CREATE POLICY "Users can update own profile"
  ON public.user_profiles
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ポリシー: 管理者は全てのプロファイルを表示可能
CREATE POLICY "Admins can view all profiles"
  ON public.user_profiles
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'role' = 'admin'
    )
  );

-- 更新日時を自動更新するトリガー
CREATE OR REPLACE FUNCTION update_user_profiles_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_user_profiles_updated_at();

-- コメント追加
COMMENT ON TABLE public.user_profiles IS 'ユーザーの個人情報を管理するテーブル（Stripe要件対応）';
COMMENT ON COLUMN public.user_profiles.full_name IS '氏名（フルネーム）';
COMMENT ON COLUMN public.user_profiles.phone IS '電話番号';
COMMENT ON COLUMN public.user_profiles.postal_code IS '郵便番号';
COMMENT ON COLUMN public.user_profiles.address IS '住所';

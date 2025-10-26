# AI Review Location Analyst - Apple-Inspired UI Generation

## デザインコンセプト

Steve Jobs / Appleのデザイン哲学:
- **Simplicity is the ultimate sophistication** - シンプルさは究極の洗練
- **Focus is saying no** - 不要なものを削ぎ落とす
- **Beauty in every detail** - すべての細部に美しさを
- **Intuitive is invisible** - 直感的な操作は説明不要

---

## 作成するページ

### 1. ホーム画面 (`app/page.tsx`)

**コンセプト:** apple.comのヒーローセクション風

**構成:**
```
┌────────────────────────────────────────┐
│          ナビゲーション                   │
│      (シンプルなロゴ + メニュー)           │
├────────────────────────────────────────┤
│                                        │
│        大きな見出し                      │
│    「店舗レビューをAIで分析」             │
│                                        │
│     シンプルな検索バー                   │
│   （Google Maps店舗検索）                │
│                                        │
│     プレビュー画像/動画                  │
│                                        │
└────────────────────────────────────────┘
```

**要素:**
- ヒーローテキスト: 80px, 太字, 中央揃え
- サブテキスト: 21px, グレー, 控えめ
- 検索バー: 大きく、目立つ、影付き
- CTA: 目立つブルーボタン
- 背景: 純白 (#ffffff)
- 最小限のナビゲーション

---

### 2. ダッシュボード (`app/dashboard/page.tsx`)

**コンセプト:** macOS アプリケーション風のクリーンなダッシュボード

**構成:**
```
┌────────────────────────────────────────┐
│          検索バー + フィルター             │
├──────────────┬─────────────────────────┤
│              │    レーダーチャート      │
│   店舗情報   │    6つの因子            │
│              ├─────────────────────────┤
│              │    統計カード            │
│              │  (評価/レビュー数/等)    │
├──────────────┴─────────────────────────┤
│         AIインサイトカード               │
│       (主要な発見と改善提案)             │
└────────────────────────────────────────┘
```

**カード仕様:**
- 背景: #ffffff
- ボーダー: 1px solid rgba(0,0,0,0.04)
- border-radius: 18px
- padding: 24px
- shadow: 0 4px 16px rgba(0,0,0,0.04)
- hover: transform translateY(-2px), shadow増加

**データビジュアライゼーション:**
- レーダーチャート: 青のグラデーション (#007aff)
- バーチャート: ミニマルデザイン
- 数値: 大きく、太字で表示
- アニメーション: smooth, 300ms

---

## カラーシステム

```css
:root {
  /* Primary */
  --blue-primary: #007aff;
  --blue-hover: #0051d5;

  /* Neutrals */
  --white: #ffffff;
  --gray-50: #fafafa;
  --gray-100: #f5f5f7;
  --gray-200: #e5e5e5;
  --gray-300: #d4d4d4;
  --gray-600: #6e6e73;
  --gray-900: #1d1d1f;

  /* Semantic */
  --success: #34c759;
  --warning: #ff9500;
  --error: #ff3b30;

  /* Backgrounds */
  --bg-primary: #ffffff;
  --bg-secondary: #f5f5f7;
}
```

---

## タイポグラフィ

```css
/* Headings */
.heading-xl {
  font-size: 80px;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: var(--gray-900);
}

.heading-lg {
  font-size: 48px;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.015em;
}

.heading-md {
  font-size: 32px;
  font-weight: 600;
  line-height: 1.25;
}

/* Body */
.body-lg {
  font-size: 21px;
  font-weight: 400;
  line-height: 1.5;
  color: var(--gray-600);
}

.body {
  font-size: 17px;
  font-weight: 400;
  line-height: 1.6;
}

.caption {
  font-size: 13px;
  font-weight: 400;
  color: var(--gray-600);
}
```

---

## コンポーネント

### Button

```tsx
// Primary
<button className="
  px-6 py-3
  bg-blue-primary text-white
  rounded-xl
  font-medium text-base
  shadow-lg shadow-blue-primary/25
  hover:bg-blue-hover
  hover:shadow-xl
  transition-all duration-300
  active:scale-95
">
  分析を開始
</button>

// Secondary
<button className="
  px-6 py-3
  bg-gray-100 text-gray-900
  rounded-xl
  font-medium text-base
  hover:bg-gray-200
  transition-all duration-300
">
  詳細を見る
</button>
```

### Card

```tsx
<div className="
  bg-white
  rounded-2xl
  p-6
  border border-gray-100
  shadow-sm
  hover:shadow-md
  hover:-translate-y-0.5
  transition-all duration-300
">
  {/* Content */}
</div>
```

### Input/Search Bar

```tsx
<div className="
  relative
  max-w-2xl mx-auto
">
  <input
    type="text"
    className="
      w-full
      px-6 py-4
      bg-gray-100
      border-none
      rounded-2xl
      text-lg
      placeholder-gray-600
      focus:bg-white
      focus:ring-2 focus:ring-blue-primary
      focus:shadow-lg
      transition-all duration-300
    "
    placeholder="店舗名や住所を検索..."
  />
  <SearchIcon className="
    absolute right-6 top-1/2 -translate-y-1/2
    text-gray-600
  " />
</div>
```

---

## アニメーション

```css
/* Smooth transitions */
.smooth {
  transition: all 300ms cubic-bezier(0.4, 0.0, 0.2, 1);
}

/* Scale on hover */
.scale-hover:hover {
  transform: scale(1.02);
}

/* Lift on hover */
.lift-hover:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.08);
}

/* Fade in */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.fade-in {
  animation: fadeIn 0.6s ease-out;
}
```

---

## レスポンシブ

```css
/* Mobile First */
.container {
  padding: 0 20px;
  max-width: 1200px;
  margin: 0 auto;
}

/* Tablet */
@media (min-width: 768px) {
  .container {
    padding: 0 40px;
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .container {
    padding: 0 80px;
  }
}
```

---

## 参考スクリーンショット

参考にすべきAppleのデザイン要素:
1. apple.com のヒーローセクション - 大きなテキスト、中央揃え
2. iOS Settings アプリ - カードベースレイアウト
3. macOS Big Sur - 丸みを帯びたコーナー、透明感
4. Apple Maps - クリーンな地図表示
5. Apple Music - データ可視化

---

## 実装順序

1. ✅ デザインシステム準備（完了）
2. ⬜ ホーム画面のヒーローセクション
3. ⬜ 検索機能とオートコンプリート
4. ⬜ ダッシュボードレイアウト
5. ⬜ レーダーチャートとデータビズ
6. ⬜ AIインサイトカード
7. ⬜ アニメーションと polishing

---

## 次のステップ

Super Designerまたは `/ui/iterate-design` コマンドを使用して:

```bash
/ui/iterate-design

プロンプト:
「AI Review Location Analystのホーム画面を作成。
Apple風の究極にシンプルなデザイン。
大きな見出し『店舗レビューをAIで分析』、
検索バー、プレビュー画像。
白背景、iOS Blue (#007aff)、SF Pro風フォント、
丸みを帯びたコーナー」
```

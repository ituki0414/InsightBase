# 🎨 Design Tokens & Version History

デザイントークン管理とバージョン履歴の完全ガイド

---

## 📋 目次

1. [デザイントークンとは](#デザイントークンとは)
2. [使い方](#使い方)
3. [バージョン履歴](#バージョン履歴)
4. [実例](#実例)

---

## 🎨 デザイントークンとは

**デザイントークン**は、デザインシステムの原子的な値（色、サイズ、間隔など）を一元管理する仕組みです。

### 従来の問題

```css
/* ファイル1 */
.button {
  background-color: #6366f1;
  padding: 12px 24px;
}

/* ファイル2 */
.card {
  background-color: #6366f1; /* 同じ色を再定義 */
  padding: 12px; /* 微妙に違う値 */
}

/* ファイル3 */
.header {
  background-color: #6467f2; /* タイポ！ */
}
```

**問題点:**
- 色が散在（一貫性がない）
- 変更時に全ファイル修正が必要
- タイポのリスク
- チーム間で共有困難

### トークン使用後

```json
// tokens.json（1箇所で管理）
{
  "color": {
    "brand": {
      "primary": "#6366f1"
    }
  },
  "spacing": {
    "md": "12px",
    "lg": "24px"
  }
}
```

```css
/* すべてのファイルで同じトークンを使用 */
.button {
  background-color: var(--color-brand-primary);
  padding: var(--spacing-md) var(--spacing-lg);
}

.card {
  background-color: var(--color-brand-primary);
  padding: var(--spacing-md);
}

.header {
  background-color: var(--color-brand-primary);
}
```

**メリット:**
- ✅ 1箇所変更で全体に反映
- ✅ 一貫性が保証される
- ✅ タイポ防止
- ✅ ダークモード対応が簡単
- ✅ プラットフォーム間で共有可能

---

## 🚀 使い方

### セットアップ

```bash
# 1. デザイントークンをビルド
cd design-tokens
node build-tokens.js

# 出力:
# ✅ platforms/css-variables.css
# ✅ platforms/tailwind-tokens.js
# ✅ platforms/theme.ts
```

### 1. CSS Variables として使用

```css
/* CSSファイルでインポート */
@import '../design-tokens/platforms/css-variables.css';

.my-component {
  /* トークンを使用 */
  background-color: var(--color-brand-primary);
  padding: var(--spacing-md);
  border-radius: var(--borderRadius-md);
  box-shadow: var(--shadow-lg);

  /* アニメーション */
  transition: all var(--animation-duration-normal) var(--animation-easing-easeInOut);
}

/* ダークモード対応（自動） */
.my-component {
  color: var(--color-text-primary); /* ライト: #18181b / ダーク: #fafafa */
}
```

### 2. Tailwind CSS として使用

```javascript
// tailwind.config.js
const designTokens = require('./design-tokens/platforms/tailwind-tokens');

module.exports = {
  ...designTokens,
  // 追加の設定
};
```

```jsx
// React コンポーネント
export function Button() {
  return (
    <button className="
      bg-brand-primary
      text-white
      px-lg
      py-md
      rounded-md
      shadow-lg
      transition-normal
      ease-easeInOut
      hover:shadow-xl
    ">
      Click me
    </button>
  );
}
```

### 3. TypeScript として使用

```typescript
// theme.ts をインポート
import { tokens } from '../design-tokens/platforms/theme';

// 使用例
const styles = {
  backgroundColor: tokens.color.brand.primary,
  padding: `${tokens.spacing.md} ${tokens.spacing.lg}`,
  borderRadius: tokens.borderRadius.md,
  boxShadow: tokens.shadow.lg,
};

// 型安全
console.log(tokens.color.semantic.success); // ✅ OK
console.log(tokens.color.semantic.invalid); // ❌ TypeScript error
```

---

## テーマ切り替え

### ライト/ダークモード

```html
<!-- 自動（OSの設定に従う） -->
<html>
  <!-- CSS変数が自動的に切り替わる -->
</html>

<!-- 手動切り替え -->
<html data-theme="dark">
  <!-- ダークモード強制 -->
</html>

<html data-theme="light">
  <!-- ライトモード強制 -->
</html>
```

```javascript
// JavaScriptで切り替え
function toggleTheme() {
  const html = document.documentElement;
  const currentTheme = html.getAttribute('data-theme');

  if (currentTheme === 'dark') {
    html.setAttribute('data-theme', 'light');
  } else {
    html.setAttribute('data-theme', 'dark');
  }
}
```

### カスタムテーマ作成

```json
// themes/my-theme.json
{
  "name": "My Custom Theme",
  "color": {
    "background": {
      "primary": {
        "value": "#ff6b6b",
        "type": "color"
      }
    }
  }
}
```

```bash
# ビルド
node build-tokens.js

# 新しいテーマが platforms/ に反映される
```

---

## 📚 バージョン履歴

### なぜ必要？

```
シナリオ:

Day 1: ダッシュボードデザイン作成 (ui-2.html)
       ↓
Day 2: クライアント「もっとカラフルに」
       → ui-2.html を修正 (v1.1.0)
       ↓
Day 3: クライアント「アニメーション追加」
       → ui-2.html を修正 (v1.2.0)
       ↓
Day 4: クライアント「やっぱり最初のデザインが良かった」
       → 困った！最初のファイルはもうない...😱
```

**バージョン履歴があれば:**
- Day 1のデザインに一瞬で復元
- すべてのバージョンを比較
- 変更理由もメモとして保存

---

### 使い方

#### 1. バージョンを保存

```bash
# 現在の状態を保存
/ui/save-version ui-2 "Initial design - client review"

# 出力:
# ✅ Version saved: ui-2 v1.0.0
# 📁 Location: ui-iterations/.versions/ui-2/v1.0.0.html
# 💬 Message: "Initial design - client review"
```

#### 2. バージョン一覧を表示

```bash
/ui/list-versions ui-2

# 出力:
# 📋 Version History: ui-2
#
# v1.2.0 (Latest)
# ├── Date: 2025-01-22 15:45
# ├── Message: "Added animations"
# └── File: .versions/ui-2/v1.2.0.html
#
# v1.1.0
# ├── Date: 2025-01-21 10:30
# ├── Message: "More colorful palette"
# └── File: .versions/ui-2/v1.1.0.html
#
# v1.0.0
# ├── Date: 2025-01-20 09:00
# ├── Message: "Initial design"
# └── File: .versions/ui-2/v1.0.0.html
```

#### 3. 過去のバージョンに復元

```bash
/ui/restore-version ui-2 1.0.0

# 出力:
# ⚠️ Warning: This will overwrite ui-2.html
# Current version will be saved as v1.2.1 (auto-backup)
# Proceed? (y/n)
#
# y
#
# ✅ Restored ui-2 to version 1.0.0
# Changes:
# - Current backed up as v1.2.1
# - Restored from: v1.0.0 (2025-01-20)
```

#### 4. バージョン比較

```bash
/ui/compare-versions ui-2 1.0.0 1.2.0

# 出力:
# 📊 Comparison: ui-2 v1.0.0 vs v1.2.0
#
# Key Differences:
# ✅ Added: Dark mode (145 lines)
# ✅ Added: Animations (32 lines)
# 🔄 Changed: Color palette (8 colors)
# ❌ Removed: Legacy support (25 lines)
#
# Visual comparison:
# open ui-iterations/.comparisons/ui-2_v1.0.0_vs_v1.2.0.html
```

---

## 📁 フォルダ構造

```
design-tokens/
├── tokens.json                 # マスタートークン定義
├── themes/
│   ├── light-theme.json        # ライトモードオーバーライド
│   └── dark-theme.json         # ダークモードオーバーライド
├── platforms/                  # 生成されたファイル（自動生成）
│   ├── css-variables.css       # CSS変数
│   ├── tailwind-tokens.js      # Tailwind設定
│   └── theme.ts                # TypeScript定義
├── build-tokens.js             # ビルドスクリプト
└── README.md

ui-iterations/
├── ui-1.html                   # 現在のイテレーション
├── ui-2.html
├── ui-3.html
├── .versions/                  # バージョン履歴
│   ├── index.json              # バージョンインデックス
│   ├── ui-1/
│   │   ├── v1.0.0.html
│   │   ├── v1.0.0.json         # メタデータ
│   │   ├── v1.1.0.html
│   │   └── v1.1.0.json
│   └── ui-2/
│       ├── v1.0.0.html
│       └── v1.0.0.json
└── .comparisons/               # バージョン比較
    └── ui-2_v1.0.0_vs_v1.2.0.html
```

---

## 🎯 実例

### 例1: ブランドカラー変更

**シナリオ:** ブランドカラーを青から紫に変更

```json
// tokens.json を編集
{
  "color": {
    "brand": {
      "primary": "#8b5cf6" // #6366f1 から変更
    }
  }
}
```

```bash
# トークンをビルド
node build-tokens.js

# すべてのUIが自動的に新しい色に！
# - ui-1.html
# - ui-2.html
# - ui-3.html
# - 本番アプリのコンポーネント
```

**Before:** 青いボタン
**After:** 紫のボタン（1箇所変更だけで全体が更新）

---

### 例2: ダークモード追加

**シナリオ:** 既存デザインにダークモードを追加

```json
// themes/dark-theme.json を編集
{
  "color": {
    "background": {
      "primary": {
        "value": "#18181b" // ダーク背景
      }
    },
    "text": {
      "primary": {
        "value": "#fafafa" // ライトテキスト
      }
    }
  }
}
```

```bash
# ビルド
node build-tokens.js

# HTMLに追加
<button onclick="toggleTheme()">🌙 Dark Mode</button>

<script>
function toggleTheme() {
  document.documentElement.setAttribute(
    'data-theme',
    document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'
  );
}
</script>
```

**結果:** すべてのUIがダークモード対応！

---

### 例3: デザイン反復のバージョン管理

**シナリオ:** クライアントとの反復デザイン

```bash
# Day 1: 初期デザイン
/ui/iterate-design "Modern dashboard"
→ ui-1.html, ui-2.html, ui-3.html 生成

# クライアントがui-2を選択
/ui/save-version ui-2 "v1.0 - Client approved initial design"

# Day 2: フィードバック反映
/ui/iterate-design "Iterate on ui-2.html with more vibrant colors"
→ ui-2.html 更新

/ui/save-version ui-2 "v1.1 - Added vibrant colors per client request"

# Day 3: さらに改善
/ui/iterate-design "Add animations to ui-2.html"
→ ui-2.html 更新

/ui/save-version ui-2 "v1.2 - Added micro-interactions and animations"

# Day 4: クライアント「最初のが良かった」
/ui/list-versions ui-2
# → v1.0, v1.1, v1.2 が表示される

/ui/restore-version ui-2 1.0.0
# → v1.0に復元（v1.2は自動バックアップされる）
```

---

### 例4: A/Bテスト用にバリエーション作成

```bash
# ベースライン
/ui/save-version ui-pricing "v1.0 - Control (current pricing page)"

# バリエーションA: 大きなCTA
/ui/iterate-design "ui-pricing with larger CTA buttons"
→ ui-pricing.html 更新
/ui/save-version ui-pricing "v1.1 - Variant A: Larger CTAs"

# バリエーションB: 証言追加
/ui/restore-version ui-pricing 1.0.0  # ベースに戻る
/ui/iterate-design "ui-pricing with customer testimonials"
→ ui-pricing.html 更新
/ui/save-version ui-pricing "v1.2 - Variant B: With testimonials"

# 比較
/ui/compare-versions ui-pricing 1.0.0 1.1.0  # Control vs Variant A
/ui/compare-versions ui-pricing 1.0.0 1.2.0  # Control vs Variant B
```

---

## 🔧 高度な使い方

### カスタムトークン追加

```json
// tokens.json
{
  "myApp": {
    "customToken": {
      "value": "42px",
      "type": "dimension",
      "description": "Special spacing for hero sections"
    }
  }
}
```

```bash
# ビルド
node build-tokens.js

# 使用
.hero {
  padding: var(--myApp-customToken);
}
```

### バージョンの自動保存

```bash
# Git hook として設定
# .git/hooks/pre-commit

#!/bin/bash
if [ -f ui-iterations/ui-2.html ]; then
  # 変更があれば自動バージョン保存
  /ui/save-version ui-2 "Auto-save: $(git log -1 --pretty=%B)"
fi
```

---

## 📊 メリット比較

| 機能 | トークンなし | トークンあり |
|------|-------------|-------------|
| **色変更** | 全ファイル修正 | 1箇所だけ |
| **一貫性** | 手動管理 | 自動保証 |
| **ダークモード** | 全色を再定義 | テーマ切り替えのみ |
| **プラットフォーム** | 各自で変換 | 自動生成 |
| **チーム共有** | 困難 | 簡単 |

| 機能 | バージョン履歴なし | バージョン履歴あり |
|------|------------------|------------------|
| **復元** | 不可能 | ワンクリック |
| **比較** | 手動 | 自動生成 |
| **履歴** | 不明 | 完全記録 |
| **安全性** | リスク高 | 自動バックアップ |

---

## 🆘 トラブルシューティング

### Q: トークンが反映されない

```bash
# ビルドし忘れていないか確認
node build-tokens.js

# CSSをインポートしているか確認
@import '../design-tokens/platforms/css-variables.css';
```

### Q: バージョンが見つからない

```bash
# インデックスを確認
cat ui-iterations/.versions/index.json

# バージョン再構築
/ui/list-versions ui-2
```

### Q: ダークモードが動かない

```html
<!-- data-theme属性を確認 -->
<html data-theme="dark">

<!-- または、CSSメディアクエリを確認 -->
@media (prefers-color-scheme: dark) {
  /* ダークモードスタイル */
}
```

---

## 📚 参考リソース

- [Design Tokens Specification](https://design-tokens.github.io/community-group/)
- [Style Dictionary](https://amzn.github.io/style-dictionary/) - トークン変換ツール
- [Theo](https://github.com/salesforce-ux/theo) - Salesforceのトークンツール

---

**Happy designing! 🎨**

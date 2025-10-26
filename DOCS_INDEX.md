# 📚 ドキュメント一覧

このプロジェクトの全ドキュメントを目的別に整理しています。

---

## 🎯 フロントエンド開発者向け（必読）

フロントエンドを実装する方は、この順番で読むことをお勧めします：

### 1️⃣ まずはこれ！クイックスタート
| ドキュメント | サイズ | 所要時間 | 内容 |
|-------------|--------|---------|------|
| **[QUICKSTART.md](QUICKSTART.md)** | 9.5KB | 5分 | 30分で動かす最速ガイド |

### 2️⃣ バックエンドを理解する
| ドキュメント | サイズ | 所要時間 | 内容 |
|-------------|--------|---------|------|
| **[BACKEND_FOR_FRONTEND_DEVS.md](BACKEND_FOR_FRONTEND_DEVS.md)** ⭐ | 17KB | 15分 | **必読！**バックエンドの使い方 |
| [API_SPECIFICATION.md](API_SPECIFICATION.md) | 12KB | 10分 | API仕様の詳細 |

### 3️⃣ フロントエンドを実装する
| ドキュメント | サイズ | 所要時間 | 内容 |
|-------------|--------|---------|------|
| **[FRONTEND_GUIDE.md](FRONTEND_GUIDE.md)** ⭐ | 19KB | 20分 | **必読！**完全な実装ガイド |
| [IMPLEMENTATION_STEPS.md](IMPLEMENTATION_STEPS.md) | 16KB | 15分 | ステップバイステップの手順 |

### 4️⃣ 参考資料
| ドキュメント | サイズ | 内容 |
|-------------|--------|------|
| [REFACTORING.md](REFACTORING.md) | 5.8KB | コード改善の詳細 |
| [BACKEND_ARCHITECTURE.md](BACKEND_ARCHITECTURE.md) | 21KB | 技術的な詳細 |

---

## 📖 推奨読書順序

```
START
  ↓
QUICKSTART.md (5分)
  ↓
BACKEND_FOR_FRONTEND_DEVS.md (15分) ← 必読！
  ↓
FRONTEND_GUIDE.md (20分) ← 必読！
  ↓
IMPLEMENTATION_STEPS.md (15分)
  ↓
実装開始！
  ↓
困ったらAPI_SPECIFICATION.mdを参照
```

**合計読書時間: 約55分**

---

## 🔍 目的別インデックス

### すぐに始めたい
→ [QUICKSTART.md](QUICKSTART.md)

### バックエンドAPIの使い方を知りたい
→ [BACKEND_FOR_FRONTEND_DEVS.md](BACKEND_FOR_FRONTEND_DEVS.md) ⭐必読

### 完全な実装手順が欲しい
→ [FRONTEND_GUIDE.md](FRONTEND_GUIDE.md) ⭐必読
→ [IMPLEMENTATION_STEPS.md](IMPLEMENTATION_STEPS.md)

### API仕様の詳細を確認したい
→ [API_SPECIFICATION.md](API_SPECIFICATION.md)

### バックエンドの技術詳細を知りたい
→ [BACKEND_ARCHITECTURE.md](BACKEND_ARCHITECTURE.md)

### リファクタリング内容を確認したい
→ [REFACTORING.md](REFACTORING.md)

---

## 📊 ドキュメントマップ

```
プロジェクトルート/
│
├── 📘 README.md (7.6KB)
│   └─ プロジェクト概要・全体像
│
├── 🚀 スタートガイド
│   ├── QUICKSTART.md (9.5KB) ⭐
│   ├── SETUP_GUIDE.md (5.1KB)
│   └── FRONTEND_GUIDE.md (19KB) ⭐
│
├── 🔌 バックエンド
│   ├── BACKEND_FOR_FRONTEND_DEVS.md (17KB) ⭐必読
│   ├── API_SPECIFICATION.md (12KB)
│   ├── BACKEND_ARCHITECTURE.md (21KB)
│   └── BACKEND_ONLY.md (3.3KB)
│
├── 💻 フロントエンド実装
│   ├── IMPLEMENTATION_STEPS.md (16KB)
│   ├── UI_GENERATION_PROMPT.md (7.6KB)
│   └── CLAUDE_DESIGNER.md (14KB)
│
├── 🔧 開発
│   ├── REFACTORING.md (5.8KB)
│   └── FUNCTIONALITY_CHECK.md (6.4KB)
│
└── 📅 今後の予定
    ├── ADVANCED_FEATURES_ROADMAP.md (15KB)
    ├── NEW_FEATURES.md (6.8KB)
    └── BOLT_INTEGRATION.md (7.3KB)
```

---

## ⚡ クイックリファレンス

### よく使うコマンド

```bash
# 開発サーバー起動
npm run dev

# ビルド
npm run build

# 型チェック
npm run type-check

# リント
npm run lint
```

### よく使うファイルパス

```
types/index.ts              # 型定義
lib/api/client.ts           # APIクライアント
lib/constants/index.ts      # 定数
components/                 # UIコンポーネント
app/api/analyze/route.ts    # バックエンドAPI
```

### よく使うAPIエンドポイント

```typescript
// 店舗を分析
POST /api/analyze
{ place_id, user_id }

// 分析結果を取得
GET /api/analyze?store_id={id}
```

---

## 🎓 学習パス

### 初心者向け（所要時間: 1時間）

1. README.md を読む (5分)
2. QUICKSTART.md で動かしてみる (30分)
3. BACKEND_FOR_FRONTEND_DEVS.md でAPIを理解 (15分)
4. FRONTEND_GUIDE.md の概要を読む (10分)

### 中級者向け（所要時間: 2-3時間）

1. 初心者向けを完了
2. FRONTEND_GUIDE.md を熟読 (30分)
3. IMPLEMENTATION_STEPS.md で実装開始 (1-2時間)

### 上級者向け（所要時間: 4-5時間）

1. 中級者向けを完了
2. BACKEND_ARCHITECTURE.md で技術詳細を理解 (30分)
3. API_SPECIFICATION.md で仕様を確認 (20分)
4. 完全な実装を完了 (3-4時間)

---

## 🆘 困ったときは

### エラーが出た
→ [BACKEND_FOR_FRONTEND_DEVS.md#エラーハンドリング](BACKEND_FOR_FRONTEND_DEVS.md#エラーハンドリング)

### APIの使い方がわからない
→ [API_SPECIFICATION.md](API_SPECIFICATION.md)

### 実装方法がわからない
→ [IMPLEMENTATION_STEPS.md](IMPLEMENTATION_STEPS.md)

### デザインに迷っている
→ [FRONTEND_GUIDE.md#スタイリングガイド](FRONTEND_GUIDE.md#スタイリングガイド)

---

## 📌 重要な注意事項

### 環境変数の設定が必須

`.env.local` ファイルに以下を設定してください：

```bash
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_key
GOOGLE_PLACES_API_KEY=your_key
ANTHROPIC_API_KEY=your_key
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
SUPABASE_SERVICE_KEY=your_key
```

詳細は [FRONTEND_GUIDE.md#環境設定](FRONTEND_GUIDE.md#環境設定) を参照

---

## 🎯 次のステップ

1. ✅ [QUICKSTART.md](QUICKSTART.md) を読む
2. ✅ 環境変数を設定する
3. ✅ [BACKEND_FOR_FRONTEND_DEVS.md](BACKEND_FOR_FRONTEND_DEVS.md) を読む
4. ✅ [FRONTEND_GUIDE.md](FRONTEND_GUIDE.md) を読む
5. ▶️ **実装開始！**

---

**準備は整いました！素晴らしいフロントエンドを作ってください！** 🚀

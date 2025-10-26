# 🚀 アクセスガイド

AI Review Location Analyst - 起動完了！

---

## ✅ 開発サーバー起動中

```
http://localhost:3001
```

---

## 📱 利用可能なページ

### 1. ランディングページ
```
http://localhost:3001/landing
```

**内容**:
- ✅ ヒーローセクション（キャッチコピー + CTA）
- ✅ 機能紹介セクション
- ✅ 統計・実績セクション
- ✅ CTAセクション
- ✅ フッター

**確認ポイント**:
- スムーズスクロール
- モバイル対応ナビゲーション
- アニメーション

---

### 2. デモページ
```
http://localhost:3001/demo
```

**内容**:
- ✅ インタラクティブ地図（5つのサンプルPOI）
- ✅ 6因子スコアグリッド
- ✅ レーダーチャート（単一 & 比較）
- ✅ 評価分布グラフ
- ✅ トレンドキーワードクラウド
- ✅ センチメント分析
- ✅ 改善提案リスト

**確認ポイント**:
- 地図のマーカーがスコア別に色分け
- InfoWindowでPOI詳細表示
- グラフの表示

---

### 3. メインページ
```
http://localhost:3001
```

---

## 🎯 クイック動作確認

### 1. ブラウザで開く

```bash
# macOSの場合
open http://localhost:3001/landing
open http://localhost:3001/demo

# Windowsの場合
start http://localhost:3001/landing
start http://localhost:3001/demo
```

### 2. デモページで確認すべき項目

#### ✅ 地図表示
- [ ] 5つのPOIマーカーが表示される
- [ ] マーカーをクリックするとInfoWindowが表示
- [ ] スコアに応じて色が変わる（緑/青/オレンジ/赤）

#### ✅ レーダーチャート
- [ ] 6因子スコアが六角形で表示
- [ ] 比較チャートが2色で表示

#### ✅ グラフ
- [ ] 評価分布グラフ（★1-5）
- [ ] トレンドキーワード表示

---

## 🔧 開発サーバーの操作

### サーバー起動（既に起動中）

```bash
cd /Users/itsukiokamoto/ai-review-location-analyst
npm run dev
```

### サーバー停止

```
Ctrl + C
```

### サーバー再起動

```bash
npm run dev
```

---

## 📊 ポート設定

### 現在のポート設定

```json
// package.json
{
  "scripts": {
    "dev": "next dev -p 3001",
    "start": "next start -p 3001"
  }
}
```

### ポート変更方法

`package.json`の`scripts`セクションで変更：

```json
"dev": "next dev -p YOUR_PORT"
```

---

## 🌐 本番環境URL（Vercelデプロイ後）

デプロイ後は以下のようなURLでアクセス可能：

```
https://your-app-name.vercel.app/landing
https://your-app-name.vercel.app/demo
```

---

## 🐛 トラブルシューティング

### ページが表示されない

1. **開発サーバーが起動しているか確認**
   ```bash
   lsof -ti:3001
   ```

2. **ポートが使用中の場合**
   ```bash
   # プロセスを停止
   kill -9 $(lsof -ti:3001)

   # サーバー再起動
   npm run dev
   ```

3. **ブラウザのキャッシュをクリア**
   - Chrome: Cmd + Shift + R (Mac) / Ctrl + Shift + R (Windows)

### 地図が表示されない

1. **`.env.local`のAPIキー確認**
   ```bash
   cat .env.local | grep GOOGLE_MAPS_API_KEY
   ```

2. **正しいAPIキーが設定されているか確認**
   ```
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyCsZfi9-SVfeS7bNOpoYryMZj7XOUfvT0k
   ```

### ビルドエラー

```bash
# キャッシュクリア
rm -rf .next node_modules

# 再インストール
npm install

# 起動
npm run dev
```

---

## 📱 モバイルでの確認

### 同一ネットワーク内で確認

1. **PCのローカルIPアドレスを確認**
   ```bash
   # macOS / Linux
   ifconfig | grep "inet " | grep -v 127.0.0.1

   # Windows
   ipconfig
   ```

2. **モバイルブラウザで開く**
   ```
   http://YOUR_LOCAL_IP:3001/landing
   http://YOUR_LOCAL_IP:3001/demo
   ```

   例:
   ```
   http://192.168.1.100:3001/landing
   ```

---

## 🎯 次のアクション

### 今すぐ確認

1. **ランディングページ**
   ```
   http://localhost:3001/landing
   ```

2. **デモページ**
   ```
   http://localhost:3001/demo
   ```

### カスタマイズ

- コンポーネントの編集: `components/`
- ページの編集: `app/`
- スタイルの変更: `app/globals.css`

### デプロイ

- Vercel: [GCP_DEPLOYMENT_GUIDE.md](GCP_DEPLOYMENT_GUIDE.md)
- GCPバックエンド: `./deploy.sh`

---

## 📞 サポート

**完全ガイド**:
- [FINAL_SUMMARY.md](FINAL_SUMMARY.md) - 全体サマリー
- [FRONTEND_COMPONENTS_GUIDE.md](FRONTEND_COMPONENTS_GUIDE.md) - コンポーネント詳細
- [GCP_DEPLOYMENT_GUIDE.md](GCP_DEPLOYMENT_GUIDE.md) - デプロイ手順

---

## 🎉 準備完了！

**すべてのページが起動しています：**

```
✅ ランディングページ: http://localhost:3001/landing
✅ デモページ: http://localhost:3001/demo
✅ メインページ: http://localhost:3001
```

**今すぐブラウザで確認してください！** 🚀

---

**最終更新**: 2025-10-20
**ポート**: 3001
**状態**: 起動中 ✅

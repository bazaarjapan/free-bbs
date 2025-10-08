# データベースセットアップ / Database Setup

現在、`.env.local` ファイルが存在しないため、データベース接続エラーが発生しています。

## 🚀 最速セットアップ: Neon (推奨)

### 1. Neon で無料 PostgreSQL データベースを作成

Neon は無料で PostgreSQL データベースを提供しており、セットアップが最も簡単です。

1. https://neon.tech にアクセス
2. GitHub アカウントでサインアップ（無料）
3. 新しいプロジェクトを作成
4. 接続文字列をコピー（`postgresql://...` で始まる文字列）

### 2. .env.local を作成

プロジェクトのルートディレクトリで以下のコマンドを実行：

```bash
# Windows (PowerShell)
New-Item -Path .env.local -ItemType File

# macOS/Linux
touch .env.local
```

`.env.local` ファイルに以下を記入：

```env
# 管理者認証
ADMIN_USER=admin
ADMIN_PASS=admin123

# Neon からコピーした接続文字列を貼り付け
POSTGRES_URL="postgresql://username:password@ep-xxx.region.neon.tech/dbname?sslmode=require"
```

### 3. データベーススキーマを作成

```bash
# Drizzle Kit をインストール
npm install -D drizzle-kit

# drizzle.config.ts を作成（下記の内容）
```

**drizzle.config.ts** を作成：

```typescript
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.POSTGRES_URL!,
  },
});
```

スキーマをプッシュ：

```bash
npx drizzle-kit push
```

### 4. 開発サーバーを再起動

```bash
# Ctrl+C で停止してから再起動
npm run dev
```

### 5. 動作確認

http://localhost:3000 にアクセス → 掲示板が表示されます！

---

## 📋 その他のオプション

### オプション A: Vercel Postgres

1. Vercel にプロジェクトをデプロイ
2. Storage → Create Database → Postgres
3. 環境変数を `.env.local` にコピー

### オプション B: Supabase

1. https://supabase.com でプロジェクト作成
2. Settings → Database → Connection String をコピー
3. `.env.local` に貼り付け

### オプション C: ローカル PostgreSQL

PostgreSQL をローカルにインストール済みの場合：

```env
POSTGRES_URL="postgresql://postgres:password@localhost:5432/free_bbs"
```

---

## ⚠️ トラブルシューティング

### エラー: "missing_connection_string"

→ `.env.local` ファイルが存在しないか、`POSTGRES_URL` が設定されていません

**確認方法:**
```bash
# .env.local が存在するか確認
ls -la .env.local

# 内容を確認
cat .env.local
```

### エラー: "relation does not exist"

→ データベーススキーマが作成されていません

**解決方法:**
```bash
npx drizzle-kit push
```

### 環境変数が読み込まれない

→ 開発サーバーを再起動してください

```bash
# Ctrl+C で停止
npm run dev
```

### Turbopack で環境変数が読み込まれない場合

`.env.local` ファイルの形式を確認：

```env
# ✅ 正しい形式
POSTGRES_URL="postgresql://..."

# ❌ 間違い（引用符なし）
POSTGRES_URL=postgresql://...

# ❌ 間違い（スペースあり）
POSTGRES_URL = "postgresql://..."
```

---

## 🎯 Quick Start (コピペ用)

```bash
# 1. .env.local を作成
cat > .env.local << 'EOF'
ADMIN_USER=admin
ADMIN_PASS=admin123
POSTGRES_URL="YOUR_CONNECTION_STRING_HERE"
EOF

# 2. YOUR_CONNECTION_STRING_HERE を実際の接続文字列に置き換え
# 3. Drizzle Kit をインストール
npm install -D drizzle-kit

# 4. drizzle.config.ts を作成
cat > drizzle.config.ts << 'EOF'
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.POSTGRES_URL!,
  },
});
EOF

# 5. スキーマをプッシュ
npx drizzle-kit push

# 6. 開発サーバーを起動
npm run dev
```

---

## 📞 サポート

質問や問題がある場合は、以下を確認してください：

1. `.env.local` ファイルが存在するか
2. `POSTGRES_URL` が正しい形式か
3. データベースが起動しているか
4. 開発サーバーを再起動したか

それでも解決しない場合は、エラーメッセージをコピーして開発者に相談してください。

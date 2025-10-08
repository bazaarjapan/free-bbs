# セットアップガイド / Setup Guide

## 現在の状態 / Current Status

✅ **完了**: ルートページ (/) から /board への自動リダイレクト
❌ **未完了**: データベース接続設定

## 次のステップ / Next Steps

### 1. 環境変数の設定

`.env.local` ファイルを作成してください：

```bash
# .env.local.example をコピー
cp .env.local.example .env.local
```

`.env.local` を編集して以下の値を設定：

```env
# 管理者認証
ADMIN_USER=admin
ADMIN_PASS=your-secure-password

# データベース接続（以下のいずれかを選択）
```

#### オプション A: ローカル開発用（PostgreSQL をローカルで実行）

```env
POSTGRES_URL="postgresql://username:password@localhost:5432/free-bbs"
```

#### オプション B: Vercel Postgres を使用

1. Vercel プロジェクトダッシュボードで Postgres を有効化
2. 環境変数を自動コピー
3. `.env.local` に貼り付け

#### オプション C: 他の PostgreSQL サービス（Supabase, Neon など）

接続文字列を `POSTGRES_URL` に設定

### 2. Drizzle Kit のインストール

```bash
npm install -D drizzle-kit
```

### 3. Drizzle 設定ファイルの作成

`drizzle.config.ts` を作成：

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

### 4. データベーススキーマの作成

```bash
# スキーマをデータベースに適用
npx drizzle-kit push
```

このコマンドで以下のテーブルが作成されます：
- `posts` - 投稿データ
- `settings` - 掲示板設定

### 5. 初期設定データの投入（オプション）

設定テーブルに初期値を投入する場合：

```typescript
// scripts/seed-settings.ts を作成して実行
import { db } from "@/lib/db";
import { settings } from "@/lib/db/schema";

async function seed() {
  await db.insert(settings).values([
    { key: "latestCount", value: 10 },
    { key: "newBadgeThresholdDays", value: 30 },
    { key: "boardHeaderTitle", value: "新着情報" },
  ]);
}

seed().then(() => console.log("Seeding complete"));
```

### 6. 開発サーバーの再起動

```bash
# 環境変数を読み込むため再起動
npm run dev
```

### 7. 動作確認

1. http://localhost:3000/ にアクセス
2. 自動的に http://localhost:3000/board にリダイレクト
3. 「公開中のお知らせはまだありません。」が表示されれば成功！

### 8. 管理画面で投稿を作成

1. http://localhost:3000/admin にアクセス
2. Basic 認証で `.env.local` の ADMIN_USER/ADMIN_PASS を入力
3. 投稿を作成して公開
4. http://localhost:3000/board で表示確認

## トラブルシューティング

### エラー: "missing_connection_string"

→ `.env.local` に `POSTGRES_URL` が設定されていません

### エラー: "relation does not exist"

→ `npx drizzle-kit push` でスキーマを作成してください

### 管理画面にアクセスできない

→ `.env.local` の `ADMIN_USER` と `ADMIN_PASS` を確認

### ファイルアップロードが失敗する

→ `.env.local` に `BLOB_READ_WRITE_TOKEN` を設定してください
（ローカル開発では Vercel Blob Storage の代わりにローカルストレージを使用する実装が必要）

## 参考リンク

- [Drizzle ORM Documentation](https://orm.drizzle.team/)
- [Vercel Postgres Documentation](https://vercel.com/docs/storage/vercel-postgres)
- [Next.js Environment Variables](https://nextjs.org/docs/app/building-your-application/configuring/environment-variables)

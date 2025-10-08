# Technology Stack

## アーキテクチャ
Next.js 15 (App Router) をベースにしたサーバー/クライアント一体型 SPA。サーバーアクションと API ルートで投稿・認証処理を実装し、Vercel Postgres を永続層、Vercel Blob をメディアストレージとして利用予定。

## 使用技術
### 言語とフレームワーク
- TypeScript 5：全体の型安全な実装
- React 19 + Next.js 15：UI とルーティング、ISR 等の配信制御
- Tailwind CSS 4：スタイルユーティリティとデザイントークン管理

### 依存関係
- `eslint` / `eslint-config-next`：静的解析と Core Web Vitals ルールチェック
- `@tailwindcss/postcss`：Tailwind 4 対応の PostCSS パイプライン
- 型定義パッケージ（`@types/*`）：Node/React の型補完

## 開発環境
### 必要なツール
- Node.js 18 以上（Next.js 15 推奨環境）
- npm（プロジェクトは npm scripts を標準化）
- Vercel CLI（任意、環境変数や Blob 操作用）

### よく使うコマンド
- 起動：`npm run dev`（Turbopack 開発サーバー）
- テスト：未設定（将来 `npm run test` を追加予定）
- ビルド：`npm run build`（本番ビルド、Turbopack）
- Lint：`npm run lint`（ESLint Core Web Vitals ルール）
- 本番確認：`npm run start`（ビルド済みアセットのローカル提供）

## 環境変数
- `ADMIN_PASSWORD`：管理画面ログイン用の共有パスワード
- `SESSION_PASSWORD`：セッション暗号鍵（32文字以上）
- `POSTGRES_*`：Vercel Postgres 接続情報（URL/ユーザー/DB など）
- `BLOB_READ_WRITE_TOKEN` / `BLOB_PUBLIC_BASE_URL`：Vercel Blob 認証と公開 URL

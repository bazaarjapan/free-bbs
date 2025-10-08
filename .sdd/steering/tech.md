# Technology Stack

## アーキテクチャ
Next.js 15 App Router を基盤に、Vercel 上でのホスティングと Edge Middleware によるベーシック認証を組み合わせて管理ルートを保護する。投稿データと掲示板設定は Vercel Postgres に保存し、添付ファイルは Vercel Blob Storage に配置することで追加インフラを排除する計画である。

## 使用技術
### 言語とフレームワーク
- TypeScript 5.x: アプリケーション実装と言語統一
- Next.js 15.5.4 (App Router): SSR/ISR とルーティング
- React 19.1.0: UI コンポーネント構築
- Tailwind CSS 4: ユーティリティベースのスタイリング

### 依存関係
- ESLint 9 + eslint-config-next 15.5.4: コード品質チェック
- @tailwindcss/postcss, tailwindcss 4: PostCSS パイプラインとデザインユーティリティ
- @types/node / @types/react / @types/react-dom: TypeScript 型補完
- (要件) Mantine UI, Tiptap, @vercel/blob, Prisma または Drizzle, sharp: 管理画面 UI・リッチエディタ・アップロード処理・Postgres アクセスでの採用を想定

## 開発環境
### 必要なツール
- Node.js 18 以降: Next.js 15 サポート対象
- npm: 公式スクリプト実行
- Vercel プロジェクト設定: Postgres・Blob サービス有効化

### よく使うコマンド
- 起動: `npm run dev` (Turbopack)
- テスト: ― (自動テスト未整備、lint 実行が最低限)
- ビルド: `npm run build`
- 本番サーブ: `npm run start`
- 静的解析: `npm run lint`

## 環境変数
- `ADMIN_USER`: ベーシック認証のユーザー名
- `ADMIN_PASS`: ベーシック認証のパスワード
- Vercel Postgres/Blob 接続情報: Vercel が発行する接続 URL・トークンを `.env.local` と Vercel 環境変数に設定

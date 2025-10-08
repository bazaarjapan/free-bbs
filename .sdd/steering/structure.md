# Project Structure

## ルートディレクトリ構成
```
/
├── app/              # Next.js App Router ルート。layout/page とグローバルスタイルを配置
├── docs/             # 要件定義などのドキュメント
├── public/           # Next.js が配信する静的アセット
├── .sdd/             # SDD 関連ドキュメントと生成ターゲット
├── node_modules/     # npm 依存パッケージ (生成物)
├── .next/            # Next.js ビルド成果物 (生成物)
├── AGENTS.md         # リポジトリ運用ガイドライン
├── README.md         # プロジェクト概要
├── package.json      # npm スクリプトと依存関係
├── package-lock.json # npm ロックファイル
├── tsconfig.json     # TypeScript 設定
├── eslint.config.mjs # ESLint 設定
└── next.config.ts    # Next.js 設定
```

## コード構成パターン
- App Router を採用し、`app/layout.tsx` に共通 UI とメタデータ、`app/page.tsx` にトップページの実装を配置する。
- グローバルスタイルは `app/globals.css` に集約し、Tailwind ユーティリティで UI を組み立てる。
- 管理画面や公開画面は今後 `app/board/` や `app/admin/` などサブルートとして追加していく見込み。

## ファイル命名規則
- ページ・コンポーネント: PascalCase (`AdminDashboard.tsx`)
- フック・ユーティリティ: camelCase (`useNoticeBoard.ts`)
- CSS/設定ファイル: kebab-case または慣例に従う (`globals.css`, `next.config.ts`)

## 主要な設計原則
- 追加インフラを持たず、Vercel が提供するホスティング・Postgres・Blob サービス内で完結する。
- 基本認証で管理ルートを保護し、環境変数 (`ADMIN_USER`, `ADMIN_PASS`) を `.env.local` と Vercel に安全に保持する。
- 掲示板の表示設定やデータは Vercel Postgres で一元管理し、UI は Tailwind ベースでレスポンシブ対応する。

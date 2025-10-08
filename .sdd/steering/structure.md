# Project Structure

## ルートディレクトリ構成
```
/
├── app/            # App Router ツリー（layout.tsx, page.tsx, globals.css）
├── public/         # 静的アセット（SVG, favicon）
├── docs/           # 要件ドキュメント（requirements.md 等）
├── .sdd/           # 仕様駆動開発ドキュメント群
├── AGENTS.md       # コントリビュータガイド
├── package.json    # npm スクリプトと依存関係
├── tsconfig.json   # TypeScript 設定
└── next.config.ts  # Next.js 設定
```

## コード構成パターン
App Router を用い、`app/layout.tsx` でグローバル UI とメタ設定、`app/page.tsx` でトップページを構成する。今後の画面は `app/{route}/page.tsx` と `app/{route}/layout.tsx` を追加して拡張し、共通スタイルは `app/globals.css` および Tailwind ユーティリティで管理する。

## ファイル命名規則
- ページ/コンポーネント：PascalCase（例：`AdminDashboard.tsx`）
- フック・ユーティリティ：camelCase（例：`useNoticeBoard.ts`）
- スタイル/設定：ハイフン区切りまたは既定ファイル名（例：`globals.css`, `postcss.config.mjs`）

## 主要な設計原則
- **型安全性**：TypeScript の `strict` 設定を維持し、`any` は極力回避
- **UI 一貫性**：Tailwind ユーティリティとデザイントークンを共通化し、重複スタイルを避ける
- **セキュリティ重視**：管理画面は環境変数で保護し、投稿データはサニタイズとバリデーションを徹底
- **デプロイ容易性**：GitHub → Vercel の自動デプロイ前提で、環境変数とビルド手順をシンプルに保つ

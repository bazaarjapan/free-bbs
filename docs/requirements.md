# お知らせ掲示板 要件定義書

## 1. 概要
Vercel 上で運用する Next.js アプリに、管理者のみが投稿できるお知らせ掲示板機能を実装する。Google Sites から iframe 埋め込みで閲覧でき、リッチテキスト投稿・添付ファイル・YouTube プレビューを備えたシンプルな新着情報ページを提供する。インフラは Vercel が提供する機能（Next.js ホスティング、Vercel Postgres、Vercel Blob Storage、環境変数）に限定する。

### 1.1 利用サービスと主要ライブラリ
- ホスティング / Functions / Middleware: Vercel + Next.js App Router
- データベース: Vercel Postgres（Prisma または Drizzle を想定）
- ファイル保存: Vercel Blob Storage
- 認証: Next.js Middleware + 基本認証（環境変数管理）
- UI / エディタ候補: Mantine UI（React 向けコンポーネントライブラリ） + Tiptap（リッチテキストエディタ）（インストール例: `npm i @mantine/core @mantine/hooks @tiptap/react @tiptap/starter-kit`）
- 画像処理: `@vercel/blob` のアップロード機能 + `sharp`（サーバレス関数内で使用）

## 2. ステークホルダー
- 管理者: お知らせの作成・編集・公開を行う担当者。
- 閲覧者: Google Sites 上の組織内ユーザー。閲覧のみ。
- 開発者 / 運用者: システム保守と改善を担当。

## 3. システム範囲
- 管理画面 (`/admin/*`) と公開画面 (`/board`) の 2 種。認証機能、投稿管理 API、データストア、ファイルストレージ、iframe 向け表示を含む。
- サーバーサイドは Vercel Functions／Edge Middleware、データ保存は Vercel Postgres と Vercel Blob Storage のみを使用し、追加の外部サービスは導入しない。
- 通知配信、検索、アクセスログ分析などは対象外。

## 4. 機能要件
### 4.1 管理者認証・権限
- Next.js Middleware によるベーシック認証を実装し、`ADMIN_USER`/`ADMIN_PASS` (Vercel 環境変数) の一致で `/admin/*` と投稿 API を保護する。

### 4.2 投稿作成・編集
- Tiptap + Mantine ベースの投稿フォームでフォントサイズ、色、太字、箇条書き等のリッチテキスト編集を提供。必要であれば Tiptap の拡張（Color, TextStyle, Link）を有効化する。
- 画像・PDF・Word・Excel・PowerPoint の添付を許可し、アップロード API (`/api/uploads`) を通じて Vercel Blob Storage に保存。受け取り時に 10MB を超えるファイルはエラーメッセージを返す。
- 画像はアップロード直後にサーバレス関数で自動リサイズ（例: 横幅 1280px に縮小）して最適化版 URL を保存する。
- YouTube URL を貼り付けると動画 ID を抽出し、サムネイル付きプレビューをエディタと公開画面に表示。必要に応じて oEmbed API を利用する。
- 下書き保存・公開切り替え・編集・削除をサポート。公開状態は `draft` / `published` で管理し、ボタン操作で状態変更できるようにする。

### 4.3 投稿管理
- 投稿メタ情報にはタイトル、スラッグ、本文 JSON、公開状態、作成者、作成日時、更新日時、公開日時を保持。ストレージ URL とファイル種別を添付配列に格納。
- 投稿は Vercel Postgres (JSONB カラム含む) に保存し、API から更新・取得できる。

### 4.4 公開ビュー
- `/board` で公開状態の投稿のみを取得。設定値 `latestCount` で指定した件数（既定 10 件）を新着順に表示し、それ以外は非表示。
- ヘッダーに「新着情報」タイトルと当日の更新日を表示。
- 各投稿で公開日を表示し、公開日が設定値 `newBadgeThresholdDays` 以内なら赤文字「New!」バッジを付与。
- 本文・添付一覧・関連リンクボタン・YouTube サムネイルをシンプルな白背景 UI で表示。iframe 埋め込みで崩れないレスポンシブ対応。
- ピン留め投稿がある場合は一覧の先頭に表示し、残り枠に最新投稿を配置する。

### 4.5 表示・動作設定
- 表示件数 (例: 最新 5, 10, 20 件) や「New!」バッジ表示日数、ヘッダータイトル文言を設定値として管理できるようにする。既定値は `latestCount=10`、`newBadgeThresholdDays=30`。
- 設定値は Vercel Postgres の `settings` テーブル、または環境変数で管理し、管理画面の「掲示板設定」フォームから更新できるようにする。保存後は `revalidatePath('/board')` を実行して公開ページに即時反映する。

### 4.6 掲示板に必要な追加機能
- 投稿ごとに「関連リンク URL」と「リンクラベル」を追加項目として保持し、公開ビューでボタン表示する。複数 URL を扱う場合は最大 3 件まで登録可能とする。
- リッチテキスト本文内の http/https URL は自動的にリンク化する。
- 投稿のプレビュー表示（公開前に iframe レイアウトで確認）を管理画面に用意し、「プレビューを見る」ボタンでモーダル表示する。
- 投稿には任意の「固定表示（ピン留め）」フラグを設定でき、ピン留め中は一覧の先頭に表示する（件数制限とは別枠で計上）。


## 5. 非機能要件
- **パフォーマンス**: 公開ページは初回ロード 2 秒以内 (Vercel 実行環境想定)、添付サムネイルは遅延読み込み。
- **セキュリティ**: 管理ルートは HTTPS 強制・ベーシック認証のみ許可。アップロード制限 10MB/ファイル、許可 MIME タイプのみ受理。機微情報は `.env.local` と Vercel 環境変数で管理。
- **可用性**: Vercel 標準 SLA 内で稼働。DB/Blob 障害時はユーザーフィードバック (エラー表示) を行う。
- **アクセシビリティ**: 色覚バリアフリーに配慮し、赤バッジは文字＋アイコンで補完検討。
- **国際化**: 日本語 UI を標準とし、コンテンツは UTF-8 で保存。

## 6. データ要件
- Postgres テーブル `posts` (id, title, slug, content_json, status, author, created_at, updated_at, published_at, is_pinned, attachments_json, links_json)。`content_json` などは JSONB 型（JSON をそのまま保存できる Postgres フィールド）を使用する。
- 添付 JSON は `{ url, name, type, size, width?, height? }` を保持。リンク JSON は `{ url, label }` を配列で保持し、最大 3 件。
- Postgres テーブル `settings` (key, value, updated_at)。主要キーは `latestCount`, `newBadgeThresholdDays`, `boardHeaderTitle` など。値は JSON 文字列として保存し、API で読み書きする。
- Blob Storage では `posts/{postId}/{timestamp}-{filename}` の命名規則を推奨し、共通接頭辞で投稿ごとのファイルを整理する。

## 7. 外部インターフェース
- Google Sites iframe 埋め込み。`X-Frame-Options` と CORS で `*.googleusercontent.com` を許可。
- YouTube 埋め込み: oEmbed 取得または静的サムネイル URL (`https://img.youtube.com/vi/{id}/hqdefault.jpg`) を利用。
- 管理 API: `/api/posts` (GET/POST), `/api/posts/[id]` (PATCH/DELETE)、`/api/uploads` (POST)、`/api/settings` (GET/PATCH)。

## 8. 運用・保守要件
- 変更管理: README / AGENTS.md に環境変数と初期化手順を追記し、リリース時は Vercel 環境の設定とマイグレーションを実施。
- バックアップ: Vercel Postgres の自動バックアップ機能を利用し、Blob については必要に応じて定期エクスポート。
- ログ: Vercel ログと Postgres クエリログで基本調査。追加監視は将来検討。

## 9. 将来拡張の検討
- 投稿検索・カテゴリー分類、通知 (メール/Slack)、アクセス解析、承認フローなどは別途ニーズに応じて追加検討する。

## 10. 導入ステップの目安
1. **Vercel プロジェクト準備**: Next.js プロジェクトを Vercel にデプロイし、プロジェクト設定で Vercel Postgres と Vercel Blob を有効化する。
2. **環境変数登録**: `ADMIN_USER`, `ADMIN_PASS` のほか、Postgres/Blob 接続情報（自動付与される URL やトークン）を Vercel と `.env.local` に設定する。
3. **依存パッケージの導入**: UI とエディタ（Mantine, Tiptap）やアップロード処理（`@vercel/blob`, `sharp`）など必要なパッケージをインストールする。
4. **DB スキーマ作成**: `posts` と `settings` テーブルをマイグレーションし、初期設定値（`latestCount=10`, `newBadgeThresholdDays=30`, `boardHeaderTitle="新着情報"` など）を投入する。
5. **認証設定**: Middleware を作成し、`/admin/*` と `/api/` 系の保護対象ルートで基本認証を確認できることを検証する。
6. **管理画面実装**: 投稿フォーム、添付アップロード、プレビュー、ピン留め、設定変更 UI を作成し、ドラフト・公開フローを確認する。
7. **公開画面実装**: `/board` ページで最新の公開投稿・設定値を読み込み、Google Sites の iframe に埋め込んで表示崩れがないか確認する。
8. **運用チェックリスト**: バックアップ設定、ファイル容量制限、エラーメッセージの日本語化を確認し、README/AGENTS.md に手順を追記する。

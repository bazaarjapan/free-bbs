# 技術設計書

## アーキテクチャ概要
Next.js 15 App Router 上に管理ダッシュボード (`/admin/*`) と公開ビュー (`/board`) を追加し、Edge Middleware によるベーシック認証で管理ルートと掲示板 API を保護する。投稿・設定データは Vercel Postgres (Drizzle ORM を想定) に保存し、添付ファイルは Vercel Blob Storage にアップロードする。App Router の Route Handlers (Web API 風エンドポイント) を通じてフロントエンドとバックエンドを統合し、`revalidatePath` を利用して公開ページの再生成を制御する。

## 主要コンポーネント
### コンポーネント1：BasicAuthMiddleware
- 責務：`ADMIN_USER` と `ADMIN_PASS` を用いたベーシック認証で `/admin/*` と `/api/(posts|settings|uploads)` をガードする。
- 入力：HTTP リクエスト (ヘッダー `Authorization`)
- 出力：認証成功時は次ハンドラーへ継続、失敗時は 401 応答
- 依存関係：Next.js middleware API、環境変数、Base64 デコードユーティリティ

### コンポーネント2：AdminDashboardApp
- 責務：Mantine UI + Tiptap で構築した投稿フォーム、設定フォーム、一覧管理画面を提供する。
- 入力：`/api/posts` と `/api/settings` のフェッチレスポンス、ユーザー入力イベント、ファイルアップロードリクエスト
- 出力：投稿作成・更新・削除・ピン留め・設定保存などの API 呼び出し
- 依存関係：React 19、Mantine、Tiptap、`@vercel/blob` クライアント、Next.js App Router の Server Actions/Route Handlers

### コンポーネント3：BoardPage
- 責務：公開状態の投稿を SSR/SSG で取得し、Google Sites へ埋め込めるレスポンシブな掲示板を表示する。
- 入力：`getPublishedPosts()` などのサーバ関数から受け取る投稿配列と掲示板設定
- 出力：公開ページの HTML/JS (ピン留め、New バッジ、添付リンク、YouTube サムネイルを描画)
- 依存関係：React、Tailwind CSS、Next.js データフェッチ API (`fetch` / キャッシュタグ / `revalidatePath`)

### コンポーネント4：PostsApiRoutes
- 責務：投稿 CRUD を実装し、Postgres に対する読み書きと Blob Storage の添付メタデータ更新を行う。
- 入力：HTTP リクエスト (POST/PATCH/DELETE/GET)、投稿データ、ファイルメタ情報
- 出力：JSON レスポンス (作成済み投稿、更新結果、エラーメッセージ)
- 依存関係：Drizzle クエリ、Vercel Blob SDK、Zod 等の入力バリデーション、`revalidatePath('/board')`

### コンポーネント5：SettingsApiRoutes
- 責務：掲示板設定 (`latestCount`、`newBadgeThresholdDays`、`boardHeaderTitle`) の読み書きを提供する。
- 入力：HTTP リクエスト (GET/PATCH)、設定フォームからの JSON
- 出力：JSON レスポンス (現在の設定、保存結果)
- 依存関係：Drizzle、Zod バリデーション、`revalidatePath('/board')`

### コンポーネント6：UploadsApiRoute
- 責務：添付ファイルを受け取り、サイズ/MIME を検証し、Blob Storage に保存後に公開 URL とメタデータを返す。
- 入力：`FormData` (ファイル、投稿識別子)、管理画面 UI からのリクエスト
- 出力：JSON レスポンス (保存されたファイル情報、最適化済み画像 URL)
- 依存関係：`@vercel/blob`、Sharp (画像リサイズ)、環境変数 (Blob トークン)

## データモデル
### posts
- id：`uuid`、主キー
- title：`varchar(255)`、投稿タイトル
- slug：`varchar(255)`、ユニーク URL スラッグ
- content_json：`jsonb`、Tiptap ドキュメント
- status：`varchar(20)`、`draft` または `published`
- author：`varchar(255)`、投稿者表示名
- created_at：`timestamptz`、作成日時 (default `now()`)
- updated_at：`timestamptz`、更新日時
- published_at：`timestamptz`、公開日時
- is_pinned：`boolean`、ピン留めフラグ
- attachments_json：`jsonb`、`Attachment[]`
- links_json：`jsonb`、`Link[]`

### Attachment
- url：`text`、Blob の公開 URL
- name：`text`、表示用ファイル名
- type：`text`、MIME タイプ
- size：`integer`、バイト数
- width：`integer | null`、画像幅 (画像のみ)
- height：`integer | null`、画像高さ (画像のみ)
- optimizedUrl：`text | null`、リサイズ済み画像 URL

### Link
- url：`text`、外部関連リンク
- label：`text`、ボタン表示テキスト

### settings
- key：`varchar(64)`、設定キー (`latestCount` 等)
- value：`jsonb`、設定値
- updated_at：`timestamptz`、更新日時

## 処理フロー
1. 管理者が `/admin` にアクセスすると BasicAuthMiddleware が認証を行い、成功時にダッシュボードを返す。
2. 管理ダッシュボードは初回ロードで `/api/posts` と `/api/settings` からデータを取得し、投稿一覧と設定フォームを描画する。
3. 投稿作成時、フォーム入力と添付ファイルをクライアントで分割送信する。ファイルは `/api/uploads` へ送られ、Blob Storage に保存後、最適化画像生成とメタデータが返却される。
4. 投稿保存時、クライアントは Tiptap の JSON、添付メタデータ、関連リンク情報を含むリクエストを `/api/posts`(POST/ PATCH) に送信する。サーバーはバリデーション後、Drizzle を通じて Postgres に保存し、`revalidatePath('/board')` を呼び出す。
5. 公開ビュー `/board` は `fetch` で `getPublishedPosts()` を呼び、ピン留め分を先頭に整形した配列を SSR/SSG で描画する。設定テーブルからヘッダータイトルや件数、New バッジ閾値を読み込み、Tailwind コンポーネントに反映する。
6. 設定更新時、`/api/settings` に PATCH し、保存成功後に `revalidatePath('/board')` を呼び出して即座に新しい表示件数やタイトルを反映させる。

## エラーハンドリング
- 認証失敗：BasicAuthMiddleware は 401 と `WWW-Authenticate: Basic realm="NoticeBoard"` を返し、クライアントに再試行を促す。
- 入力バリデーションエラー：Zod スキーマ検証で失敗した場合は 422 とエラー詳細 (フィールド別メッセージ) を JSON で返す。
- ファイルサイズ超過：`/api/uploads` で 10MB 超過時はアップロードを拒否し、413 エラーとユーザー向けメッセージを返す。
- Blob や Postgres 障害：例外を捕捉し 500 応答を返却。管理 UI ではトーストやアラートで再試行手段を表示する。
- 画像最適化失敗：Sharp 処理でエラーが発生した場合は最適化 URL を `null` にしつつ元ファイル情報を返し、ログを出力する。

## 既存コードとの統合
- 変更が必要なファイル：
  - `app/layout.tsx`：グローバルメタデータ更新や Tailwind ベースのラップ要素 (管理・公開ページの共通スタイル調整)
  - `app/globals.css`：掲示板 UI 用のユーティリティクラスと iframe 埋め込み向けスタイルの追加
  - `next.config.ts`：必要であれば Blob ドメインを Image Allowlist に追加
- 新規作成ファイル：
  - `middleware.ts`：BasicAuthMiddleware の実装
  - `app/admin/layout.tsx` / `app/admin/page.tsx` / `app/admin/(components|hooks)/...`：管理ダッシュボード UI とロジック
  - `app/board/page.tsx`：公開掲示板ビュー
  - `app/api/posts/route.ts`、`app/api/posts/[id]/route.ts`：投稿 CRUD API
  - `app/api/settings/route.ts`：掲示板設定 API
  - `app/api/uploads/route.ts`：添付アップロード API
  - `lib/db/index.ts`、`lib/db/schema.ts`：Drizzle 接続とスキーマ定義
  - `lib/services/posts.ts`、`lib/services/settings.ts`：ドメインロジック (データ取得・整形)
  - `lib/utils/basicAuth.ts`、`lib/utils/youtube.ts` など：共通ユーティリティ

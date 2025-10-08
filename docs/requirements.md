# お知らせ掲示板 要件定義（requirements.md）

## 1. 目的 / 背景

GitHub リポジトリから **Vercel にデプロイするだけで動作**する、シンプルな社内/コミュニティ向け「お知らせ掲示板」を提供する。
掲示板は**閲覧は全員可**、**投稿・編集は管理者のみ**。トップには**最新10件**を強調表示し、**30日以内**に作成（公開）された投稿には **「New!」** バッジを自動付与する。投稿エディタは太字/斜体/見出し/箇条書き/リンク/画像挿入などの**基本機能**を備える。

---

## 2. 用語定義

* **投稿**: お知らせ本文。タイトル、本文、作成日時、公開状態などを持つ。
* **管理者**: ログイン済みで投稿の作成/編集/削除が可能なユーザー。
* **一般ユーザー**: ログイン不要。閲覧のみ可能。
* **最新10件**: `publishedAt` 降順の上位10件。
* **New! バッジ対象**: `publishedAt` が「現在時刻 - 30日」以降の投稿。

---

## 3. スコープ

### Must（必須）

* Next.js（App Router）で実装し、Vercel へ GitHub 連携デプロイで稼働。
* 一般ユーザーは一覧・詳細の閲覧のみ（投稿不可）。
* 管理者のみが**作成/編集/削除**できる管理画面を提供。
* トップに**最新10件**のリストを表示（タイトル、日付、バッジ、簡易抜粋）。
* 30日以内の投稿に**New!** バッジを表示。
* 投稿エディタ：見出し、太字、斜体、下線、箇条書き（番号/ドット）、リンク（URL貼付/編集）、画像アップロード、Undo/Redo、プレーンテキスト貼付。
* 画像アップロードのストレージを提供（Vercel Blob 利用）。
* サーバー側で**HTMLサニタイズ**（XSS対策）。
* 管理画面は**パスワード認証**で保護（共有の管理者パスワード。環境変数管理）。
* 型/入力バリデーション（タイトル/本文/画像の MIME・サイズ等）。

### Should（望ましい）

* 投稿の**下書き**と**公開**の概念（公開のみ一般に表示）。
* 一覧の**ページネーション/アーカイブ**。
* OGP/メタタグ（タイトル・説明・サムネイル）対応。
* アクセシビリティ（キーボード操作、コントラスト、画像の代替テキスト）。
* 404/500 の簡易エラーページ。

### Won’t（今回対象外）

* コメント、いいね、タグ、全文検索（必要になれば将来拡張）。
* 外部SaaSログイン（GitHub OAuth 等）。※今回は**共有パスワード方式**で最小構成。

---

## 4. 想定ユーザー / 権限

| 機能          | 未ログイン | 管理者 |
| ----------- | ----: | --: |
| 投稿一覧/詳細の閲覧  |     ○ |   ○ |
| 最新10件の表示    |     ○ |   ○ |
| 管理画面アクセス    |     × |   ○ |
| 投稿の作成/編集/削除 |     × |   ○ |
| 画像アップロード    |     × |   ○ |

---

## 5. 画面要件（ワイヤーフレーム概要）

### 5.1 トップ / 一覧（`/`）

* **ヘッダー**：サイト名「お知らせ」、管理者ログイン/ログアウトリンク。
* **最新10件セクション（上部）**：タイトル、`YYYY-MM-DD`、`New!`（条件該当時）、抜粋（先頭120字程度）、詳細へのリンク。
* **全件一覧（下部）**：ページネーション（例：20件/ページ）、検索は今回無し。
* **New! バッジ**：バッジには `aria-label="30日以内の新着"` を付与。

### 5.2 詳細（`/posts/[id or slug]`）

* タイトル、公開日、本文（画像/リンク含む）。
* OGP 画像（あれば先頭画像/または既定サムネ）。
* 管理者は同ページから**編集**に遷移できるリンク表示。

### 5.3 管理ログイン（`/admin/login`）

* パスワード入力フォームのみ。
* 成功時はセッションCookieを発行して `/admin` に遷移。

### 5.4 管理ダッシュボード（`/admin`）

* 投稿一覧（公開/下書き、更新日時、編集/削除ボタン）。
* **新規作成**ボタン。

### 5.5 投稿作成/編集（`/admin/posts/new`、`/admin/posts/[id]/edit`）

* **タイトル**（必須、1〜80文字）、**本文エディタ**（必須）、**公開状態**（公開/下書き）、**保存**、**公開**、**プレビュー**。
* **画像アップロード**（ドラッグ&ドロップ/ボタン選択、複数可、上限サイズ/拡張子制限）。
* **リンク挿入**（URL検証、`rel="noopener noreferrer"` 付与）。
* **自動保存**（Should）または保存ボタン押下のみ（Must）。

---

## 6. 機能要件詳細

### 6.1 認証・認可

* 方式：**共有管理者パスワード** + **署名付きセッションCookie**（`httpOnly`、`secure`、`SameSite=Lax|Strict`）。

  * 例：`iron-session` 等を想定（実装ライブラリは変更可）。
* 管理者パスワードは環境変数 `ADMIN_PASSWORD` に保存。
* セッション暗号鍵は `SESSION_PASSWORD`（十分な長さ）で管理。
* CSRF 対策：POST/PUT/DELETE は CSRF トークン検証 or Origin/Referer チェック。

### 6.2 投稿管理

* 新規作成、編集、削除（管理者のみ）。
* 状態：`draft` / `published`。公開のみ一般に表示。
* スラッグ自動生成（`yyyyMMdd-title-like` など）※URL衝突時はサフィックス。
* 抜粋は本文の先頭テキストからHTML除去して自動生成（最大120字）。

### 6.3 一覧/表示

* トップ上部に**最新10件（publishedのみ）**をデフォルト表示。
* **New! バッジ**：`Date.now() - publishedAt < 30 * 24h` を満たす場合に表示（サーバー計算でもクライアント計算でも可。表示の正確性優先の場合はサーバーで計算）。
* アーカイブ：公開投稿のページネーション付き一覧。

### 6.4 エディタ機能

* 基本機能：見出し（H2/H3）、太字、斜体、下線、打消し、コード（インライン）、引用、番号/箇条書き、リンク挿入、画像挿入、Undo/Redo、クリア。
* 画像：**Vercel Blob** にアップロード。

  * 制限：PNG/JPEG/WebP/GIF、**最大5MB/枚**、1投稿あたり**最大10枚**（初期値。環境変数で調整可）。
  * 代替テキスト入力を必須にし、`<img alt="...">` を付与。
* ペースト時のURLは自動リンク化（`target="_blank"`、`rel="noopener noreferrer"`）。
* セキュリティ：サーバーで**サニタイズ（DOMPurify 等）**し、許可タグ/属性のみ保存。

### 6.5 非同期API

* 画像アップロードは**管理者セッション必須**の API 経由で行い、クライアントから直接 Blob 書き込みトークンを取得しない設計でも良い（どちらでも可）。
* 投稿の作成/編集/削除 API は **認可** と **入力バリデーション** を必須にする。

---

## 7. 非機能要件

* **デプロイ**：Vercel（Node.js 20）。GitHub 連携のプッシュで自動デプロイ。
* **可用性/スケール**：サーバレス（Route Handlers）でピークアクセスにも自動スケール。
* **性能**：LCP 2.5s 以内（初期目標）。画像は `<Image>` で最適化。
* **セキュリティ**：XSS/CSRF対策、CSP ヘッダ（`img-src` に Blob CDN 追加）、依存パッケージの定期更新。
* **アクセシビリティ**：WCAG AA 準拠目標。フォームのラベル/エラーメッセージ、フォーカス可視化。
* **ログ/監視**：Vercel のログでエラー監視。必要に応じて Sentry 等は将来検討。
* **バックアップ**：DB スナップショットは提供基盤（Vercel Postgres）に準拠。

---

## 8. 技術スタック / アーキテクチャ

* **フロント**：Next.js（App Router・Server Components）、TypeScript、CSS（任意で Tailwind）。
* **サーバ/API**：Next.js Route Handlers（`runtime: "nodejs"`）。
* **DB**：**Vercel Postgres + Prisma**（永続化）。
* **ストレージ**：**Vercel Blob**（画像）。
* **認証**：`iron-session`（署名付きCookie）。
* **バリデーション**：`zod`（サーバー側中心）。
* **サニタイズ**：`isomorphic-dompurify` など。

> メモ：Prisma は Edge 互換に制約があるため、**API ルートは Node.js ランタイム固定**とする。

---

## 9. データモデル（論理設計）

* `posts`

  * `id` (UUID)
  * `slug` (string, unique)
  * `title` (string, 1–80)
  * `contentHtml` (text) ※サーバーサニタイズ済みHTML
  * `excerpt` (string, 0–160) ※自動生成
  * `status` (`draft` | `published`)
  * `publishedAt` (timestamp, nullable ※draft時)
  * `createdAt` (timestamp)
  * `updatedAt` (timestamp)
* `images`

  * `id` (UUID)
  * `postId` (FK → posts.id, nullable ※未保存ドラフト一時保持の戦略は実装側で調整)
  * `url` (string)
  * `alt` (string, 1–120)
  * `width` (int, optional)
  * `height` (int, optional)
  * `createdAt` (timestamp)

---

## 10. API 仕様（概要）

* `GET /api/posts?limit=&page=`：公開投稿のページネート取得（トップでは `limit=10` で最新10件）。
* `GET /api/posts/[slug]`：公開投稿詳細。
* `POST /api/admin/login`：管理ログイン（パスワード検証→セッションCookie発行）。
* `POST /api/admin/logout`：セッションクリア。
* `POST /api/admin/posts`：新規作成（draft/published）。
* `PUT /api/admin/posts/[id]`：更新。
* `DELETE /api/admin/posts/[id]`：削除。
* `POST /api/admin/images`：画像アップロード（MIME/サイズ検証→Blob 保存→URL返却）。

**バリデーション（例）**

* タイトル：必須、最大80文字。
* 本文：必須（サニタイズ前の原文は保持しない）。
* 画像：`image/png|jpeg|webp|gif`、最大 5MB、横幅/高さはメタから取得（任意）。

---

## 11. バッジ表示ロジック（確定仕様）

* 判定基準：`now - publishedAt < 30 * 24 * 60 * 60 * 1000`
* 表示文言：`New!`（視覚用）、`aria-label="30日以内の新着"`（支援技術用）
* タイムゾーン：判定は UTC 基準で良い。表示はローカルタイム（クライアント）または Asia/Tokyo いずれかで統一。

---

## 12. ルーティング

* `/` … トップ + 最新10件 + アーカイブ一覧
* `/posts/[slug]` … 詳細
* `/admin/login` … 管理ログイン
* `/admin` … ダッシュボード
* `/admin/posts/new` … 新規作成
* `/admin/posts/[id]/edit` … 編集

---

## 13. 環境変数（Vercel）

```env
# 認証
ADMIN_PASSWORD=********            # 管理画面の共有パスワード（必須）
SESSION_PASSWORD=****************  # セッションクッキー暗号鍵（32文字以上推奨）

# DB（Vercel Postgres）
POSTGRES_URL=...
POSTGRES_PRISMA_URL=...
POSTGRES_USER=...
POSTGRES_PASSWORD=...
POSTGRES_HOST=...
POSTGRES_DATABASE=...

# Blob（Vercel Blob）
BLOB_READ_WRITE_TOKEN=...
BLOB_PUBLIC_BASE_URL=...           # 必要に応じて
```

> 初回デプロイ時に Vercel ダッシュボードで設定。Vercel Postgres / Blob は無料枠で開始可能。

---

## 14. セキュリティ要件

* サニタイズ（サーバー）：許可タグの最小化（p, h2, h3, strong, em, u, s, a[href], ul/ol/li, blockquote, img[src|alt|width|height], code など）。
* 画像：MIME 検証、サイズ上限、ウイルススキャンは今回対象外（必要なら外部サービス連携を将来検討）。
* CSRF：管理系APIは CSRF トークン or SameSite Cookie + Origin チェック。
* セッションCookie：`httpOnly`、`secure`（本番のみ）、`SameSite=Lax|Strict`。
* CSP：`default-src 'self'; img-src 'self' data: https://*.vercel-storage.com; frame-ancestors 'none'; upgrade-insecure-requests;`（実装に合わせ調整）。

---

## 15. SEO / メタ

* ページ毎に `<title>` と `<meta name="description">` を設定。
* OGP：`og:title`、`og:description`、`og:image`（投稿先頭画像 or 既定OGP）。
* サイトマップ `/sitemap.xml`（Should）。

---

## 16. アクセプタンス基準（サンプル）

* [ ] 未ログインで `/` にアクセスすると、公開済み投稿のみ表示される。
* [ ] `/` 最上部に**最新10件**が表示される（降順・最大10件）。
* [ ] 30日以内の投稿に **New!** バッジが表示され、31日目以降は表示されない。
* [ ] 未ログインで `/admin` にアクセスすると、ログイン画面にリダイレクトされる。
* [ ] 正しい `ADMIN_PASSWORD` でログインすると、ダッシュボードが表示される。
* [ ] 管理者は新規投稿を作成し、**画像をアップロード**して本文に挿入できる。
* [ ] 公開状態にすると一般ユーザーの一覧/詳細に表示され、下書きは表示されない。
* [ ] 投稿を編集/削除できる（権限必須）。不正なCSRF/無権限は 403。
* [ ] XSS となるスクリプト挿入がサニタイズで無効化される。
* [ ] 画像の MIME/サイズ上限を超えるアップロードは拒否される。

---

## 17. 運用

* デプロイ：`main` ブランチへの push で本番デプロイ（変更可）。
* マイグレーション：Prisma の migrate により自動適用（CI/CD で `prisma migrate deploy`）。
* バックアップ：Vercel Postgres の機能に準拠。重要データはエクスポート運用を別途検討。

---

## 18. 将来拡張（任意）

* GitHub / Google OAuth による個人アカウント認証 + 管理者ホワイトリスト。
* タグ/カテゴリ、検索、RSS 配信、通知（Slack/Email/Webhook）。
* 予約投稿、ピン留め、添付ファイル（PDFなど）対応。
* 多言語化（i18n）。

---

### 付記：実装上の推奨（参考）

* エディタは **Tiptap** または **Quill** を想定（クライアント側 dynamic import、`ssr: false`）。
* 画像はアップロード時に**幅上限**（例：2000px）と**自動圧縮**を検討。
* 一覧のキャッシュは ISR（例：`revalidate: 60`）＋管理操作時に**タグ無効化**や**再検証**で即時反映を考慮。

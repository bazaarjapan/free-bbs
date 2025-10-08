# お知らせ掲示板 要件定義（無料版対応 / requirements.md）

## 1. 目的

GitHub から Vercel（Hobby プラン）へ**連携デプロイするだけで動く**、シンプルなお知らせ掲示板。
**閲覧は全員可**、**投稿は管理者のみ**。ページ上部に**最新10件**を表示し、**30日以内の投稿に「New!」**を自動付与。
**データベースは不要**。投稿本文（サニタイズ済みHTML）とメタデータを **Vercel Blob** に JSON として保存し、画像も Blob に保存する。

> 参考：Vercel Blob は Hobby プランで **月あたり 1GB ストレージ / 10GB 転送 / 1万 Simple Ops / 2000 Advanced Ops が含まれる**（超過時は Hobby では使えなくなり翌30日リセット）([Vercel][1])

---

## 2. 用語

* **投稿**: タイトル、本文（HTML）、公開日時、ステータス（draft/published）等を持つレコード（JSON）。
* **管理者**: 共有パスワードでログインし、投稿の作成/編集/削除ができるユーザー。
* **最新10件**: `publishedAt` 降順の上位10件。
* **New!**: `publishedAt` が現在から30日以内の投稿に表示。

---

## 3. スコープ

### Must（必須）

* Next.js（App Router, TypeScript）で実装。GitHub→Vercel 連携のみで稼働。
* 一般ユーザー：一覧/詳細の閲覧のみ。
  管理者：作成/編集/削除。
* トップ上部に**最新10件**。各項目はタイトル、日付、抜粋、（該当時）**New!** バッジ。
* **エディタ**（Tiptap/Quill 等）：見出し、太字、斜体、下線、箇条書き、リンク挿入、画像アップロード、Undo/Redo。
* **保存先は Vercel Blob のみ**：

  * 投稿本文＋メタ：`application/json` で保存。
  * 画像：PNG/JPEG/WebP/GIF を保存。
* **サーバー側サニタイズ**（XSS 対策）後の HTML を保存。
* 管理画面は**共有パスワード**＋**セッションCookie**で保護（`iron-session` 等）。
* 画像と JSON の**MIME/サイズ検証**、入力バリデーション（`zod`）。

### Should（望ましい）

* 下書き/公開の概念、公開のみ表示。
* 一覧ページネーション（例：20件/ページ）。
* OGP/メタタグ、アクセシビリティ、404/500 ページ。
* SSR/ISR でキャッシュ最適化（無料枠のオペレーション節約）。

### Won’t（今回対象外）

* コメント、いいね、外部認証（GitHub OAuth等）、全文検索。

---

## 4. 画面

* **トップ `/`**：ヘッダー、管理ログインリンク、**最新10件**（上部）、続いてアーカイブ一覧（ページネーション）。
  New! バッジは `aria-label="30日以内の新着"` を付与。
* **詳細 `/posts/[slug]`**：タイトル、日付、本文（画像/リンク含む）。管理者には編集導線。
* **管理ログイン `/admin/login`**：パスワードフォーム。
* **管理ダッシュボード `/admin`**：投稿リスト（公開/下書き、更新日時、編集/削除）。
* **作成/編集 `/admin/posts/new|[id]/edit`**：タイトル、エディタ、公開状態、画像アップロード、プレビュー。

---

## 5. 構成 / ストレージ設計（DB 不要）

### 5.1 物理配置（Blob のパス構造）

* `blobs/posts/{id}.json` … 投稿本体（サニタイズ済みHTML＋メタ）
* `blobs/posts/index.json` … **インデックス**（一覧/最新10件を高速表示）
* `blobs/images/{postId}/{random}.ext` … 画像

> Hobby プランの含有量（1GB ストレージ / 10GB 転送 / Ops 上限）を考慮し、一覧は `index.json` のみを読む。**`list()` の乱用を避ける**ことで Advanced Ops を節約する。([Vercel][1])

### 5.2 `index.json` のフォーマット（例）

```json
{
  "version": 3,
  "updatedAt": "2025-01-01T12:34:56.000Z",
  "items": [
    {
      "id": "uuid",
      "slug": "20250101-hatsuuri",
      "title": "初売りのお知らせ",
      "excerpt": "本文先頭から120字…",
      "status": "published",
      "publishedAt": "2025-01-01T00:00:00.000Z",
      "updatedAt": "2025-01-01T12:00:00.000Z"
    }
  ]
}
```

### 5.3 更新戦略

* 投稿作成/編集/削除時にサーバーで

  1. 対象 `posts/{id}.json` を書き込み →
  2. `index.json` を読み込み→該当要素を追加/更新/除去→**丸ごと書き戻し**。
* **楽観ロック**：`index.json.version` をインクリメント。保存時に差異があれば再読み込み・再適用してリトライ（自前のバージョン比較で衝突吸収）。
* 一般閲覧は **`index.json` のみ**を読んで描画（詳細は個別 JSON を取得）。

---

## 6. 認証/セキュリティ

* **共有管理者パスワード**：`ADMIN_PASSWORD`（環境変数）。
* **セッション**：`iron-session` で署名付き Cookie（`httpOnly`、`secure`、`SameSite=Lax|Strict`）。
* **CSRF 対策**：管理系 POST/PUT/DELETE で CSRF トークン or Origin/Referer チェック。
* **サニタイズ**：`isomorphic-dompurify` などで許可タグ最小化（`p,h2,h3,strong,em,u,s,a[href],ul,ol,li,blockquote,img[src|alt|width|height],code` 等）。
* **CSP**：`default-src 'self'; img-src 'self' data: https://*.vercel-storage.com; frame-ancestors 'none'; upgrade-insecure-requests;`（必要に応じ調整）。

---

## 7. エディタ

* ライブラリ：**Tiptap**（StarterKit＋Link＋Image）または **Quill**。
* 画像アップロード：**Vercel Blob** の **Client Uploads**（大きなファイルへ推奨）または **Server Uploads** を採用。Client Upload は**トークンをサーバーで発行してから直接 Blob へ送る**仕組み。([Vercel][2])
* 画像バリデーション：MIME（png/jpeg/webp/gif）、**最大 5MB/枚**、Alt 必須。
* URL 挿入時は `target="_blank" rel="noopener noreferrer"`。

---

## 8. API（Route Handlers）

* `GET /api/posts?limit=&page=` … `index.json` から公開投稿をページネート返却（トップは `limit=10`）。
* `GET /api/posts/[slug]` … `posts/{id}.json` 読み込み。
* `POST /api/admin/login` / `POST /api/admin/logout` … 認証。
* `POST /api/admin/posts` … 新規作成（`posts/{id}.json` 作成 → `index.json` 反映）。
* `PUT /api/admin/posts/[id]` … 更新（同上）。
* `DELETE /api/admin/posts/[id]` … 削除（`status=deleted` → `index.json` 除外 → 実ファイル削除は `del()`）。
* `POST /api/admin/images` … 画像アップロード（Client Upload のトークン発行 or Server Upload 転送）。

> Blob の課金/上限は **Simple Ops（URL 直アクセス/HEAD）** と **Advanced Ops（put/copy/list 等）** でカウントされる。Hobby 範囲：**Simple 1万/月、Advanced 2000/月、データ転送 10GB/月、ストレージ 1GB/月**。([Vercel][1])

---

## 9. バッジ表示仕様（New!）

* 判定：`Date.now() - publishedAt < 30 * 24 * 60 * 60 * 1000`（サーバーで判定、UI に boolean を渡す）。
* ラベル：表示テキスト `New!`、`aria-label="30日以内の新着"`。

---

## 10. パフォーマンス/キャッシュ戦略（無料枠最適化）

* 一覧/詳細は **ISR**（例：`revalidate: 60`）で HTML を再生成し、Blob への Advanced/Simple Ops を削減。
* 画像は `<Image>` 最適化。
* `index.json` は Cloud キャッシュ＋短い再検証。
* 高頻度更新でなければ **Ops と転送量は Hobby 枠内**に収まる想定（運用で観測）。

---

## 11. データモデル（論理）

* **`posts/{id}.json`（1 レコード = 1 ファイル）**

  * `id`: UUID
  * `slug`: 一意
  * `title`: 1–80 文字
  * `contentHtml`: サニタイズ済み HTML
  * `excerpt`: 0–160 文字（サーバー生成）
  * `status`: `draft` | `published`
  * `publishedAt`: ISO8601（draft は null）
  * `createdAt` / `updatedAt`: ISO8601
  * `images`: [{ `url`, `alt`, `width`, `height` }]
* **`index.json`**（§5.2 参照）

---

## 12. 環境変数（Vercel で設定）

```env
# 認証
ADMIN_PASSWORD=********
SESSION_PASSWORD=****************  # 32文字以上

# Vercel Blob
BLOB_READ_WRITE_TOKEN=************  # 読み書きトークン（必須）
```

* Blob は **全プランで利用可能**。Hobby は前述の上限内で無料。([Vercel][1])

---

## 13. セキュリティ要件

* サニタイズ徹底、画像 MIME/サイズ検証、アップロードは**管理者セッション必須**。
* CSRF／Origin チェック、Cookie 設定（本番は `secure` 有効）。
* CSP 導入、依存パッケージ定期更新。

---

## 14. アクセプタンス基準（抜粋）

* [ ] 未ログインで `/` に公開済みのみ表示。
* [ ] `/` 上部に**最新10件**（降順）。
* [ ] 30日以内の投稿に **New!** バッジ。
* [ ] 未ログインで `/admin` はログインへリダイレクト。
* [ ] 正しいパスワードでログイン→ダッシュボード表示。
* [ ] 管理者は新規投稿を**作成**し、**画像アップロード**して本文に挿入できる。
* [ ] 公開→一般一覧/詳細に表示、下書きは非表示。
* [ ] 編集/削除が可能。
* [ ] スクリプト混入はサニタイズで無効化。
* [ ] 画像サイズ上限・MIME 違反は拒否。
* [ ] 連続投稿でも `index.json` の version 競合を解消して一貫性を保てる。

---

## 15. デプロイ手順（Hobby 限定）

1. GitHub にリポジトリを用意し、Vercel で Import。
2. プロジェクト設定 → **Environment Variables** に §12 の項目を追加。
3. Vercel ダッシュボードで **Blob ストア**を作成（プロジェクトに紐づけ）。
4. `main` に push → 自動デプロイ。
5. 初回ログインは `/admin/login`。`ADMIN_PASSWORD` を入力。

> 注：Hobby は上限到達時、当該機能は**30日リセットまで利用不可**。Blob の Hobby 含有量・動作は公式ドキュメント参照。([Vercel][1])

---

## 16. 将来拡張（無料〜低コスト）

* 投稿が増えて Blob の JSON 運用が苦しくなったら、**Neon（Postgres）** の**無料プラン**を Vercel 連携で導入して通常の RDB に移行可（Vercel Postgres は 2024–25 に Neon 連携へ移行）。([Neon][3])
* あるいは **Upstash Redis**（無料枠あり）でメタデータの索引を保持するハイブリッド構成も可。([Upstash: Serverless Data Platform][4])

---

## 17. 参考（公式ドキュメント）

* **Vercel Blob: 料金と上限（Hobby 含有量の数値）** ([Vercel][1])
* **Vercel Blob: Client Uploads / Server Uploads** ([Vercel][2])
* **Vercel × Neon（Vercel Postgres からの移行）** ([Neon][3])
* **Neon（Vercel Marketplace の Postgres、Free プランあり）** ([Vercel][5])

---

### メモ（運用のコツ）

* **`index.json` 制御**が運用の肝：一覧・最新10件はここから描画。
* 投稿数が増えたら `index.json` を**「最新N件」＋「アーカイブ用の月次インデックス」**などに分割して Advanced Ops を節約。
* ISR の再検証時間は**短すぎると Blob Ops が増える**ため、運用トラフィックに合わせて（例：60–300 秒）調整。

---

以上。これで **Vercel の無料枠だけ**で、要件（管理者のみ投稿・最新10件・New! バッジ・画像/リンク対応エディタ）を満たす掲示板を構築できます。必要があれば、この要件に合致した**ひな形（Next.js + Blob 構成）**の初期コードもお渡しします。

[1]: https://vercel.com/docs/vercel-blob/usage-and-pricing "Vercel Blob Pricing"
[2]: https://vercel.com/docs/vercel-blob/client-upload?utm_source=chatgpt.com "Client Uploads with Vercel Blob"
[3]: https://neon.com/docs/guides/vercel-postgres-transition-guide?utm_source=chatgpt.com "Vercel Postgres Transition Guide - Neon Docs"
[4]: https://upstash.com/pricing/redis?utm_source=chatgpt.com "Pricing"
[5]: https://vercel.com/marketplace/neon?utm_source=chatgpt.com "Neon for Vercel"

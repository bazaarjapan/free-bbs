# Highway Summary

## 実装サマリ
- Vercel Blob 永続化のために `lib/storage/blob-adapter.ts` を追加し、`posts/index.json` と `posts/{id}.json` を read/write する抽象化を実装。ローカル開発時は `.data/blob-store` を自動生成し `/blob/*` ルートから配信。
- 投稿ドメイン (`lib/posts/domain.ts`) を整理し、最新10件の抽出・New! 判定・インデックス更新ロジックをサーバー/テスト双方から利用可能にした。
- サニタイズ・バリデーション (`lib/posts/sanitize.ts`, `lib/posts/validation.ts`, `lib/posts/service.ts`, `lib/posts/repository.ts`) を整備し、`zod` で入力検証、`sanitize-html` で XSS 対策を実施。
- 管理 API (`app/api/admin/*`) を追加：ログイン/ログアウト、投稿 CRUD、画像アップロード（5MB・MIME検証・Blob public 保存）の各エンドポイントを提供。
- フロント実装を刷新し、トップページ・詳細ページで Blob インデックスから最新10件とアーカイブを描画。投稿本文はサニタイズ済み HTML を表示。
- 管理画面を構築。ログインフォーム、ダッシュボード一覧、投稿作成/編集フォーム（Tiptap エディタ + 画像アップロード UI）を実装し、`iron-session` セッションによる認証制御を追加。

## 追加メモ
- 共有パスワードは `ADMIN_PASSWORD`、セッション鍵は `SESSION_PASSWORD`（32文字以上）を Vercel と `.env.local` に設定してください。
- Blob 公開 URL は Vercel では `put(..., { access: "public" })` 結果、ローカルでは `/blob/...` にフェールバックします。
- `selectLatestTen` は公開済み投稿のみ対象。アーカイブはインデックス内の残り公開投稿を表示しています。

## テスト
- `npm run test`
- `npm run lint`

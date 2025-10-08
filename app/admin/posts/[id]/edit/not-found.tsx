import Link from "next/link";

export default function AdminPostNotFound() {
  return (
    <div className="rounded border border-neutral-200 bg-white p-6 text-center">
      <h1 className="text-lg font-semibold text-neutral-900">
        投稿が見つかりません
      </h1>
      <p className="mt-2 text-sm text-neutral-600">
        URL が正しいか確認してください。既に削除された可能性があります。
      </p>
      <Link
        href="/admin"
        className="mt-4 inline-block rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
      >
        ダッシュボードへ戻る
      </Link>
    </div>
  );
}

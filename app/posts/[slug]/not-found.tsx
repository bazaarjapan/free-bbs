import Link from "next/link";

export default function PostNotFound() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 rounded border border-neutral-200 bg-white p-6 text-center">
      <h1 className="text-xl font-semibold text-neutral-900">
        お知らせが見つかりませんでした
      </h1>
      <p className="text-sm text-neutral-600">
        URL が正しいか確認し、トップページから再度アクセスしてください。
      </p>
      <Link
        href="/"
        className="inline-block rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
      >
        トップへ戻る
      </Link>
    </div>
  );
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { loadIndex } from "@/lib/posts/service";
import { DeletePostButton } from "./_components/DeletePostButton";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

const formatDateTime = (iso: string | null) => {
  if (!iso) return "未公開";
  const date = new Date(iso);
  return `${date.toLocaleDateString("ja-JP")} ${date
    .toLocaleTimeString("ja-JP", {
      hour: "2-digit",
      minute: "2-digit",
    })
    .replace(/\s/g, "")}`;
};

export default async function AdminDashboard() {
  const session = await getSession();
  if (!session.isAdmin) {
    redirect("/admin/login");
  }

  const index = await loadIndex();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">
            管理ダッシュボード
          </h1>
          <p className="text-sm text-neutral-600">
            投稿の作成・編集・削除、公開状態の切り替えが行えます。
          </p>
        </div>
        <Link
          href="/admin/posts/new"
          className="inline-flex items-center justify-center rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          新規投稿
        </Link>
      </div>

      <div className="overflow-x-auto rounded border border-neutral-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
          <thead className="bg-neutral-50">
            <tr>
              <th className="px-4 py-3 font-semibold text-neutral-700">タイトル</th>
              <th className="px-4 py-3 font-semibold text-neutral-700">状態</th>
              <th className="px-4 py-3 font-semibold text-neutral-700">
                公開日時
              </th>
              <th className="px-4 py-3 font-semibold text-neutral-700">
                更新日時
              </th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {index.items.map((post) => (
              <tr key={post.id} className="hover:bg-neutral-50">
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/posts/${post.id}/edit`}
                    className="font-medium text-neutral-900 hover:underline"
                  >
                    {post.title}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  {post.status === "published" ? (
                    <span className="rounded bg-green-100 px-2 py-0.5 text-green-700">
                      公開
                    </span>
                  ) : (
                    <span className="rounded bg-neutral-200 px-2 py-0.5 text-neutral-700">
                      下書き
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-neutral-600">
                  {formatDateTime(post.publishedAt)}
                </td>
                <td className="px-4 py-3 text-xs text-neutral-600">
                  {formatDateTime(post.updatedAt)}
                </td>
                <td className="px-4 py-3 text-right text-xs text-neutral-600">
                  <div className="flex items-center justify-end gap-3">
                    <Link
                      href={`/admin/posts/${post.id}/edit`}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      編集
                    </Link>
                    <DeletePostButton postId={post.id} />
                  </div>
                </td>
              </tr>
            ))}
            {index.items.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-6 text-center text-sm text-neutral-600"
                >
                  まだ投稿はありません。新規投稿を作成してください。
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import Link from "next/link";
import { loadIndex } from "@/lib/posts/service";
import { isPostNew, selectLatestTen } from "@/lib/posts/domain";

const formatDate = (iso: string | null) => {
  if (!iso) return "未公開";
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
};

export const revalidate = 60;

export default async function Home() {
  const index = await loadIndex();
  const latest = selectLatestTen(index.items);
  const latestIds = new Set(latest.map((item) => item.id));
  const archive = index.items.filter(
    (item) =>
      item.status === "published" &&
      item.publishedAt &&
      !latestIds.has(item.id),
  );

  return (
    <div className="space-y-12">
      <section className="space-y-4">
        <h1 className="text-2xl font-semibold text-neutral-900">最新のお知らせ</h1>
        {latest.length === 0 ? (
          <p className="text-sm text-neutral-600">
            まだ公開されたお知らせはありません。
          </p>
        ) : (
          <div className="grid gap-4">
            {latest.map((post) => (
              <article
                key={post.id}
                className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm transition hover:border-blue-200 hover:shadow-md"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                  <time dateTime={post.publishedAt ?? undefined}>
                    {formatDate(post.publishedAt)}
                  </time>
                  {isPostNew(post) && (
                    <span className="rounded bg-blue-100 px-2 py-0.5 text-blue-700">
                      New!
                    </span>
                  )}
                </div>
                <h2 className="mt-2 text-lg font-semibold text-neutral-900">
                  <Link href={`/posts/${post.slug}`} className="hover:underline">
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm text-neutral-600">{post.excerpt}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-neutral-900">
            アーカイブ
          </h2>
          <span className="text-xs text-neutral-500">
            全 {archive.length + latest.length} 件
          </span>
        </div>
        {archive.length === 0 ? (
          <p className="text-sm text-neutral-600">
            過去のお知らせはまだありません。
          </p>
        ) : (
          <ul className="divide-y divide-neutral-200 rounded border border-neutral-200 bg-white">
            {archive.map((post) => (
              <li key={post.id} className="px-4 py-3">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <Link
                    href={`/posts/${post.slug}`}
                    className="font-medium text-neutral-900 hover:underline"
                  >
                    {post.title}
                  </Link>
                  <time
                    className="text-xs text-neutral-500"
                    dateTime={post.publishedAt ?? undefined}
                  >
                    {formatDate(post.publishedAt)}
                  </time>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

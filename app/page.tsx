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
  const publishedCount = index.items.filter(
    (item) => item.status === "published" && Boolean(item.publishedAt),
  ).length;

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-neutral-900">
              お知らせフィード
            </h1>
            <p className="text-xs text-neutral-500">
              最新 {latest.length} 件をまとめたトップページです。
            </p>
          </div>
          <span className="text-xs text-neutral-500">
            公開中 {publishedCount} 件
          </span>
        </div>
        {latest.length === 0 ? (
          <div className="rounded border border-dashed border-neutral-200 bg-neutral-50 px-3 py-6 text-center text-sm text-neutral-600">
            まだ公開されたお知らせはありません。
          </div>
        ) : (
          <ol className="space-y-3">
            {latest.map((post) => (
              <li
                key={post.id}
                className="rounded-lg border border-neutral-200 bg-white px-3 py-3 shadow-sm transition hover:border-blue-200"
              >
                <Link
                  href={`/posts/${post.slug}`}
                  className="group block space-y-2"
                >
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                    <h2 className="text-sm font-semibold text-neutral-900 transition group-hover:text-blue-600">
                      {post.title}
                    </h2>
                    <div className="flex items-center gap-2 text-[11px] text-neutral-500">
                      <time dateTime={post.publishedAt ?? undefined}>
                        {formatDate(post.publishedAt)}
                      </time>
                      {isPostNew(post) && (
                        <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-blue-700">
                          new
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-neutral-600">
                    {post.excerpt}
                  </p>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section>
        <details className="rounded-lg border border-neutral-200 bg-white shadow-sm transition open:shadow-md">
          <summary className="flex cursor-pointer items-center justify-between gap-3 px-3 py-2 text-sm font-semibold text-neutral-800">
            過去のお知らせ
            <span className="text-xs font-normal text-neutral-500">
              10件以降 {archive.length} 件
            </span>
          </summary>
          <div className="border-t border-neutral-100">
            {archive.length === 0 ? (
              <p className="px-3 py-4 text-xs text-neutral-600">
                10件目以降のお知らせはまだありません。
              </p>
            ) : (
              <ul className="divide-y divide-neutral-100">
                {archive.map((post) => (
                  <li key={post.id} className="px-3 py-2">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <Link
                        href={`/posts/${post.slug}`}
                        className="text-sm font-medium text-neutral-900 transition hover:text-blue-600"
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
          </div>
        </details>
      </section>
    </div>
  );
}

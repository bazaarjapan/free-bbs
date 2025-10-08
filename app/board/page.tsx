import { getBoardContent } from "@/lib/usecases/posts";
import { filterNewBadge } from "@/lib/services/posts";
import { buildYoutubeThumbnailUrl, extractYoutubeId } from "@/lib/utils/youtube";

const formatDate = (iso?: string) => {
  if (!iso) return "未公開";
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
};

export default async function BoardPage() {
  const { posts, settings } = await getBoardContent();

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6">
        <header className="space-y-2 text-center sm:text-left">
          <p className="text-sm text-slate-500">
            {formatDate(
              posts[0]?.publishedAt ?? posts[0]?.updatedAt ?? posts[0]?.createdAt,
            )}
          </p>
          <h1 className="text-2xl font-semibold text-slate-900">
            {settings.boardHeaderTitle}
          </h1>
        </header>

        <section className="space-y-6">
          {posts.length === 0 && (
            <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
              公開中のお知らせはまだありません。
            </p>
          )}
          {posts.map((post) => {
            const youtubeId = extractYoutubeId(post.youtubeUrl);
            const youtubeThumbnail = buildYoutubeThumbnailUrl(youtubeId);
            const showNewBadge = filterNewBadge(post, settings);

            return (
              <article
                key={post.id}
                className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-xl font-semibold text-slate-900">
                    {post.title}
                  </h2>
                  {post.isPinned && (
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                      PIN
                    </span>
                  )}
                  {showNewBadge && (
                    <span className="flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                      <span aria-hidden="true">●</span>
                      <span>New!</span>
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-slate-600">
                  公開日: {formatDate(post.publishedAt ?? post.updatedAt)}
                </p>

                <div className="mt-4 space-y-4 text-sm leading-6 text-slate-800 [&_h2]:text-lg [&_h3]:text-base [&_p]:m-0 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5">
                  <div dangerouslySetInnerHTML={{ __html: post.contentHtml ?? "" }} />
                </div>

                {post.attachments.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-sm font-semibold text-slate-700">添付ファイル</h3>
                    <ul className="mt-2 space-y-2">
                      {post.attachments.map((attachment) => (
                        <li key={attachment.url}>
                          <a
                            href={attachment.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-sm text-sky-600 hover:underline"
                          >
                            <span aria-hidden>📎</span>
                            <span>{attachment.name}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {post.links.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {post.links.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        className="rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-medium text-sky-700 hover:bg-sky-100"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                )}

                {youtubeThumbnail && (
                  <div className="mt-4">
                    <a
                      href={`https://www.youtube.com/watch?v=${youtubeId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block overflow-hidden rounded-lg border border-slate-200"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={youtubeThumbnail}
                        alt="YouTube プレビュー"
                        className="w-full transition group-hover:scale-[1.01]"
                      />
                    </a>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
}

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { loadPostBySlug } from "@/lib/posts/service";
import { isPostNew } from "@/lib/posts/domain";

type PageProps = {
  params: {
    slug: string;
  };
};

const formatDate = (iso: string | null) => {
  if (!iso) return "未公開";
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
};

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export const generateMetadata = async ({
  params,
}: PageProps): Promise<Metadata> => {
  const post = await loadPostBySlug(params.slug);
  if (!post || post.status !== "published") {
    return {
      title: "お知らせが見つかりません",
    };
  }

  return {
    title: `${post.title} | お知らせフィード`,
    description: post.excerpt,
  };
};

const safeHtml = (html: string) => ({ __html: html });

export default async function PostPage({ params }: PageProps) {
  const post = await loadPostBySlug(params.slug);

  if (!post || post.status !== "published") {
    notFound();
  }

  return (
    <article className="mx-auto max-w-3xl space-y-5 rounded-lg border border-neutral-200 bg-white px-4 py-5 shadow-sm">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
          <time dateTime={post.publishedAt ?? undefined}>
            {formatDate(post.publishedAt)}
          </time>
          {isPostNew(post) && (
            <span className="rounded bg-red-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-red-700">
              new
            </span>
          )}
        </div>
        <h1 className="text-xl font-semibold text-neutral-900">{post.title}</h1>
      </header>
      <section
        className="post-body space-y-4 text-neutral-800"
        dangerouslySetInnerHTML={safeHtml(post.contentHtml)}
      />
    </article>
  );
}

import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { loadPostById } from "@/lib/posts/service";
import { PostForm } from "@/app/admin/_components/PostForm";

type PageProps = {
  params: {
    id: string;
  };
};

export default async function EditPostPage({ params }: PageProps) {
  const session = await getSession();
  if (!session.isAdmin) {
    redirect("/admin/login");
  }

  const post = await loadPostById(params.id);
  if (!post) {
    notFound();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-neutral-900">投稿の編集</h1>
      <PostForm mode="edit" post={post} />
    </div>
  );
}

import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { PostForm } from "@/app/admin/_components/PostForm";

export default async function NewPostPage() {
  const session = await getSession();
  if (!session.isAdmin) {
    redirect("/admin/login");
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-neutral-900">新規投稿</h1>
      <PostForm mode="create" />
    </div>
  );
}

import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { LoginForm } from "./_components/LoginForm";

export default async function AdminLoginPage() {
  const session = await getSession();
  if (session.isAdmin) {
    redirect("/admin");
  }

  return (
    <div className="mx-auto max-w-md rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-semibold text-neutral-900">管理者ログイン</h1>
      <p className="mt-2 text-sm text-neutral-600">
        管理者パスワードを入力して管理画面にアクセスしてください。
      </p>
      <div className="mt-6">
        <LoginForm />
      </div>
    </div>
  );
}

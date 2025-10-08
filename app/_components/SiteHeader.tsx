import Link from "next/link";
import { getSession } from "@/lib/session";
import { LogoutButton } from "./logout-button";

export const SiteHeader = async () => {
  const session = await getSession();
  const isAdmin = Boolean(session.isAdmin);

  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-semibold text-neutral-900">
          お知らせ掲示板
        </Link>
        <nav className="flex items-center gap-4 text-sm text-neutral-700">
          <Link href="/" className="hover:text-neutral-900">
            最新投稿
          </Link>
          {isAdmin ? (
            <>
              <Link href="/admin" className="hover:text-neutral-900">
                ダッシュボード
              </Link>
              <LogoutButton />
            </>
          ) : (
            <Link href="/admin/login" className="hover:text-neutral-900">
              管理者ログイン
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};

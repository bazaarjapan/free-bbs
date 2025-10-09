import Link from "next/link";
import { getSession } from "@/lib/session";
import { LogoutButton } from "./logout-button";

export const SiteHeader = async () => {
  const session = await getSession();
  const isAdmin = Boolean(session.isAdmin);

  return (
    <header className="border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-3 py-2">
        <Link
          href="/"
          className="rounded px-2 py-1 text-xs font-semibold text-neutral-800 hover:bg-neutral-100"
        >
          お知らせフィード
        </Link>
        {isAdmin ? (
          <nav className="flex items-center gap-3 text-xs text-neutral-700">
            <Link href="/admin" className="rounded px-2 py-1 hover:bg-neutral-100">
              ダッシュボード
            </Link>
            <LogoutButton />
          </nav>
        ) : (
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1 rounded border border-neutral-200 px-2 py-1 text-xs text-neutral-600 transition hover:border-neutral-300 hover:text-neutral-900"
          >
            管理者ログイン
          </Link>
        )}
      </div>
    </header>
  );
};

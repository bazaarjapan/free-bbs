'use client';

import { useTransition } from "react";
import { useRouter } from "next/navigation";

export const LogoutButton = () => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const handleClick = () => {
    startTransition(async () => {
      await fetch("/api/admin/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className="rounded border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "ログアウト中…" : "ログアウト"}
    </button>
  );
};

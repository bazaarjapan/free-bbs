'use client';

import { useTransition } from "react";
import { useRouter } from "next/navigation";

type DeletePostButtonProps = {
  postId: string;
};

export const DeletePostButton = ({ postId }: DeletePostButtonProps) => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const handleDelete = () => {
    if (!window.confirm("このお知らせを削除しますか？")) {
      return;
    }

    startTransition(async () => {
      const response = await fetch(`/api/admin/posts/${postId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        alert("削除に失敗しました。");
        return;
      }
      router.refresh();
    });
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={pending}
      className="text-sm text-red-600 hover:underline disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "削除中…" : "削除"}
    </button>
  );
};

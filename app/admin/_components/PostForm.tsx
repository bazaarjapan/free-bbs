'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { PostRecord } from "@/lib/posts/domain";
import { PostEditor } from "./PostEditor";

type Mode = "create" | "edit";

type PostFormProps = {
  mode: Mode;
  post?: PostRecord;
};

type ImageRecord = {
  url: string;
  blobPath?: string;
  alt?: string;
};

export const PostForm = ({ mode, post }: PostFormProps) => {
  const router = useRouter();
  const [title, setTitle] = useState(post?.title ?? "");
  const [status, setStatus] = useState<PostRecord["status"]>(
    post?.status ?? "draft",
  );
  const [contentHtml, setContentHtml] = useState(post?.contentHtml ?? "<p></p>");
  const [images, setImages] = useState<ImageRecord[]>(post?.images ?? []);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const payload = {
      title: title.trim(),
      status,
      contentHtml,
      images,
    };

    const endpoint =
      mode === "create"
        ? "/api/admin/posts"
        : `/api/admin/posts/${post?.id ?? ""}`;
    const method = mode === "create" ? "POST" : "PUT";

    const response = await fetch(endpoint, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      const message =
        data.error === "VALIDATION_ERROR" && Array.isArray(data.issues)
          ? data.issues
              .map((issue: { message?: string }) => issue.message)
              .filter(Boolean)
              .join("\n") || "入力内容を確認してください。"
          : data.error ?? "保存に失敗しました。";
      setError(message);
      setLoading(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  };

  const handleImageUpload = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    if (post?.id) {
      formData.append("postId", post.id);
    }

    const response = await fetch("/api/admin/images", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("画像アップロードに失敗しました。");
    }

    const data = await response.json();
    const record: ImageRecord = {
      url:
        typeof data.url === "string" && data.url.startsWith("/")
          ? `${window.location.origin}${data.url}`
          : data.url,
      blobPath: data.blobPath,
      alt: file.name,
    };
    setImages((current) => [...current, record]);
    return { url: data.url, blobPath: data.blobPath };
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div>
        <label className="mb-2 block text-sm font-semibold text-neutral-700">
          タイトル
        </label>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="w-full rounded border border-neutral-300 px-3 py-2 text-base shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          required
          maxLength={80}
        />
        <p className="mt-1 text-xs text-neutral-500">1〜80文字</p>
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-neutral-700">
          公開状態
        </label>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="status"
              value="draft"
              checked={status === "draft"}
              onChange={() => setStatus("draft")}
            />
            下書き
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="status"
              value="published"
              checked={status === "published"}
              onChange={() => setStatus("published")}
            />
            公開
          </label>
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-neutral-700">
          本文
        </label>
        <PostEditor
          initialContent={contentHtml}
          onChange={setContentHtml}
          onUploadImage={handleImageUpload}
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "保存中..." : "保存"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="text-sm text-neutral-600 underline"
        >
          キャンセル
        </button>
      </div>
    </form>
  );
};

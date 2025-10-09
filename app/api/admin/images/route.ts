import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { requireAdminSession } from "@/lib/session";
import { writeBinaryBlob } from "@/lib/storage/blob-adapter";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_MIME = new Map([
  ["image/png", "png"],
  ["image/jpeg", "jpg"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

export async function POST(request: Request) {
  await requireAdminSession();
  const formData = await request.formData();

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "FILE_REQUIRED" }, { status: 400 });
  }

  if (!ALLOWED_MIME.has(file.type)) {
    return NextResponse.json({ error: "UNSUPPORTED_TYPE" }, { status: 415 });
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return NextResponse.json({ error: "FILE_TOO_LARGE" }, { status: 413 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const postId = formData.get("postId")?.toString() ?? "draft";
  const extension = ALLOWED_MIME.get(file.type) ?? "bin";
  const blobPath = `images/${postId}/${randomUUID()}.${extension}`;

  const { url } = await writeBinaryBlob(
    blobPath,
    buffer,
    file.type,
    "public",
  );

  return NextResponse.json({
    url,
    blobPath,
    size: file.size,
  });
}

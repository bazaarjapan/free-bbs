import { put } from "@vercel/blob";
import sharp from "sharp";

import {
  UploadError,
  buildBlobKey,
  validateUploadFile,
} from "@/lib/usecases/uploads";
import { handleApiError, ok } from "@/lib/utils/api";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      throw new UploadError("ファイルが見つかりません", 400, "missing_file");
    }

    validateUploadFile(file);

    const key = buildBlobKey(file.name);
    const buffer = Buffer.from(await file.arrayBuffer());

    const uploaded = await put(key, buffer, {
      access: "public",
      contentType: file.type,
    });

    let width: number | null = null;
    let height: number | null = null;
    let optimizedUrl: string | null = null;

    if (file.type.startsWith("image/")) {
      const image = sharp(buffer);
      const metadata = await image.metadata();
      width = metadata.width ?? null;
      height = metadata.height ?? null;

      const resizedBuffer = await image
        .clone()
        .resize({
          width: 1280,
          withoutEnlargement: true,
          fit: "inside",
        })
        .toBuffer();

      if (resizedBuffer.byteLength > 0) {
        const optimized = await put(`${key}-optimized`, resizedBuffer, {
          access: "public",
          contentType: file.type,
        });
        optimizedUrl = optimized.url;
      }
    }

    return ok({
      file: {
        url: uploaded.url,
        name: file.name,
        type: file.type,
        size: file.size,
        width,
        height,
        optimizedUrl,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

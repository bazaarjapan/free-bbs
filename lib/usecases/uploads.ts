export const MAX_UPLOAD_SIZE = 10 * 1024 * 1024;

export const ALLOWED_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
]);

export class UploadError extends Error {
  constructor(
    message: string,
    public readonly status: number = 400,
    public readonly code: string = "upload_error",
  ) {
    super(message);
    this.name = "UploadError";
  }
}

export const validateUploadFile = (file: File) => {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new UploadError("許可されていないファイル形式です", 415, "unsupported_type");
  }

  if (file.size > MAX_UPLOAD_SIZE) {
    throw new UploadError("アップロードできるファイルサイズは 10MB までです", 413, "file_too_large");
  }
};

export const buildBlobKey = (fileName: string, prefix = "posts") => {
  const safeName = fileName.toLowerCase().replace(/[^a-z0-9.\-]/g, "-");
  return `${prefix}/${Date.now()}-${safeName}`;
};

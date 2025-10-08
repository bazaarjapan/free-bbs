import { describe, expect, it } from "vitest";

import {
  MAX_UPLOAD_SIZE,
  UploadError,
  validateUploadFile,
} from "@/lib/usecases/uploads";

const makeFile = (options: { size: number; type: string }) =>
  new File([new Uint8Array(options.size)], "sample", { type: options.type });

describe("validateUploadFile", () => {
  it("allows supported MIME types within size limits", () => {
    const file = makeFile({ size: 1024, type: "image/png" });
    expect(() => validateUploadFile(file)).not.toThrow();
  });

  it("rejects unsupported MIME types", () => {
    const file = makeFile({ size: 1024, type: "application/x-msdownload" });
    expect(() => validateUploadFile(file)).toThrow(UploadError);
  });

  it("rejects files larger than the limit", () => {
    const file = makeFile({ size: MAX_UPLOAD_SIZE + 1, type: "image/png" });
    expect(() => validateUploadFile(file)).toThrow(UploadError);
  });
});

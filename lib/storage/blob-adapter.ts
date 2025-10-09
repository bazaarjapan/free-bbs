import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, list, put } from "@vercel/blob";

const BLOB_TOKEN = process.env.BLOB_READ_WRITE_TOKEN;
const USE_REMOTE = Boolean(BLOB_TOKEN);
const LOCAL_ROOT = path.join(process.cwd(), ".data/blob-store");

type JsonValue = unknown;

const toBuffer = (input: ArrayBuffer | Buffer | Uint8Array): Buffer => {
  if (Buffer.isBuffer(input)) {
    return input;
  }
  if (input instanceof ArrayBuffer) {
    return Buffer.from(input);
  }
  if (ArrayBuffer.isView(input)) {
    return Buffer.from(input.buffer, input.byteOffset, input.byteLength);
  }
  return Buffer.from(input);
};

const resolveBlob = async (pathname: string) => {
  const { blobs } = await list({
    token: BLOB_TOKEN,
    prefix: pathname,
    limit: 1,
    mode: "expanded",
  });

  return blobs.find((blob) => blob.pathname === pathname);
};

const ensureLocalPath = async (pathname: string) => {
  const target = path.join(LOCAL_ROOT, pathname);
  await mkdir(path.dirname(target), { recursive: true });
  return target;
};

const readLocalJson = async <T>(pathname: string): Promise<T | null> => {
  const target = path.join(LOCAL_ROOT, pathname);
  try {
    const raw = await readFile(target, "utf8");
    return JSON.parse(raw) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return null;
    }
    throw error;
  }
};

type ReadOptions = {
  tags?: string[];
};

export const readJsonBlob = async <T>(
  pathname: string,
  options: ReadOptions = {},
): Promise<T | null> => {
  if (!USE_REMOTE) {
    return readLocalJson<T>(pathname);
  }

  const blob = await resolveBlob(pathname);
  if (!blob) {
    return null;
  }

  const response = await fetch(blob.downloadUrl, {
    cache: "no-store",
    next: {
      revalidate: 0,
      tags: options.tags,
    },
  });
  if (!response.ok) {
    if (response.status === 404) {
      return null;
    }
    throw new Error(`Failed to read blob ${pathname}: ${response.statusText}`);
  }

  return (await response.json()) as T;
};

export const writeJsonBlob = async (
  pathname: string,
  data: JsonValue,
): Promise<void> => {
  const payload = JSON.stringify(data, null, 2);

  if (!USE_REMOTE) {
    const target = await ensureLocalPath(pathname);
    await writeFile(target, payload, "utf8");
    return;
  }

  await put(pathname, payload, {
    token: BLOB_TOKEN,
    access: "public",
    contentType: "application/json",
    cacheControlMaxAge: 0,
    addRandomSuffix: false,
  });
};

export const deleteBlob = async (pathname: string): Promise<void> => {
  if (!USE_REMOTE) {
    const target = path.join(LOCAL_ROOT, pathname);
    try {
      await rm(target, { force: true });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        throw error;
      }
    }
    return;
  }

  const blob = await resolveBlob(pathname);
  if (!blob) {
    return;
  }

  await del(blob.url, { token: BLOB_TOKEN });
};

export const writeBinaryBlob = async (
  pathname: string,
  body: ArrayBuffer | Buffer | Uint8Array,
  contentType: string,
  access: "public" = "public",
): Promise<{ url: string }> => {
  if (!USE_REMOTE) {
    const target = await ensureLocalPath(pathname);
    const buffer = toBuffer(body);
    await writeFile(target, buffer);
    return { url: `/blob/${pathname}` };
  }

  const result = await put(pathname, toBuffer(body), {
    token: BLOB_TOKEN,
    access,
    contentType,
    addRandomSuffix: false,
  });

  return { url: result.url };
};

export const headLocalBlob = async (
  pathname: string,
): Promise<{ exists: boolean; size: number }> => {
  const target = path.join(LOCAL_ROOT, pathname);
  try {
    const stats = await stat(target);
    return { exists: true, size: stats.size };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return { exists: false, size: 0 };
    }
    throw error;
  }
};

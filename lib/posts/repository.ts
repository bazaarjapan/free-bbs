import { randomUUID } from "node:crypto";
import {
  applyIndexMutation,
  createSlug,
  emptyIndex,
  IndexFile,
  IndexMutation,
  makeExcerpt,
  postToIndexEntry,
  PostRecord,
} from "./domain";
import { readJsonBlob, writeJsonBlob, deleteBlob } from "@/lib/storage/blob-adapter";
import { PostPayload } from "./validation";

const POSTS_INDEX_PATH = "posts/index.json";
const POSTS_INDEX_TAG = `blob:${POSTS_INDEX_PATH}`;
const POST_PATH = (id: string) => `posts/${id}.json`;
const POST_TAG = (id: string) => `blob:${POST_PATH(id)}`;

const ensureIndex = async (): Promise<IndexFile> => {
  const index =
    (await readJsonBlob<IndexFile>(POSTS_INDEX_PATH, {
      tags: [POSTS_INDEX_TAG],
    })) ?? emptyIndex();
  return {
    ...index,
    items: index.items ?? [],
  };
};

export const getIndex = async (): Promise<IndexFile> => ensureIndex();

export const getPostById = async (
  id: string,
): Promise<PostRecord | null> => {
  return (
    (await readJsonBlob<PostRecord>(POST_PATH(id), {
      tags: [POST_TAG(id)],
    })) ?? null
  );
};

export const getPostBySlug = async (
  slug: string,
): Promise<PostRecord | null> => {
  const index = await ensureIndex();
  const entry = index.items.find((item) => item.slug === slug);
  if (!entry) {
    return null;
  }
  return getPostById(entry.id);
};

const inferSlug = (payload: PostPayload, now: Date, existing?: PostRecord) => {
  if (existing?.slug) {
    return existing.slug;
  }

  const publishedAt =
    payload.status === "published"
      ? payload.publishedAt
        ? new Date(payload.publishedAt)
        : now
      : now;
  return createSlug(payload.title, publishedAt);
};

export const upsertPost = async (
  payload: PostPayload,
): Promise<PostRecord> => {
  const now = new Date();
  const id = payload.id ?? randomUUID();
  const existing = await getPostById(id);

  const createdAt = existing?.createdAt ?? now.toISOString();
  const publishedAt =
    payload.status === "published"
      ? payload.publishedAt ?? existing?.publishedAt ?? now.toISOString()
      : null;

  const record: PostRecord = {
    id,
    slug: inferSlug(payload, now, existing ?? undefined),
    title: payload.title,
    excerpt: makeExcerpt(payload.contentHtml),
    status: payload.status,
    publishedAt,
    updatedAt: now.toISOString(),
    contentHtml: payload.contentHtml,
    createdAt,
    images: payload.images.map((image) => ({
      ...image,
    })),
  };

  await writeJsonBlob(POST_PATH(id), record);

  const index = await ensureIndex();
  const mutation: IndexMutation = {
    type: existing ? "update" : "create",
    entry: postToIndexEntry(record),
    clock: now,
  };

  const nextIndex = applyIndexMutation(index, mutation);
  await writeJsonBlob(POSTS_INDEX_PATH, nextIndex);

  return record;
};

export const deletePost = async (id: string): Promise<void> => {
  const index = await ensureIndex();
  const entry = index.items.find((item) => item.id === id);

  await deleteBlob(POST_PATH(id));

  if (!entry) {
    return;
  }

  const now = new Date();
  const nextIndex = applyIndexMutation(index, {
    type: "delete",
    entry,
    clock: now,
  });

  await writeJsonBlob(POSTS_INDEX_PATH, nextIndex);
};

export const POSTS_INDEX_CACHE_TAG = POSTS_INDEX_TAG;
export const postCacheTag = (id: string) => POST_TAG(id);

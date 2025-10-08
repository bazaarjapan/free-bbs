import { revalidatePath } from "next/cache";

import type { Database } from "@/lib/db";
import { db as defaultDb } from "@/lib/db";
import { type PostRow } from "@/lib/db/schema";
import {
  arrangePostsForBoard,
  sanitizePostInput,
  type PostRecord,
} from "@/lib/services/posts";
import {
  createPost,
  deletePost,
  listPublishedPosts,
  updatePost,
} from "@/lib/repos/posts";
import {
  getBoardSettings,
  upsertBoardSettings,
} from "@/lib/repos/settings";
import {
  settingsInputSchema,
  type SettingsInput,
} from "@/lib/validation/settings";
import type { PostInput } from "@/lib/validation/post";
import { renderTiptapToHtml } from "@/lib/utils/richText";

export const DEFAULT_BOARD_SETTINGS: SettingsInput = {
  latestCount: 10,
  newBadgeThresholdDays: 30,
  boardHeaderTitle: "新着情報",
};

const toIsoString = (value?: Date | string | null) => {
  if (!value) return undefined;
  if (value instanceof Date) return value.toISOString();
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

export const postRowToRecord = (row: PostRow): PostRecord => ({
  id: row.id,
  title: row.title,
  slug: row.slug,
  contentJson: row.contentJson,
  contentHtml: renderTiptapToHtml(row.contentJson as unknown as Record<string, unknown>),
  status: row.status as "draft" | "published",
  author: row.author,
  createdAt: toIsoString(row.createdAt),
  updatedAt: toIsoString(row.updatedAt),
  publishedAt: toIsoString(row.publishedAt),
  isPinned: row.isPinned,
  attachments: (row.attachmentsJson ?? []) as PostRecord["attachments"],
  links: (row.linksJson ?? []) as PostRecord["links"],
  youtubeUrl: row.youtubeUrl ?? undefined,
});

const toPostRecord = (row: PostRow | PostRecord): PostRecord => {
  if ("attachmentsJson" in row) {
    return postRowToRecord(row as PostRow);
  }

  return {
    ...row,
    attachments: row.attachments ?? [],
    links: row.links ?? [],
    contentHtml: renderTiptapToHtml(
      row.contentJson as unknown as Record<string, unknown>,
    ),
  };
};

const ensureDb = (database?: Database) => database ?? defaultDb;

export const createPostAction = async (
  input: PostInput,
  options?: { db?: Database },
) => {
  const sanitized = sanitizePostInput(input);
  const record = await createPost(ensureDb(options?.db), sanitized);
  revalidatePath("/board");
  return toPostRecord(record);
};

export const updatePostAction = async (
  id: string,
  input: PostInput,
  options?: { db?: Database },
) => {
  const sanitized = sanitizePostInput(input);
  const record = await updatePost(ensureDb(options?.db), id, sanitized);
  revalidatePath("/board");
  return toPostRecord(record);
};

export const deletePostAction = async (
  id: string,
  options?: { db?: Database },
) => {
  await deletePost(ensureDb(options?.db), id);
  revalidatePath("/board");
};

export const saveBoardSettingsAction = async (
  input: SettingsInput,
  options?: { db?: Database },
) => {
  const parsed = settingsInputSchema.parse(input);
  await upsertBoardSettings(ensureDb(options?.db), parsed);
  revalidatePath("/board");
  return parsed;
};

export const getBoardContent = async (options?: { db?: Database }) => {
  const database = ensureDb(options?.db);
  const [publishedPosts, boardSettings] = await Promise.all([
    listPublishedPosts(database),
    getBoardSettings(database),
  ]);

  const mappedPosts = publishedPosts.map(postRowToRecord);
  const settings = boardSettings ?? DEFAULT_BOARD_SETTINGS;

  return arrangePostsForBoard(mappedPosts, settings);
};

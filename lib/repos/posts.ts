import { and, desc, eq } from "drizzle-orm";

import { db as defaultDb, type Database } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import type { PostInput } from "@/lib/validation/post";

const convertPublishedAt = (value?: string) =>
  value ? new Date(value) : null;

const mapInputToRow = (input: PostInput) => ({
  title: input.title,
  slug: input.slug,
  contentJson: input.contentJson,
  status: input.status,
  author: input.author,
  publishedAt: convertPublishedAt(input.publishedAt),
  isPinned: input.isPinned,
  attachmentsJson: input.attachments,
  linksJson: input.links,
  youtubeUrl: input.youtubeUrl ?? null,
});

export const listPublishedPosts = async (database: Database = defaultDb) => {
  return database
    .select()
    .from(posts)
    .where(and(eq(posts.status, "published")))
    .orderBy(desc(posts.isPinned), desc(posts.publishedAt), desc(posts.createdAt));
};

export const listAllPosts = async (database: Database = defaultDb) => {
  return database.select().from(posts).orderBy(desc(posts.createdAt));
};

export const createPost = async (
  database: Database = defaultDb,
  input: PostInput,
) => {
  const values = mapInputToRow(input);
  const [created] = await database
    .insert(posts)
    .values(values)
    .returning();
  return created;
};

export const updatePost = async (
  database: Database = defaultDb,
  id: string,
  input: PostInput,
) => {
  const [updated] = await database
    .update(posts)
    .set({ ...mapInputToRow(input), updatedAt: new Date() })
    .where(eq(posts.id, id))
    .returning();
  return updated;
};

export const deletePost = async (
  database: Database = defaultDb,
  id: string,
) => {
  await database.delete(posts).where(eq(posts.id, id));
};

import { z } from "zod";

import {
  attachmentSchema,
  linkSchema,
  postCoreSchema,
  postInputSchema,
  type PostInput,
} from "@/lib/validation/post";
import {
  settingsInputSchema,
  type SettingsInput,
} from "@/lib/validation/settings";

const postSelectSchema = postCoreSchema.extend({
  id: z.string(),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
  contentHtml: z.string().optional(),
});

export type PostRecord = z.infer<typeof postSelectSchema>;
export type AttachmentRecord = z.infer<typeof attachmentSchema>;
export type LinkRecord = z.infer<typeof linkSchema>;
export type SettingsRecord = SettingsInput;

const toComparableTimestamp = (iso?: string) => {
  if (!iso) return 0;
  const value = Date.parse(iso);
  return Number.isNaN(value) ? 0 : value;
};

const sortByPublishedDesc = (posts: PostRecord[]) =>
  posts
    .slice()
    .sort(
      (a, b) =>
        toComparableTimestamp(b.publishedAt ?? b.createdAt) -
        toComparableTimestamp(a.publishedAt ?? a.createdAt),
    );

export const arrangePostsForBoard = (
  posts: PostRecord[],
  settings: SettingsRecord,
) => {
  const parsedSettings = settingsInputSchema.parse(settings);
  const validPosts = posts
    .map((post) => postSelectSchema.parse(post))
    .filter((post) => post.status === "published");

  const pinned = sortByPublishedDesc(validPosts.filter((post) => post.isPinned));
  const nonPinned = sortByPublishedDesc(
    validPosts.filter((post) => !post.isPinned),
  );

  return {
    posts: [...pinned, ...nonPinned.slice(0, parsedSettings.latestCount)],
    settings: parsedSettings,
  };
};

export const filterNewBadge = (post: PostRecord, settings: SettingsRecord) => {
  const parsedSettings = settingsInputSchema.parse(settings);
  const publishedTimestamp = toComparableTimestamp(
    post.publishedAt ?? post.updatedAt ?? post.createdAt,
  );
  if (!publishedTimestamp) return false;
  const now = Date.now();
  const diffDays = (now - publishedTimestamp) / (1000 * 60 * 60 * 24);
  return diffDays <= parsedSettings.newBadgeThresholdDays;
};

export const sanitizePostInput = (input: PostInput) =>
  postInputSchema.parse(input);

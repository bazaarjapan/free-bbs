import {
  boolean,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

import type { AttachmentRecord, LinkRecord } from "@/lib/services/posts";

export const posts = pgTable(
  "posts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 255 }).notNull().unique(),
    contentJson: jsonb("content_json").$type<Record<string, unknown>>().notNull(),
    status: varchar("status", { length: 20 }).notNull().default("draft"),
    author: varchar("author", { length: 255 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    isPinned: boolean("is_pinned").notNull().default(false),
    attachmentsJson: jsonb("attachments_json")
      .$type<AttachmentRecord[]>()
      .notNull()
      .default([]),
    linksJson: jsonb("links_json")
      .$type<LinkRecord[]>()
      .notNull()
      .default([]),
    youtubeUrl: text("youtube_url"),
  },
  (table) => ({
    slugIdx: index("posts_slug_idx").on(table.slug),
    statusIdx: index("posts_status_idx").on(table.status),
    publishedIdx: index("posts_published_idx").on(table.publishedAt),
    pinnedIdx: index("posts_pinned_idx").on(table.isPinned),
  }),
);

export const settings = pgTable(
  "settings",
  {
    key: varchar("key", { length: 64 }).primaryKey(),
    value: jsonb("value").$type<unknown>().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    keyIdx: index("settings_key_idx").on(table.key),
  }),
);

export type PostRow = typeof posts.$inferSelect;
export type NewPostRow = typeof posts.$inferInsert;
export type SettingsRow = typeof settings.$inferSelect;

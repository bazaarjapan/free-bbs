import sanitizeHtml from "sanitize-html";

export type PostStatus = "draft" | "published";

export interface PostIndexEntry {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  status: PostStatus;
  publishedAt: string | null;
  updatedAt: string;
}

export interface IndexFile {
  version: number;
  updatedAt: string;
  items: PostIndexEntry[];
}

export interface PostImage {
  url: string;
  alt: string;
  width?: number;
  height?: number;
  blobPath?: string;
}

export interface PostRecord extends PostIndexEntry {
  contentHtml: string;
  createdAt: string;
  images: PostImage[];
}

export type IndexMutation =
  | {
      type: "create";
      entry: PostIndexEntry;
      clock: Date;
    }
  | {
      type: "update";
      entry: PostIndexEntry;
      clock: Date;
    }
  | {
      type: "delete";
      entry: Pick<PostIndexEntry, "id">;
      clock: Date;
    };

const NEW_WINDOW_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

const comparePublishedDesc = (a: PostIndexEntry, b: PostIndexEntry): number => {
  const aDate = a.publishedAt ? Date.parse(a.publishedAt) : 0;
  const bDate = b.publishedAt ? Date.parse(b.publishedAt) : 0;

  return bDate - aDate;
};

export const selectLatestTen = (items: PostIndexEntry[]): PostIndexEntry[] => {
  return items
    .filter((item) => item.status === "published" && item.publishedAt)
    .slice()
    .sort(comparePublishedDesc)
    .slice(0, 10);
};

export const isPostNew = (
  entry: PostIndexEntry,
  clock: Date = new Date(),
): boolean => {
  if (entry.status !== "published" || !entry.publishedAt) {
    return false;
  }

  const publishedTime = Date.parse(entry.publishedAt);
  if (Number.isNaN(publishedTime)) {
    return false;
  }

  return clock.getTime() - publishedTime < NEW_WINDOW_MS;
};

export const applyIndexMutation = (
  index: IndexFile,
  mutation: IndexMutation,
): IndexFile => {
  const items = index.items.slice();

  if (mutation.type === "create") {
    items.push(mutation.entry);
  }

  if (mutation.type === "update") {
    const targetIdx = items.findIndex(
      (item) => item.id === mutation.entry.id,
    );
    if (targetIdx === -1) {
      items.push(mutation.entry);
    } else {
      items[targetIdx] = mutation.entry;
    }
  }

  if (mutation.type === "delete") {
    const targetIdx = items.findIndex(
      (item) => item.id === mutation.entry.id,
    );
    if (targetIdx !== -1) {
      items.splice(targetIdx, 1);
    }
  }

  items.sort(comparePublishedDesc);

  return {
    version: index.version + 1,
    updatedAt: mutation.clock.toISOString(),
    items,
  };
};

export const postToIndexEntry = (post: PostRecord): PostIndexEntry => ({
  id: post.id,
  slug: post.slug,
  title: post.title,
  excerpt: post.excerpt,
  status: post.status,
  publishedAt: post.publishedAt,
  updatedAt: post.updatedAt,
});

export const createSlug = (title: string, date: Date): string => {
  const normalized = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60);

  const prefix = date.toISOString().split("T")[0].replace(/-/g, "");
  return `${prefix}-${normalized}`.replace(/-+/g, "-");
};

export const emptyIndex = (): IndexFile => ({
  version: 0,
  updatedAt: new Date(0).toISOString(),
  items: [],
});

export const makeExcerpt = (html: string, limit = 160): string => {
  const stripped = sanitizeHtml(html, {
    allowedTags: [],
    allowedAttributes: {},
    textFilter: (text) => text,
  });

  const normalized = stripped.replace(/\s+/g, " ").trim();
  if (normalized.length <= limit) {
    return normalized;
  }

  return `${normalized.slice(0, limit - 1).trimEnd()}…`;
};

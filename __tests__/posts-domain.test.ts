import {
  applyIndexMutation,
  isPostNew,
  makeExcerpt,
  selectLatestTen,
} from "@/lib/posts/domain";
import type {
  IndexFile,
  IndexMutation,
  PostIndexEntry,
} from "@/lib/posts/domain";

const now = new Date("2025-10-08T12:00:00.000Z");

const entry = (overrides: Partial<PostIndexEntry>): PostIndexEntry => ({
  id: "a",
  slug: "a",
  title: "Alpha",
  excerpt: "Alpha body",
  status: "published",
  publishedAt: "2025-09-30T10:00:00.000Z",
  updatedAt: "2025-09-30T10:00:00.000Z",
  ...overrides,
});

describe("selectLatestTen", () => {
  it("returns at most 10 posts ordered by publishedAt desc", () => {
    const items = Array.from({ length: 15 }).map((_, index) =>
      entry({
        id: `id-${index}`,
        slug: `slug-${index}`,
        title: `Title ${index}`,
        publishedAt: new Date(2025, 8, index + 1).toISOString(),
      }),
    );

    const result = selectLatestTen(items);

    expect(result).toHaveLength(10);
    expect(result.map((item) => item.slug)).toEqual([
      "slug-14",
      "slug-13",
      "slug-12",
      "slug-11",
      "slug-10",
      "slug-9",
      "slug-8",
      "slug-7",
      "slug-6",
      "slug-5",
    ]);
  });
});

describe("isPostNew", () => {
  it("returns true when within 30 days", () => {
    expect(
      isPostNew(
        {
          ...entry({ publishedAt: "2025-09-20T00:00:00.000Z" }),
        },
        now,
      ),
    ).toBe(true);
  });

  it("returns false when older than 30 days", () => {
    expect(
      isPostNew(
        {
          ...entry({ publishedAt: "2025-08-30T00:00:00.000Z" }),
        },
        now,
      ),
    ).toBe(false);
  });

  it("returns false when post is draft", () => {
    expect(
      isPostNew(
        {
          ...entry({
            status: "draft",
            publishedAt: "2025-10-01T00:00:00.000Z",
          }),
        },
        now,
      ),
    ).toBe(false);
  });
});

describe("applyIndexMutation", () => {
  const baseIndex: IndexFile = {
    version: 3,
    updatedAt: "2025-09-01T00:00:00.000Z",
    items: [
      entry({
        id: "a",
        slug: "a",
        title: "Alpha",
        publishedAt: "2025-09-28T00:00:00.000Z",
      }),
      entry({
        id: "b",
        slug: "b",
        title: "Beta",
        publishedAt: "2025-09-20T00:00:00.000Z",
      }),
    ],
  };

  it("adds new entry and reorders", () => {
    const mutation: IndexMutation = {
      type: "create",
      entry: entry({
        id: "c",
        slug: "c",
        title: "Gamma",
        publishedAt: "2025-10-01T00:00:00.000Z",
      }),
      clock: now,
    };

    const next = applyIndexMutation(baseIndex, mutation);

    expect(next.version).toBe(4);
    expect(new Date(next.updatedAt).toISOString()).toBe(
      now.toISOString(),
    );
    expect(next.items.map((item) => item.slug)).toEqual(["c", "a", "b"]);
  });

  it("updates entry by id and preserves sort order", () => {
    const mutation: IndexMutation = {
      type: "update",
      entry: entry({
        id: "b",
        slug: "b-updated",
        title: "Beta Updated",
        publishedAt: "2025-09-29T00:00:00.000Z",
      }),
      clock: now,
    };

    const next = applyIndexMutation(baseIndex, mutation);

    expect(next.items.map((item) => item.slug)).toEqual([
      "b-updated",
      "a",
    ]);
  });

  it("removes entry by id", () => {
    const mutation: IndexMutation = {
      type: "delete",
      entry: entry({ id: "a" }),
      clock: now,
    };

    const next = applyIndexMutation(baseIndex, mutation);

    expect(next.items.map((item) => item.id)).toEqual(["b"]);
  });
});

describe("makeExcerpt", () => {
  it("strips HTML tags and trims to 160 characters", () => {
    const html =
      "<h1>Hello</h1><p>This is a <strong>very long</strong> paragraph ".repeat(
        5,
      ) + "ending.</p>";
    const excerpt = makeExcerpt(html);
    expect(excerpt.length).toBeLessThanOrEqual(160);
    expect(excerpt).toContain("Hello");
    expect(excerpt).not.toMatch(/<[^>]+>/);
  });
});

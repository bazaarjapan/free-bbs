import { describe, expect, it } from "vitest";

import { arrangePostsForBoard } from "@/lib/services/posts";
import { postInputSchema } from "@/lib/validation/post";
import { settingsInputSchema } from "@/lib/validation/settings";

const basePostPayload = {
  title: "秋の全社会",
  slug: "fall-all-hands",
  contentJson: { type: "doc", content: [] },
  status: "published" as const,
  author: "管理部",
  publishedAt: "2025-10-01T00:00:00.000Z",
  isPinned: false,
  attachments: [
    {
      url: "https://example.com/file.pdf",
      name: "資料.pdf",
      type: "application/pdf",
      size: 1024,
    },
  ],
  links: [
    {
      url: "https://example.com",
      label: "社内ポータル",
    },
  ],
  youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
};

describe("postInputSchema", () => {
  it("accepts a valid payload", () => {
    const parsed = postInputSchema.parse(basePostPayload);
    expect(parsed.slug).toBe("fall-all-hands");
    expect(parsed.attachments[0].size).toBe(1024);
  });

  it("rejects payloads with more than 3 related links", () => {
    expect(() =>
      postInputSchema.parse({
        ...basePostPayload,
        links: [
          { url: "https://a.example.com", label: "A" },
          { url: "https://b.example.com", label: "B" },
          { url: "https://c.example.com", label: "C" },
          { url: "https://d.example.com", label: "D" },
        ],
      }),
    ).toThrow(/3 件まで/);
  });
});

describe("settingsInputSchema", () => {
  it("enforces positive latestCount and non-empty title", () => {
    const parsed = settingsInputSchema.parse({
      latestCount: 10,
      newBadgeThresholdDays: 30,
      boardHeaderTitle: "新着情報",
    });
    expect(parsed.boardHeaderTitle).toBe("新着情報");
  });

  it("rejects invalid thresholds", () => {
    expect(() =>
      settingsInputSchema.parse({
        latestCount: 0,
        newBadgeThresholdDays: -1,
        boardHeaderTitle: "",
      }),
    ).toThrow();
  });
});

describe("arrangePostsForBoard", () => {
  it("sorts pinned posts first and then by publishedAt desc", () => {
    const ordered = arrangePostsForBoard(
      [
        {
          ...basePostPayload,
          id: "1",
          slug: "pinned-post",
          isPinned: true,
          publishedAt: "2025-09-20T15:00:00.000Z",
        },
        {
          ...basePostPayload,
          id: "2",
          slug: "regular-post",
          publishedAt: "2025-09-25T10:00:00.000Z",
        },
        {
          ...basePostPayload,
          id: "3",
          slug: "older-post",
          publishedAt: "2025-08-01T10:00:00.000Z",
        },
      ],
      {
        latestCount: 2,
        newBadgeThresholdDays: 30,
        boardHeaderTitle: "新着情報",
      },
    );

    expect(ordered.posts.map((p) => p.slug)).toEqual([
      "pinned-post",
      "regular-post",
      "older-post",
    ]);
    expect(ordered.posts[0].isPinned).toBe(true);
    expect(ordered.settings.latestCount).toBe(2);
  });
});

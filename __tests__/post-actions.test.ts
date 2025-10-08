import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createPostAction,
  deletePostAction,
  getBoardContent,
  saveBoardSettingsAction,
  updatePostAction,
} from "@/lib/usecases/posts";
import type { PostInput } from "@/lib/validation/post";

vi.mock("@/lib/repos/posts", () => {
  return {
    listPublishedPosts: vi.fn(async () => [
      {
        id: "1",
        title: "Pinned post",
        slug: "pinned",
        contentJson: {},
        status: "published",
        author: "Admin",
        createdAt: "2025-09-01T00:00:00.000Z",
        updatedAt: "2025-09-01T00:00:00.000Z",
        publishedAt: "2025-09-01T00:00:00.000Z",
        isPinned: true,
        attachments: [],
        attachmentsJson: [],
        links: [],
        linksJson: [],
        youtubeUrl: undefined,
      },
    ]),
    createPost: vi.fn(async (_db, payload) => ({
      id: "new-id",
      ...payload,
    })),
    updatePost: vi.fn(async (_db, id, payload) => ({
      id,
      ...payload,
    })),
    deletePost: vi.fn(async () => undefined),
  };
});

vi.mock("@/lib/repos/settings", () => {
  return {
    getBoardSettings: vi.fn(async () => ({
      latestCount: 2,
      newBadgeThresholdDays: 30,
      boardHeaderTitle: "新着情報",
    })),
    upsertBoardSettings: vi.fn(async (_db, payload) => payload),
  };
});

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

const VALID_POST: PostInput = {
  title: "新着情報",
  slug: "notice",
  contentJson: { type: "doc", content: [] },
  status: "published",
  author: "管理部",
  publishedAt: "2025-10-01T00:00:00.000Z",
  isPinned: false,
  attachments: [],
  links: [],
  youtubeUrl: undefined,
};

const postsRepo = await import("@/lib/repos/posts");
const settingsRepo = await import("@/lib/repos/settings");
const cache = await import("next/cache");

describe("post actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a post and revalidates the board", async () => {
    const result = await createPostAction(VALID_POST);
    expect(result.id).toBe("new-id");
    expect(postsRepo.createPost).toHaveBeenCalledOnce();
    expect(cache.revalidatePath).toHaveBeenCalledWith("/board");
  });

  it("updates a post and revalidates the board", async () => {
    const result = await updatePostAction("post-id", {
      ...VALID_POST,
      title: "更新後",
    });
    expect(result.title).toBe("更新後");
    expect(postsRepo.updatePost).toHaveBeenCalledWith(
      expect.anything(),
      "post-id",
      expect.objectContaining({ title: "更新後" }),
    );
    expect(cache.revalidatePath).toHaveBeenCalledWith("/board");
  });

  it("deletes a post and revalidates the board", async () => {
    await deletePostAction("post-id");
    expect(postsRepo.deletePost).toHaveBeenCalledWith(expect.anything(), "post-id");
    expect(cache.revalidatePath).toHaveBeenCalledWith("/board");
  });

  it("saves settings and revalidates the board", async () => {
    const settings = {
      latestCount: 5,
      newBadgeThresholdDays: 20,
      boardHeaderTitle: "更新情報",
    };
    const result = await saveBoardSettingsAction(settings);
    expect(result.latestCount).toBe(5);
    expect(settingsRepo.upsertBoardSettings).toHaveBeenCalled();
    expect(cache.revalidatePath).toHaveBeenCalledWith("/board");
  });

  it("aggregates board content with arranged posts", async () => {
    const board = await getBoardContent();
    expect(board.settings.latestCount).toBe(2);
    expect(board.posts[0].isPinned).toBe(true);
  });
});

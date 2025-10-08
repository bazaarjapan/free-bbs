import { describe, expect, it } from "vitest";

import { extractYoutubeId } from "@/lib/utils/youtube";

describe("extractYoutubeId", () => {
  it("extracts ID from standard URL", () => {
    expect(extractYoutubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ",
    );
  });

  it("extracts ID from short URL", () => {
    expect(extractYoutubeId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("returns null when ID not found", () => {
    expect(extractYoutubeId("https://example.com")).toBeNull();
  });
});

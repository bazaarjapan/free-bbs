import { describe, expect, it } from "vitest";

import { renderTiptapToHtml } from "@/lib/utils/richText";

describe("renderTiptapToHtml", () => {
  it("renders paragraph text", () => {
    const html = renderTiptapToHtml({
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "こんにちは" },
            { type: "text", text: "世界", marks: [{ type: "bold" }] },
          ],
        },
      ],
    });

    expect(html).toContain("<p>");
    expect(html).toContain("<strong>世界</strong>");
  });

  it("renders bullet list", () => {
    const html = renderTiptapToHtml({
      type: "doc",
      content: [
        {
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [{ type: "paragraph", content: [{ type: "text", text: "Item" }] }],
            },
          ],
        },
      ],
    });

    expect(html).toContain("<ul>");
    expect(html).toContain("<li>Item</li>");
  });
});

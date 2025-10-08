import { describe, expect, it } from "vitest";
import { z } from "zod";

import { handleApiError } from "@/lib/utils/api";

describe("handleApiError", () => {
  it("returns 422 for zod errors", () => {
    const schema = z.object({ name: z.string() });
    try {
      schema.parse({ name: 123 });
    } catch (error) {
      const response = handleApiError(error);
      expect(response.status).toBe(422);
      expect(response.headers.get("content-type")).toContain("application/json");
    }
  });

  it("returns 500 for unexpected errors", () => {
    const response = handleApiError(new Error("boom"));
    expect(response.status).toBe(500);
  });

  it("returns 400 for syntax errors", () => {
    const response = handleApiError(new SyntaxError("invalid json"));
    expect(response.status).toBe(400);
  });
});

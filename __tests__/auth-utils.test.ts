import { afterEach, describe, expect, it } from "vitest";

import { verifyBasicAuth } from "@/lib/utils/basicAuth";

const base64 = (value: string) => Buffer.from(value).toString("base64");

describe("verifyBasicAuth", () => {
  afterEach(() => {
    delete process.env.ADMIN_USER;
    delete process.env.ADMIN_PASS;
  });

  it("returns success when credentials match environment variables", () => {
    process.env.ADMIN_USER = "admin";
    process.env.ADMIN_PASS = "secret";
    const result = verifyBasicAuth(`Basic ${base64("admin:secret")}`);
    expect(result.authorized).toBe(true);
  });

  it("rejects when credentials do not match", () => {
    process.env.ADMIN_USER = "admin";
    process.env.ADMIN_PASS = "secret";
    const result = verifyBasicAuth(`Basic ${base64("admin:miss")}`);
    expect(result.authorized).toBe(false);
    expect(result.reason).toMatch(/無効/);
  });

  it("rejects malformed headers", () => {
    process.env.ADMIN_USER = "admin";
    process.env.ADMIN_PASS = "secret";
    const result = verifyBasicAuth("Bearer token");
    expect(result.authorized).toBe(false);
    expect(result.reason).toMatch(/Basic Auth/);
  });

  it("rejects when env variables missing", () => {
    const result = verifyBasicAuth(`Basic ${base64("admin:secret")}`);
    expect(result.authorized).toBe(false);
    expect(result.reason).toMatch(/環境変数/);
  });
});

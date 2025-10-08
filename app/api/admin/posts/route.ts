import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { requireAdminSession } from "@/lib/session";
import { savePost } from "@/lib/posts/service";

export async function POST(request: Request) {
  await requireAdminSession();
  const payload = await request.json().catch(() => ({}));

  try {
    const post = await savePost(payload);
    return NextResponse.json({ post });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", issues: error.issues },
        { status: 400 },
      );
    }

    console.error("Failed to save post", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}

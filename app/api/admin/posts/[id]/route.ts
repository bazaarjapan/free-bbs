import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { requireAdminSession } from "@/lib/session";
import { removePost, savePost } from "@/lib/posts/service";

type RouteContext = {
  params: {
    id: string;
  };
};

export async function PUT(request: Request, context: RouteContext) {
  await requireAdminSession();
  const payload = await request.json().catch(() => ({}));

  try {
    const post = await savePost({
      ...payload,
      id: context.params.id,
    });
    return NextResponse.json({ post });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", issues: error.issues },
        { status: 400 },
      );
    }

    console.error("Failed to update post", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  await requireAdminSession();
  await removePost(context.params.id);
  return NextResponse.json({ ok: true });
}

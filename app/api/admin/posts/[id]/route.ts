import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { requireAdminSession } from "@/lib/session";
import { removePost, savePost } from "@/lib/posts/service";

type RouteParams = {
  id: string;
};

type RouteContext = {
  params: RouteParams | Promise<RouteParams>;
};

const resolveParams = (
  params: RouteParams | Promise<RouteParams>,
): Promise<RouteParams> => {
  return Promise.resolve(params);
};

export async function PUT(request: Request, context: RouteContext) {
  await requireAdminSession();
  const { id } = await resolveParams(context.params);
  const payload = await request.json().catch(() => ({}));

  try {
    const post = await savePost({
      ...payload,
      id,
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
  const { id } = await resolveParams(context.params);
  await removePost(id);
  return NextResponse.json({ ok: true });
}

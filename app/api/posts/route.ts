import { listAllPosts } from "@/lib/repos/posts";
import { createPostAction, postRowToRecord } from "@/lib/usecases/posts";
import { handleApiError, ok, parseJson } from "@/lib/utils/api";
import { postInputSchema } from "@/lib/validation/post";

export async function GET() {
  try {
    const rows = await listAllPosts();
    return ok({
      posts: rows.map(postRowToRecord),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const payload = await parseJson(request, postInputSchema);
    const post = await createPostAction(payload);
    return ok({ post }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

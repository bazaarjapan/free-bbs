import { deletePostAction, updatePostAction } from "@/lib/usecases/posts";
import { handleApiError, ok, parseJson } from "@/lib/utils/api";
import { postInputSchema } from "@/lib/validation/post";

type RouteParams = {
  params: { id: string };
};

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const payload = await parseJson(request, postInputSchema);
    const post = await updatePostAction(params.id, payload);
    return ok({ post });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    await deletePostAction(params.id);
    return new Response(null, { status: 204 });
  } catch (error) {
    return handleApiError(error);
  }
}

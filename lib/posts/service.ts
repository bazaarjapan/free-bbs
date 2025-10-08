import { sanitizePostContent } from "./sanitize";
import { deletePost, getIndex, getPostById, getPostBySlug, upsertPost } from "./repository";
import { postPayloadSchema, type PostPayload } from "./validation";

export const savePost = async (input: unknown) => {
  const parsed = postPayloadSchema.parse(input);
  const sanitizedHtml = sanitizePostContent(parsed.contentHtml);
  const payload: PostPayload = {
    ...parsed,
    contentHtml: sanitizedHtml,
  };

  return upsertPost({
    ...payload,
    contentHtml: sanitizedHtml,
  });
};

export const removePost = async (id: string) => deletePost(id);

export const loadIndex = () => getIndex();

export const loadPostBySlug = (slug: string) => getPostBySlug(slug);

export const loadPostById = (id: string) => getPostById(id);

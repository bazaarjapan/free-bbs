import { revalidatePath, revalidateTag } from "next/cache";
import { sanitizePostContent } from "./sanitize";
import {
  deletePost,
  getIndex,
  getPostById,
  getPostBySlug,
  upsertPost,
  POSTS_INDEX_CACHE_TAG,
  postCacheTag,
} from "./repository";
import { postPayloadSchema, type PostPayload } from "./validation";

export const savePost = async (input: unknown) => {
  const parsed = postPayloadSchema.parse(input);
  const sanitizedHtml = sanitizePostContent(parsed.contentHtml);
  const payload: PostPayload = {
    ...parsed,
    contentHtml: sanitizedHtml,
  };

  const record = await upsertPost({
    ...payload,
    contentHtml: sanitizedHtml,
  });

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath(`/posts/${record.slug}`);
  revalidateTag(POSTS_INDEX_CACHE_TAG);
  revalidateTag(postCacheTag(record.id));

  return record;
};

export const removePost = async (id: string) => {
  const record = await getPostById(id);
  await deletePost(id);
  revalidatePath("/");
  revalidatePath("/admin");
  revalidateTag(POSTS_INDEX_CACHE_TAG);
  revalidateTag(postCacheTag(id));
  if (record?.slug) {
    revalidatePath(`/posts/${record.slug}`);
  }
};

export const loadIndex = () => getIndex();

export const loadPostBySlug = (slug: string) => getPostBySlug(slug);

export const loadPostById = (id: string) => getPostById(id);

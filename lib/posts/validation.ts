import { z } from "zod";

export const postPayloadSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(80),
  contentHtml: z.string().min(1),
  status: z.enum(["draft", "published"]),
  publishedAt: z
    .string()
    .datetime()
    .optional()
    .or(z.literal(""))
    .transform((value) => (value ? value : undefined)),
  images: z
    .array(
      z.object({
        url: z
          .string()
          .url()
          .or(z.string().regex(/^\/blob\//, "ローカル Blob パスの形式が不正です")),
        alt: z.string().trim().max(160).default(""),
        width: z.number().int().positive().optional(),
        height: z.number().int().positive().optional(),
        blobPath: z.string().optional(),
      }),
    )
    .default([]),
});

export type PostPayload = z.infer<typeof postPayloadSchema>;

export const loginSchema = z.object({
  password: z.string().min(1),
});

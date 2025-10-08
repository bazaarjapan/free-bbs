import { z } from "zod";

const TEN_MB = 10 * 1024 * 1024;

export const attachmentSchema = z.object({
  url: z.string().url({ message: "添付ファイルの URL が不正です" }),
  name: z.string().min(1, "ファイル名を入力してください").max(255),
  type: z.string().min(1, "MIME タイプが必要です"),
  size: z
    .number()
    .int()
    .min(0)
    .max(TEN_MB, "添付ファイルは 10MB までです"),
  width: z.number().int().positive().optional().nullable(),
  height: z.number().int().positive().optional().nullable(),
  optimizedUrl: z.string().url().optional().nullable(),
});

export const linkSchema = z.object({
  url: z.string().url({ message: "URL が無効です" }),
  label: z.string().min(1, "リンクラベルを入力してください").max(120),
});

export const postCoreSchema = z.object({
  title: z.string().trim().min(1, "タイトルは必須です").max(255),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "スラッグは英数字とハイフンのみ使用できます")
    .max(255),
  contentJson: z.record(z.any(), { description: "Tiptap JSON ドキュメント" }),
  status: z.enum(["draft", "published"]),
  author: z.string().trim().min(1, "作成者名を入力してください").max(255),
  publishedAt: z
    .string()
    .datetime()
    .optional()
    .or(z.null())
    .transform((value) => value ?? undefined),
  isPinned: z.boolean().default(false),
  attachments: z.array(attachmentSchema).default([]),
  links: z
    .array(linkSchema)
    .max(3, { message: "関連リンクは 3 件までです" })
    .default([]),
  youtubeUrl: z
    .string()
    .url({ message: "YouTube URL が無効です" })
    .optional()
    .or(z.literal("").transform(() => undefined)),
});

export const postInputSchema = postCoreSchema.superRefine((data, ctx) => {
    if (data.status === "published" && !data.publishedAt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "公開するには公開日時を指定してください",
        path: ["publishedAt"],
      });
    }
  });

export type AttachmentInput = z.infer<typeof attachmentSchema>;
export type LinkInput = z.infer<typeof linkSchema>;
export type PostInput = z.infer<typeof postInputSchema>;

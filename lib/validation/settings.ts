import { z } from "zod";

export const settingsInputSchema = z.object({
  latestCount: z
    .number()
    .int()
    .min(1, "表示件数は 1 以上で指定してください")
    .max(50, "表示件数は 50 件までです"),
  newBadgeThresholdDays: z
    .number()
    .int()
    .min(0, "New バッジの日数は 0 以上で指定してください")
    .max(180, "New バッジの日数は 180 日までです"),
  boardHeaderTitle: z
    .string()
    .trim()
    .min(1, "掲示板タイトルを入力してください")
    .max(80, "掲示板タイトルは 80 文字以内で入力してください"),
});

export type SettingsInput = z.infer<typeof settingsInputSchema>;

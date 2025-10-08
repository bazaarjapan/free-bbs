import { eq } from "drizzle-orm";

import { db as defaultDb, type Database } from "@/lib/db";
import { settings } from "@/lib/db/schema";
import type { SettingsInput } from "@/lib/validation/settings";

const SETTINGS_KEY = "board";

export const getBoardSettings = async (database: Database = defaultDb) => {
  const record = await database
    .select()
    .from(settings)
    .where(eq(settings.key, SETTINGS_KEY))
    .limit(1);

  return (record[0]?.value as SettingsInput | undefined) ?? undefined;
};

export const upsertBoardSettings = async (
  database: Database = defaultDb,
  input: SettingsInput,
) => {
  const payload = {
    key: SETTINGS_KEY,
    value: input,
    updatedAt: new Date(),
  };

  const existing = await database
    .select({ key: settings.key })
    .from(settings)
    .where(eq(settings.key, SETTINGS_KEY))
    .limit(1);

  if (existing.length > 0) {
    await database.update(settings).set(payload).where(eq(settings.key, SETTINGS_KEY));
    return input;
  }

  await database.insert(settings).values(payload);
  return input;
};

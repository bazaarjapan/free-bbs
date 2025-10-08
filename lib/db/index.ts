import { sql } from "@vercel/postgres";
import { drizzle } from "drizzle-orm/vercel-postgres";

import * as schema from "@/lib/db/schema";

const globalForDb = globalThis as unknown as {
  __db__?: ReturnType<typeof drizzle>;
};

export const db = globalForDb.__db__ ?? drizzle(sql, { schema });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__db__ = db;
}

export type Database = typeof db;

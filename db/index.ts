import { drizzle } from "drizzle-orm/cockroach";
import { Pool } from "pg";

declare global {
  var pgPool: Pool | undefined;
}

const pool =
  globalThis.pgPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
  });

if (process.env.NODE_ENV !== "production") {
  globalThis.pgPool = pool;
}

export const db = drizzle({ client: pool });

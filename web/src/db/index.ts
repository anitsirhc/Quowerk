import "server-only";
import path from "node:path";
import { mkdir } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { drizzle, type PgliteDatabase } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "./schema";

/**
 * Development database: an embedded Postgres (PGlite) stored in web/.data.
 * No installation needed. In production this is replaced by a real Postgres
 * connection with the same schema.
 */
export type Db = PgliteDatabase<typeof schema>;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

const globalForDb = globalThis as unknown as { quowerkDb?: Promise<Db> };

async function open(): Promise<Db> {
  const dataDir = path.join(process.cwd(), ".data", "pglite");
  await mkdir(dataDir, { recursive: true });
  const client = new PGlite(dataDir);
  const db = drizzle({ client, schema });
  await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  return db;
}

/** One shared connection per server process, also across hot reloads. */
export function getDb(): Promise<Db> {
  globalForDb.quowerkDb ??= open();
  return globalForDb.quowerkDb;
}

export { schema };

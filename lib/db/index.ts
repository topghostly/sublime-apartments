import "server-only";
import net from "node:net";
import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { SteadyPool } from "./pool";
import * as schema from "./schema";
import { strictSsl } from "./url";

// node-postgres over Neon's pooled connection string (PgBouncer). On Vercel Fluid compute,
// attachDatabasePool closes idle clients before an instance is suspended.

// Node tries each of the database's addresses for only 250 ms before moving on. Over a slow
// or busy link (a local build with many workers, far from Frankfurt) every attempt can time
// out. Give each address two seconds instead.
net.setDefaultAutoSelectFamilyAttemptTimeout(2_000);

const globalForDb = globalThis as unknown as { steadyPool?: SteadyPool };

function makePool() {
  const connectionString = strictSsl(process.env.DATABASE_URL);
  if (!connectionString) throw new Error("DATABASE_URL is not set. Run `neon env pull`.");
  // A sleeping Neon compute wakes in well under a second; fail clearly rather than hang.
  const pool = new SteadyPool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 15_000,
  });
  attachDatabasePool(pool);
  return pool;
}

// One pool per server instance, and per dev process across hot reloads.
const pool = (globalForDb.steadyPool ??= makePool());

export const db = drizzle({ client: pool, schema, casing: "snake_case" });
export { schema };

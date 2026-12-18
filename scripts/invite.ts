/**
 * Makes a one-time setup link from the terminal. Use it once to create the first owner:
 *
 *   npm run admin:invite -- --name "Ada Obi" --email ada@example.com --owner
 *
 * Everyone after that is invited from the Team page. The link works once, for 24 hours.
 * It points at APP_URL when set (the address passkeys are tied to), else localhost:3000.
 */
import { createHash, randomBytes } from "node:crypto";
import { parseArgs } from "node:util";
import net from "node:net";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import * as schema from "../lib/db/schema";
import { strictSsl } from "../lib/db/url";
import { ALL_PERMISSIONS, isPermission } from "../lib/auth/permissions";

const { values } = parseArgs({
  options: {
    name: { type: "string" },
    email: { type: "string" },
    owner: { type: "boolean", default: false },
    permissions: { type: "string", default: "" },
  },
});

// Slow links: give each database address two seconds, not 250 ms.
net.setDefaultAutoSelectFamilyAttemptTimeout(2_000);

const pool = new Pool({
  connectionString: strictSsl(process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL),
});
const db = drizzle({ client: pool, schema, casing: "snake_case" });

async function main() {
  const name = values.name?.trim();
  const email = values.email?.trim().toLowerCase();
  if (!name || !email?.includes("@")) {
    throw new Error('Usage: npm run admin:invite -- --name "Full Name" --email you@example.com [--owner]');
  }
  const permissions = values.permissions.split(",").filter(Boolean);
  const unknown = permissions.filter((p) => !isPermission(p));
  if (unknown.length)
    throw new Error(`Unknown permission ${unknown.join(", ")}. Use: ${ALL_PERMISSIONS.join(", ")}`);

  const [existing] = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
  const user =
    existing ??
    (
      await db.insert(schema.users).values({ name, email, isOwner: values.owner, permissions }).returning()
    )[0];
  if (existing && values.owner && !existing.isOwner) {
    await db.update(schema.users).set({ isOwner: true }).where(eq(schema.users.id, existing.id));
  }
  if (user.status === "disabled") {
    await db.update(schema.users).set({ status: "invited" }).where(eq(schema.users.id, user.id));
  }

  const token = randomBytes(32).toString("base64url");
  await db.insert(schema.invites).values({
    tokenHash: createHash("sha256").update(token).digest("hex"),
    userId: user.id,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  const base = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
  console.log(
    `\nSetup link for ${user.name}${values.owner || user.isOwner ? " (owner)" : ""}, valid for 24 hours:\n`,
  );
  console.log(`${base}/admin/setup/${token}\n`);
}

main()
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());

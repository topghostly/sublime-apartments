import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { can, isPermission, type Access, type Permission } from "./permissions";
import { randomToken, sha256 } from "./tokens";

const COOKIE = "sa_session";
const HOUR = 60 * 60 * 1000;
/**
 * Fixed from sign-in, never extended by use. Passkey sessions last a day: signing in again is
 * one fingerprint or Face ID, so a short session costs little and limits a lost or shared phone.
 * Master-key sessions last two hours.
 */
const LIFETIME = { passkey: 24 * HOUR, masterKey: 2 * HOUR };

export type CurrentUser = Access & {
  /** Null for the developer's master-key session. */
  id: string | null;
  name: string;
  email: string;
  viaMasterKey: boolean;
};

const cookieOptions = (expires: Date) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/admin",
  expires,
});

export async function startSession(userId: string | null) {
  const token = randomToken();
  const expiresAt = new Date(Date.now() + (userId ? LIFETIME.passkey : LIFETIME.masterKey));
  // Expired sessions are already refused; clear them as people sign in so the table stays small.
  await db.delete(schema.sessions).where(sql`${schema.sessions.expiresAt} < now()`);
  await db.insert(schema.sessions).values({ tokenHash: sha256(token), userId, expiresAt });
  if (userId) {
    await db
      .update(schema.users)
      .set({ lastSignInAt: new Date(), status: "active" })
      .where(eq(schema.users.id, userId));
  }
  (await cookies()).set(COOKIE, token, cookieOptions(expiresAt));
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.delete(schema.sessions).where(eq(schema.sessions.tokenHash, sha256(token)));
  jar.delete({ name: COOKIE, path: "/admin" });
}

/** The signed-in person, or null. One lookup per request, shared by the layout and the page. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;

  const [row] = await db
    .select({ session: schema.sessions, user: schema.users })
    .from(schema.sessions)
    .leftJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    // The database's clock, not new Date(): reading the time during a prerender or prefetch is
    // an error under Cache Components, and cookies() no longer guards it when links prefetch.
    .where(and(eq(schema.sessions.tokenHash, sha256(token)), sql`${schema.sessions.expiresAt} > now()`))
    .limit(1);
  if (!row) return null;

  if (!row.session.userId) {
    return {
      id: null,
      name: "Developer",
      email: "Master key",
      isOwner: true,
      permissions: [],
      viaMasterKey: true,
    };
  }
  const u = row.user;
  if (!u || u.status === "disabled") return null;
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    isOwner: u.isOwner,
    permissions: u.permissions.filter(isPermission),
    viaMasterKey: false,
  };
});

/** For admin pages and actions: the signed-in person, or a redirect to sign in. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  return user;
}

/** Signed in and allowed to use this area; otherwise the "no access" page. */
export async function requirePermission(p: Permission): Promise<CurrentUser> {
  const user = await requireUser();
  if (!can(user, p)) redirect(`/admin/no-access?area=${p}`);
  return user;
}

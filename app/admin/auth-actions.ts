"use server";

import { cookies, headers } from "next/headers";
import { and, eq, gt, isNull, lt } from "drizzle-orm";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";
import type {
  AuthenticationResponseJSON,
  PublicKeyCredentialCreationOptionsJSON,
  PublicKeyCredentialRequestOptionsJSON,
  RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { db, schema } from "@/lib/db";
import { deviceName, relyingParty } from "@/lib/auth/relying-party";
import { endSession, getCurrentUser, startSession } from "@/lib/auth/session";
import { randomToken, sha256 } from "@/lib/auth/tokens";

// Passkey sign-in, setup from an invite link, and adding a passkey from the account page.
// Each ceremony is two calls: options (stores a single-use challenge) then verify.

export type CeremonyResult = { ok: true } | { ok: false; message: string };

const CHALLENGE_COOKIE = "sa_challenge";
const FIVE_MINUTES = 5 * 60 * 1000;

async function saveChallenge(challenge: string, extra: { userId?: string; inviteHash?: string } = {}) {
  const id = randomToken();
  const expiresAt = new Date(Date.now() + FIVE_MINUTES);
  // Old challenges are useless; clear them as we go.
  await db.delete(schema.authChallenges).where(lt(schema.authChallenges.expiresAt, new Date()));
  await db.insert(schema.authChallenges).values({ id, challenge, expiresAt, ...extra });
  (await cookies()).set(CHALLENGE_COOKIE, id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    expires: expiresAt,
  });
}

/** Takes the challenge out of the database, so it can never be used twice. */
async function takeChallenge() {
  const jar = await cookies();
  const id = jar.get(CHALLENGE_COOKIE)?.value;
  jar.delete({ name: CHALLENGE_COOKIE, path: "/admin" });
  if (!id) return null;
  const [row] = await db.delete(schema.authChallenges).where(eq(schema.authChallenges.id, id)).returning();
  return row && row.expiresAt > new Date() ? row : null;
}

const EXPIRED: CeremonyResult = {
  ok: false,
  message: "That took too long. Try again.",
};

/* ---------- Sign in ---------- */

export async function signInOptions(): Promise<PublicKeyCredentialRequestOptionsJSON> {
  const { rpID } = await relyingParty();
  // No allowCredentials: the device offers whichever Sublime passkey it holds.
  // "required" makes the device ask for Face ID, a fingerprint or the screen lock. With
  // "preferred" some (Chrome's password manager on Linux) skip it, and the check below fails.
  const options = await generateAuthenticationOptions({ rpID, userVerification: "required" });
  await saveChallenge(options.challenge);
  return options;
}

export async function signInVerify(response: AuthenticationResponseJSON): Promise<CeremonyResult> {
  const challenge = await takeChallenge();
  if (!challenge) return EXPIRED;

  const [found] = await db
    .select({ passkey: schema.passkeys, user: schema.users })
    .from(schema.passkeys)
    .innerJoin(schema.users, eq(schema.users.id, schema.passkeys.userId))
    .where(eq(schema.passkeys.id, response.id))
    .limit(1);
  if (!found) {
    return {
      ok: false,
      message:
        "This passkey isn't registered here. It may have been removed. Ask the owner for a new setup link.",
    };
  }
  if (found.user.status === "disabled") {
    return { ok: false, message: "Your access has been removed. Talk to the owner if this is a mistake." };
  }

  const { rpID, origin } = await relyingParty();
  try {
    const { verified, authenticationInfo } = await verifyAuthenticationResponse({
      response,
      expectedChallenge: challenge.challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      credential: {
        id: found.passkey.id,
        publicKey: found.passkey.publicKey,
        counter: found.passkey.counter,
        transports: found.passkey.transports ?? undefined,
      },
    });
    if (!verified) return { ok: false, message: "That passkey couldn't be checked. Try again." };
    await db
      .update(schema.passkeys)
      .set({ counter: authenticationInfo.newCounter, lastUsedAt: new Date() })
      .where(eq(schema.passkeys.id, found.passkey.id));
  } catch (err) {
    console.error("Passkey sign-in failed:", err);
    return { ok: false, message: "That passkey couldn't be checked. Try again." };
  }

  await startSession(found.user.id);
  return { ok: true };
}

/* ---------- Create a passkey ---------- */

async function registrationOptions(
  user: { id: string; name: string; email: string },
  extra: { inviteHash?: string },
) {
  const { rpID, rpName } = await relyingParty();
  const existing = await db
    .select({ id: schema.passkeys.id, transports: schema.passkeys.transports })
    .from(schema.passkeys)
    .where(eq(schema.passkeys.userId, user.id));
  const options = await generateRegistrationOptions({
    rpName,
    rpID,
    userName: user.email,
    userDisplayName: user.name,
    userID: new TextEncoder().encode(user.id),
    attestationType: "none",
    excludeCredentials: existing.map((p) => ({ id: p.id, transports: p.transports ?? undefined })),
    // A discoverable passkey, so sign-in needs no email.
    authenticatorSelection: { residentKey: "required", userVerification: "required" },
  });
  await saveChallenge(options.challenge, { userId: user.id, ...extra });
  return options;
}

const LINK_USED: CeremonyResult = {
  ok: false,
  message: "This setup link has expired or was already used. Ask for a new one.",
};

/** Thrown inside the transaction when someone else claimed the invite first. */
class InviteTaken extends Error {}

/**
 * Checks and saves a new passkey. The challenge must belong to this ceremony (this person,
 * and this invite or none) before anything is written. With an invite, the invite is claimed
 * in the same transaction as the insert, so a link can only ever create one passkey.
 */
async function savePasskey(
  response: RegistrationResponseJSON,
  expect: { userId: string; inviteHash: string | null },
): Promise<CeremonyResult> {
  const challenge = await takeChallenge();
  if (
    !challenge?.userId ||
    challenge.userId !== expect.userId ||
    (challenge.inviteHash ?? null) !== expect.inviteHash
  ) {
    return EXPIRED;
  }

  const { rpID, origin } = await relyingParty();
  try {
    const { verified, registrationInfo } = await verifyRegistrationResponse({
      response,
      expectedChallenge: challenge.challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
    });
    if (!verified) return { ok: false, message: "Your device didn't confirm the passkey. Try again." };
    const { credential, credentialBackedUp } = registrationInfo;
    const device = deviceName((await headers()).get("user-agent"));

    await db.transaction(async (tx) => {
      if (expect.inviteHash) {
        const claimed = await tx
          .update(schema.invites)
          .set({ usedAt: new Date() })
          .where(
            and(
              eq(schema.invites.tokenHash, expect.inviteHash),
              eq(schema.invites.userId, expect.userId),
              isNull(schema.invites.usedAt),
              gt(schema.invites.expiresAt, new Date()),
            ),
          )
          .returning({ tokenHash: schema.invites.tokenHash });
        if (claimed.length === 0) throw new InviteTaken();
      }
      await tx.insert(schema.passkeys).values({
        id: credential.id,
        userId: expect.userId,
        publicKey: credential.publicKey,
        counter: credential.counter,
        transports: credential.transports ?? null,
        device,
        backedUp: credentialBackedUp,
      });
    });
  } catch (err) {
    if (err instanceof InviteTaken) return LINK_USED;
    console.error("Passkey setup failed:", err);
    return { ok: false, message: "That passkey couldn't be saved. Try again." };
  }
  return { ok: true };
}

/** A usable invite for this token: unused, not expired, person not disabled. */
async function openInvite(token: string) {
  const [row] = await db
    .select({ invite: schema.invites, user: schema.users })
    .from(schema.invites)
    .innerJoin(schema.users, eq(schema.users.id, schema.invites.userId))
    .where(
      and(
        eq(schema.invites.tokenHash, sha256(token)),
        isNull(schema.invites.usedAt),
        gt(schema.invites.expiresAt, new Date()),
      ),
    )
    .limit(1);
  return row && row.user.status !== "disabled" ? row : null;
}

export async function setupOptions(
  token: string,
): Promise<{ ok: true; options: PublicKeyCredentialCreationOptionsJSON } | { ok: false; message: string }> {
  const row = await openInvite(token);
  if (!row) return LINK_USED as { ok: false; message: string };
  return { ok: true, options: await registrationOptions(row.user, { inviteHash: row.invite.tokenHash }) };
}

export async function setupVerify(
  token: string,
  response: RegistrationResponseJSON,
): Promise<CeremonyResult> {
  const row = await openInvite(token);
  if (!row) return LINK_USED;
  const saved = await savePasskey(response, { userId: row.user.id, inviteHash: row.invite.tokenHash });
  if (!saved.ok) return saved;
  await startSession(row.user.id);
  return { ok: true };
}

/** Account page: add a passkey on another device. */
export async function addPasskeyOptions(): Promise<
  { ok: true; options: PublicKeyCredentialCreationOptionsJSON } | { ok: false; message: string }
> {
  const user = await getCurrentUser();
  if (!user?.id) return { ok: false, message: "Sign in with your own passkey first." };
  return { ok: true, options: await registrationOptions({ ...user, id: user.id }, {}) };
}

export async function addPasskeyVerify(response: RegistrationResponseJSON): Promise<CeremonyResult> {
  const user = await getCurrentUser();
  if (!user?.id) return { ok: false, message: "Sign in with your own passkey first." };
  return savePasskey(response, { userId: user.id, inviteHash: null });
}

export async function signOut() {
  await endSession();
}

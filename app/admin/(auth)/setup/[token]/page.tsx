import type { Metadata } from "next";
import { and, eq, isNull, sql } from "drizzle-orm";
import { AuthCard } from "@/components/admin/auth-card";
import { PasskeyButton } from "@/components/admin/passkey-button";
import { Button } from "@/components/ui/button";
import { db, schema } from "@/lib/db";
import { sha256 } from "@/lib/auth/tokens";

export const metadata: Metadata = { title: "Set up your sign-in" };

const steps = [
  "Tap Create passkey below.",
  "Confirm with Face ID, your fingerprint or your screen lock.",
  "That's it. Next time, sign in the same way.",
];

export default async function Setup({ params }: PageProps<"/admin/setup/[token]">) {
  const { token } = await params;
  const [invite] = await db
    .select({ name: schema.users.name, status: schema.users.status })
    .from(schema.invites)
    .innerJoin(schema.users, eq(schema.users.id, schema.invites.userId))
    .where(
      and(
        eq(schema.invites.tokenHash, sha256(token)),
        isNull(schema.invites.usedAt),
        sql`${schema.invites.expiresAt} > now()`,
      ),
    )
    .limit(1);

  if (!invite || invite.status === "disabled") {
    return (
      <AuthCard
        title="This link has expired"
        intro="Setup links work once and only for 24 hours. Ask the owner to make you a new one from the Team page."
      >
        <Button href="/admin/login" variant="outline" className="w-full">
          I already have a passkey
        </Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={`Welcome, ${invite.name.split(" ")[0]}`}
      intro="Create a passkey to sign in to the Sublime admin. It lives on this device, so there's no password to remember."
      foot="This link works once and expires 24 hours after it was made."
    >
      <ol className="mb-8 space-y-3">
        {steps.map((s, i) => (
          <li key={s} className="grid grid-cols-[1.75rem_1fr] text-[0.9375rem] leading-[1.5]">
            <span className="text-muted tabular-nums">{i + 1}</span>
            {s}
          </li>
        ))}
      </ol>
      <PasskeyButton mode={{ kind: "setup", token }} done="/admin">
        Create passkey
      </PasskeyButton>
    </AuthCard>
  );
}

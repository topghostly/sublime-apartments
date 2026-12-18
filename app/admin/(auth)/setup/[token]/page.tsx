import type { Metadata } from "next";
import { AuthCard } from "@/components/admin/auth-card";
import { PasskeyButton } from "@/components/admin/passkey-button";

export const metadata: Metadata = { title: "Set up your sign-in" };

const steps = [
  "Tap Create passkey below.",
  "Confirm with Face ID, your fingerprint or your screen lock.",
  "That's it. Next time, sign in the same way.",
];

export default async function Setup({ params }: PageProps<"/admin/setup/[token]">) {
  // Connected: look up the hashed token; if it's used or older than 24 hours, show "This link has expired".
  await params;
  return (
    <AuthCard
      title="Welcome to the Sublime admin"
      intro="Create a passkey to sign in. It lives on this device, so there's no password to remember."
      foot="This link works once and expires 24 hours after it was sent."
    >
      <ol className="mb-8 space-y-3">
        {steps.map((s, i) => (
          <li key={s} className="grid grid-cols-[1.75rem_1fr] text-[0.9375rem] leading-[1.5]">
            <span className="text-muted tabular-nums">{i + 1}</span>
            {s}
          </li>
        ))}
      </ol>
      <PasskeyButton previewNote="Your device would ask to save a passkey for sublimeapartments.ng, then take you to the dashboard.">
        Create passkey
      </PasskeyButton>
    </AuthCard>
  );
}

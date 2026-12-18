import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/admin/auth-card";
import { PasskeyButton } from "@/components/admin/passkey-button";

export const metadata: Metadata = { title: "Sign in" };

export default function Login() {
  return (
    <AuthCard
      title="Sign in to the admin"
      intro="Use the passkey on your phone or computer. Your device asks for Face ID, your fingerprint or your screen lock."
      foot={
        <>First time? Open the setup link you were sent. Lost your phone? Ask another admin for a new link.</>
      }
    >
      <PasskeyButton
        previewNote="Your device would show your Sublime passkey. Confirm with Face ID, your fingerprint or screen lock, and you're in."
        after={
          <Link
            href="/admin"
            className="text-ink underline decoration-1 underline-offset-4 hover:no-underline"
          >
            Open the preview dashboard
          </Link>
        }
      >
        Sign in with a passkey
      </PasskeyButton>
    </AuthCard>
  );
}

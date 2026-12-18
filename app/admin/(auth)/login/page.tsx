import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/admin/auth-card";
import { PasskeyButton } from "@/components/admin/passkey-button";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Sign in" };

export default async function Login() {
  if (await getCurrentUser()) redirect("/admin");
  return (
    <AuthCard
      title="Sign in to the admin"
      intro="Use the passkey on your phone or computer. Your device asks for Face ID, your fingerprint or your screen lock."
      foot={
        <>First time? Open the setup link you were sent. Lost your phone? Ask the owner for a new link.</>
      }
    >
      <PasskeyButton mode={{ kind: "sign-in" }} done="/admin">
        Sign in with a passkey
      </PasskeyButton>
    </AuthCard>
  );
}

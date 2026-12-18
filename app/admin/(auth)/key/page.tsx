import type { Metadata } from "next";
import { AuthCard } from "@/components/admin/auth-card";
import { MasterKeyForm } from "@/components/admin/master-key-form";

// Unlisted: nothing on the site links here.
export const metadata: Metadata = { title: "Developer access" };

export default function MasterKey() {
  return (
    <AuthCard
      title="Developer access"
      intro="For when passkeys can't be used. Every attempt, right or wrong, alerts the developer on Telegram."
    >
      <MasterKeyForm />
    </AuthCard>
  );
}

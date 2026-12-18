import type { Metadata } from "next";
import { Ban, RotateCcw } from "lucide-react";
import { Initials, PageHead, Panel, StatusPill } from "@/components/admin/ui";
import { InviteForm } from "@/components/admin/invite-form";
import { QuickAction } from "@/components/admin/quick-action";
import { demoTeam, demoUser } from "@/lib/admin/demo";
import { lagosDateTime } from "@/lib/admin/time";
import { requestTime } from "@/lib/admin/now";
import { plural } from "@/lib/format";

export const metadata: Metadata = { title: "Team" };

const statusLabel = { active: "Active", invited: "Invited", disabled: "Disabled" } as const;

export default async function Team() {
  await requestTime();
  return (
    <>
      <PageHead
        title="Team"
        description="People who can sign in to the admin. Everyone signs in with a passkey: Face ID, fingerprint or their screen lock."
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="People" flush className="lg:col-span-2">
          <ul className="divide-y divide-line">
            {demoTeam.map((m) => (
              <li key={m.id} className="px-5 py-5 md:px-6">
                <div className="flex flex-wrap items-start gap-4">
                  <Initials name={m.name} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.9375rem]">
                      {m.name}
                      {m.id === demoUser.id && <span className="text-muted"> (you)</span>}
                    </p>
                    <p className="truncate text-[0.875rem] text-muted">{m.email}</p>
                    <p className="mt-1 text-[0.8125rem] text-muted">
                      {m.status === "invited"
                        ? "Setup link sent, not used yet"
                        : `${plural(m.passkeys.length, "passkey")}${m.lastSignInAt ? `, last signed in ${lagosDateTime(m.lastSignInAt)}` : ""}`}
                    </p>
                  </div>
                  <StatusPill status={statusLabel[m.status]} />
                </div>
                {m.id !== demoUser.id && (
                  <div className="mt-4 flex flex-wrap gap-3 pl-[3.25rem]">
                    <QuickAction
                      label={m.status === "invited" ? "Send a new link" : "Reset passkeys"}
                      icon={<RotateCcw />}
                      done={`${m.name}'s passkeys would be removed and a new setup link made.`}
                    />
                    <QuickAction
                      label="Remove access"
                      icon={<Ban />}
                      tone="danger"
                      confirm={`Remove ${m.name}'s access? They are signed out everywhere.`}
                      done={`${m.name} would be signed out and unable to sign in.`}
                    />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Invite someone">
          <p className="mb-5 text-[0.9375rem] leading-[1.6] text-muted">
            They get a link that works once, for 24 hours. Opening it on their phone lets them create a
            passkey.
          </p>
          <InviteForm />
        </Panel>
      </div>
    </>
  );
}

import type { Metadata } from "next";
import { Ban, Link2, RotateCcw } from "lucide-react";
import { Initials, PageHead, Panel, StatusPill } from "@/components/admin/ui";
import { InviteForm } from "@/components/admin/invite-form";
import { PermissionsForm } from "@/components/admin/permissions-form";
import { QuickAction } from "@/components/admin/quick-action";
import { listTeam, type TeamRow } from "@/lib/data/admin";
import { requirePermission } from "@/lib/auth/session";
import { lagosDateTime } from "@/lib/admin/time";
import { requestTime } from "@/lib/admin/now";
import { plural } from "@/lib/format";

export const metadata: Metadata = { title: "Team" };

const statusLabel = { active: "Active", invited: "Invited", disabled: "Disabled" } as const;

function summary(m: TeamRow): string {
  if (m.status === "disabled") return "Access removed";
  if (m.status === "invited") {
    return m.pendingInvite
      ? "Setup link sent, not used yet"
      : "No setup link yet. Make one and send it to them.";
  }
  const keys = plural(m.passkeys.length, "passkey");
  return m.lastSignInAt ? `${keys}, last signed in ${lagosDateTime(m.lastSignInAt)}` : keys;
}

export default async function Team() {
  const me = await requirePermission("team");
  const [, team] = await Promise.all([requestTime(), listTeam()]);

  return (
    <>
      <PageHead
        title="Team"
        description="Who can sign in, and what each person can do. Tick an area to give someone access; owners can do everything."
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="People" flush className="lg:col-span-2">
          <ul className="divide-y divide-line">
            {team.map((m) => {
              const isMe = m.id === me.id;
              // Owners are managed by owners; nobody changes their own access here.
              const manageable = !isMe && (!m.isOwner || me.isOwner);
              return (
                <li key={m.id} className="px-5 py-5 md:px-6">
                  <div className="flex flex-wrap items-start gap-4">
                    <Initials name={m.name} className={m.status === "disabled" ? "opacity-40" : ""} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[0.9375rem]">
                        {m.name}
                        {isMe && <span className="text-muted"> (you)</span>}
                        {m.isOwner && (
                          <span className="ml-2 rounded-full bg-surface px-2 py-0.5 text-[0.75rem] text-ink/80">
                            Owner
                          </span>
                        )}
                      </p>
                      <p className="truncate text-[0.875rem] text-muted">{m.email}</p>
                      <p className="mt-1 text-[0.8125rem] text-muted">{summary(m)}</p>
                    </div>
                    <StatusPill status={statusLabel[m.status]} />
                  </div>

                  {(m.isOwner || m.status !== "disabled") && (
                    <div className="mt-4 pl-[3.25rem]">
                      {m.isOwner ? (
                        <p className="text-[0.8125rem] text-muted">
                          Can do everything, including managing the team.
                        </p>
                      ) : manageable ? (
                        <PermissionsForm
                          userId={m.id}
                          name={m.name}
                          initial={m.permissions}
                          canGrantTeam={me.isOwner}
                        />
                      ) : null}
                    </div>
                  )}

                  {manageable && (
                    <div className="mt-4 flex flex-wrap gap-3 pl-[3.25rem]">
                      {m.status === "disabled" ? (
                        <QuickAction
                          action="team.link"
                          target={m.id}
                          label="Give access again"
                          icon={<RotateCcw />}
                        />
                      ) : (
                        <>
                          <QuickAction
                            action="team.link"
                            target={m.id}
                            label={
                              m.status === "invited"
                                ? m.pendingInvite
                                  ? "Make a new link"
                                  : "Make a setup link"
                                : "Reset passkeys"
                            }
                            icon={m.status === "invited" ? <Link2 /> : <RotateCcw />}
                            confirm={
                              m.status === "active"
                                ? `Reset ${m.name}'s passkeys? Their devices stop working until they use the new link.`
                                : undefined
                            }
                          />
                          <QuickAction
                            action="team.disable"
                            target={m.id}
                            label="Remove access"
                            icon={<Ban />}
                            tone="danger"
                            confirm={`Remove ${m.name}'s access? They are signed out everywhere.`}
                          />
                        </>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel title="Invite someone">
          <p className="mb-5 text-[0.9375rem] leading-[1.6] text-muted">
            They get a link that works once, for 24 hours. Opening it on their phone lets them create a
            passkey.
          </p>
          <InviteForm canGrantTeam={me.isOwner} />
        </Panel>
      </div>
    </>
  );
}

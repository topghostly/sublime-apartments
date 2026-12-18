import type { Metadata } from "next";
import { Smartphone, Trash2 } from "lucide-react";
import { Details, Empty, PageHead, Panel } from "@/components/admin/ui";
import { PasskeyButton } from "@/components/admin/passkey-button";
import { QuickAction } from "@/components/admin/quick-action";
import { listPasskeys } from "@/lib/data/admin";
import { requireUser } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { requestTime } from "@/lib/admin/now";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Your passkeys" };

export default async function Account() {
  const u = await requireUser();
  const [, passkeys] = await Promise.all([requestTime(), u.id ? listPasskeys(u.id) : []]);
  const access = u.isOwner
    ? "Everything (owner)"
    : u.permissions.map((p) => PERMISSIONS[p].label).join(", ") || "Nothing yet";

  return (
    <>
      <PageHead
        title="Your passkeys"
        description="A passkey is how this device proves it's you, with Face ID, your fingerprint or your screen lock. There is no password to forget or steal."
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Passkeys" flush className="lg:col-span-2">
          {u.viaMasterKey ? (
            <div className="px-5 md:px-6">
              <Empty>You&apos;re signed in with the master key, which has no passkeys of its own.</Empty>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-line">
                {passkeys.map((p) => (
                  <li
                    key={p.id}
                    className="flex flex-wrap items-start justify-between gap-4 px-5 py-4 md:px-6"
                  >
                    <div className="flex items-start gap-3">
                      <Smartphone aria-hidden="true" strokeWidth={1.5} className="mt-0.5 size-5 text-muted" />
                      <div>
                        <p className="text-[0.9375rem]">{p.device}</p>
                        <p className="text-[0.8125rem] text-muted">
                          Added {formatDate(p.addedAt, { year: true })}
                          {p.lastUsedAt ? `, last used ${formatDate(p.lastUsedAt)}` : ""}
                        </p>
                      </div>
                    </div>
                    {passkeys.length > 1 && (
                      <QuickAction
                        action="passkey.remove"
                        target={p.id}
                        label="Remove"
                        icon={<Trash2 />}
                        tone="danger"
                        confirm={`Remove the ${p.device} passkey? That device won't be able to sign in.`}
                      />
                    )}
                  </li>
                ))}
              </ul>
              <div className="border-t border-line p-5 md:p-6">
                <p className="mb-4 text-[0.9375rem] leading-[1.6] text-muted">
                  Add one on each device you use, so losing a phone never locks you out.
                </p>
                <div className="max-w-xs">
                  <PasskeyButton mode={{ kind: "add" }}>Add a passkey on this device</PasskeyButton>
                </div>
              </div>
            </>
          )}
        </Panel>
        <Panel title="You">
          <Details
            rows={[
              { label: "Name", value: u.name },
              { label: "Email", value: u.email },
              { label: "Access", value: access },
            ]}
          />
          <p className="mt-5 text-[0.875rem] leading-[1.6] text-muted">
            Lost every device? Ask the owner for a new setup link from the Team page.
          </p>
        </Panel>
      </div>
    </>
  );
}

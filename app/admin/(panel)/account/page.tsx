import type { Metadata } from "next";
import { Smartphone, Trash2 } from "lucide-react";
import { Details, PageHead, Panel } from "@/components/admin/ui";
import { PasskeyButton } from "@/components/admin/passkey-button";
import { QuickAction } from "@/components/admin/quick-action";
import { demoUser } from "@/lib/admin/demo";
import { requestTime } from "@/lib/admin/now";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Your passkeys" };

export default async function Account() {
  await requestTime();
  const u = demoUser;
  return (
    <>
      <PageHead
        title="Your passkeys"
        description="A passkey is how this device proves it's you, with Face ID, your fingerprint or your screen lock. There is no password to forget or steal."
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Passkeys" flush className="lg:col-span-2">
          <ul className="divide-y divide-line">
            {u.passkeys.map((p) => (
              <li key={p.id} className="flex flex-wrap items-start justify-between gap-4 px-5 py-4 md:px-6">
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
                {u.passkeys.length > 1 && (
                  <QuickAction
                    label="Remove"
                    icon={<Trash2 />}
                    tone="danger"
                    done={`The ${p.device} passkey would stop working.`}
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
              <PasskeyButton previewNote="Your device would ask for Face ID, your fingerprint or your screen lock, then this passkey would appear in the list. Passkeys switch on once the site is on sublimeapartments.ng.">
                Add a passkey on this device
              </PasskeyButton>
            </div>
          </div>
        </Panel>
        <Panel title="You">
          <Details
            rows={[
              { label: "Name", value: u.name },
              { label: "Email", value: u.email },
            ]}
          />
          <p className="mt-5 text-[0.875rem] leading-[1.6] text-muted">
            Lost every device? Ask another admin for a new setup link from the Team page.
          </p>
        </Panel>
      </div>
    </>
  );
}

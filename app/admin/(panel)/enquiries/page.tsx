import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageHead, Panel, StatusPill } from "@/components/admin/ui";
import { listEnquiries } from "@/lib/data/admin";
import { requirePermission } from "@/lib/auth/session";
import { stayLabel } from "@/lib/admin/bookings";
import { lagosDateTime } from "@/lib/admin/time";
import { requestTime } from "@/lib/admin/now";

export const metadata: Metadata = { title: "Enquiries" };

const label = { new: "New", replied: "Replied", closed: "Closed" } as const;

export default async function Enquiries() {
  await requirePermission("enquiries");
  const [, list] = await Promise.all([requestTime(), listEnquiries()]);

  return (
    <>
      <PageHead
        title="Enquiries"
        description="Messages from the contact form. Reply on WhatsApp, then mark them as replied."
      />
      <Panel flush>
        {list.length === 0 ? (
          <div className="px-5 md:px-6">
            <Empty>No enquiries yet. Messages from the contact form appear here.</Empty>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {list.map((e) => (
              <li key={e.id}>
                <Link
                  href={`/admin/enquiries/${e.id}`}
                  className="grid gap-2 px-5 py-4 transition-colors hover:bg-surface md:grid-cols-[14rem_1fr_auto] md:items-baseline md:gap-6 md:px-6"
                >
                  <span className="min-w-0">
                    <span className={`block truncate ${e.status === "new" ? "font-medium" : ""}`}>
                      {e.name}
                    </span>
                    <span className="block text-[0.8125rem] text-muted">{lagosDateTime(e.receivedAt)}</span>
                  </span>
                  <span className="min-w-0 text-[0.9375rem]">
                    {e.checkIn && e.checkOut && (
                      <span className="mr-2 text-muted">
                        {stayLabel(e.checkIn, e.checkOut)}
                        {e.guests ? `, ${e.guests} guests` : ""}.
                      </span>
                    )}
                    <span className="line-clamp-2 text-ink/80 md:line-clamp-1 md:inline">{e.message}</span>
                  </span>
                  <StatusPill status={label[e.status]} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

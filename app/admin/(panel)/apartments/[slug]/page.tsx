import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Archive, ArrowUpRight, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHead, Panel } from "@/components/admin/ui";
import { QuickAction } from "@/components/admin/quick-action";
import { apartmentBookingCounts } from "@/lib/data/admin";
import { plural } from "@/lib/format";
import { ApartmentForm } from "@/components/admin/apartment-form";
import { getApartmentForAdmin, takenSlugs } from "@/lib/data/apartments";
import { requirePermission } from "@/lib/auth/session";
import { FormMessage } from "@/components/admin/form-kit";
import { requestTime } from "@/lib/admin/now";

export const metadata: Metadata = { title: "Edit apartment" };

export default async function EditApartment({ params, searchParams }: PageProps<"/admin/apartments/[slug]">) {
  await requirePermission("apartments");
  const [{ slug }, sp] = await Promise.all([params, searchParams, requestTime()]);
  const a = await getApartmentForAdmin(slug);
  if (!a) notFound();
  const [counts, taken] = await Promise.all([apartmentBookingCounts(a.id!), takenSlugs()]);
  return (
    <>
      <PageHead
        back={{ href: "/admin/apartments", label: "Apartments" }}
        title={a.name}
        description="Changes show on the website as soon as you save."
        actions={
          <Button href={`/apartments/${a.slug}`} variant="outline" size="sm" icon={ArrowUpRight}>
            View on site
          </Button>
        }
      />
      {a.archived && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 bg-surface p-4 md:px-5">
          <p className="text-[0.9375rem]">
            {a.name} is archived: it&apos;s off the website and can&apos;t take bookings.
          </p>
          <QuickAction action="apartment.restore" target={a.id!} label="Restore" />
        </div>
      )}
      {sp.saved && (
        <FormMessage
          className="mb-6"
          state={{
            status: "saved",
            message: a.listed
              ? `${a.name} is saved and showing on the website.`
              : `${a.name} is saved. It stays hidden from the website until you switch it on.`,
          }}
        />
      )}
      <ApartmentForm key={a.id} apartment={a} taken={taken.filter((t) => t.slug !== a.slug)} />

      {!a.archived && (
        <Panel title="Take this apartment down" className="mt-10">
          <p className="max-w-[62ch] text-[0.9375rem] leading-[1.6] text-muted">
            {counts.total === 0
              ? "It has never been booked, so you can delete it for good, photos and all. Or archive it to keep it for later."
              : `Archiving takes it off the website and out of the booking forms. Its ${plural(counts.total, "booking")} and payments stay on record, so it can't be deleted.`}
            {counts.upcoming > 0 &&
              ` It has ${plural(counts.upcoming, "booking")} still to come: cancel or move ${counts.upcoming === 1 ? "it" : "them"} first.`}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <QuickAction
              action="apartment.archive"
              target={a.id!}
              label="Archive"
              icon={<Archive />}
              confirm={`Archive ${a.name}? It comes off the website. You can restore it later.`}
            />
            {counts.total === 0 && (
              <QuickAction
                action="apartment.delete"
                target={a.id!}
                label="Delete for good"
                icon={<Trash2 />}
                tone="danger"
                confirm={`Delete ${a.name} and its photos? This can't be undone.`}
              />
            )}
          </div>
        </Panel>
      )}
    </>
  );
}

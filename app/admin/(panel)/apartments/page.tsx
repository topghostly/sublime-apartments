import type { Metadata } from "next";
import { FadeImage as Image } from "@/components/ui/fade-image";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHead, Panel, StatusPill } from "@/components/admin/ui";
import { LogoMark } from "@/components/logo";
import { getAllApartments, getArchivedApartments } from "@/lib/data/apartments";
import { QuickAction } from "@/components/admin/quick-action";
import { requirePermission } from "@/lib/auth/session";
import { requestTime } from "@/lib/admin/now";
import { naira } from "@/lib/format";

export const metadata: Metadata = { title: "Apartments" };

export default async function ApartmentsAdmin() {
  await requirePermission("apartments");
  const [, apartments, archived] = await Promise.all([
    requestTime(),
    getAllApartments(),
    getArchivedApartments(),
  ]);
  return (
    <>
      <PageHead
        title="Apartments"
        description="Everything guests see about each apartment: photos, prices, rules and the Airbnb calendar link."
        actions={
          <Button href="/admin/apartments/new" icon={Plus} size="sm">
            Add apartment
          </Button>
        }
      />
      <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {apartments.map((a) => (
          <li key={a.slug} className="bg-paper shadow-[inset_0_0_0_1px_var(--color-line)]">
            <Link href={`/admin/apartments/${a.slug}`} className="group block">
              <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                {a.images[0] ? (
                  <Image
                    draggable={false}
                    src={a.images[0].src}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw"
                    className="object-cover transition-transform duration-[1200ms] ease-out-quart group-hover:scale-[1.03]"
                  />
                ) : (
                  <span className="grid h-full place-items-center text-[0.875rem] text-muted">
                    No photos yet
                  </span>
                )}
              </div>
              <div className="p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-[1.125rem] tracking-[-0.01em] group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
                    {a.name}
                  </h2>
                  <StatusPill status={a.listed ? "Listed" : "Hidden"} />
                </div>
                <p className="mt-1 text-[0.9375rem] text-muted">
                  {a.area}, {a.units > 1 && `${a.units} flats, `}
                  {naira(a.pricePerNight)} a night
                </p>
              </div>
            </Link>
            <div className="flex gap-4 border-t border-line px-5 py-3 text-[0.875rem]">
              <Link
                href={`/admin/apartments/${a.slug}`}
                className="underline decoration-1 underline-offset-4 hover:no-underline"
              >
                Edit
              </Link>
              <Link
                href={`/apartments/${a.slug}`}
                className="inline-flex items-center gap-1 text-muted hover:text-ink"
              >
                View on site
                <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
              </Link>
            </div>
          </li>
        ))}
        <li>
          <Link
            href="/admin/apartments/new"
            className="flex h-full min-h-72 flex-col justify-between bg-surface-2/60 p-6 shadow-[inset_0_0_0_1px_var(--color-line)] transition-colors hover:bg-surface-2"
          >
            <div className="flex items-start justify-between">
              <Plus aria-hidden="true" strokeWidth={1.5} className="size-6" />
              <LogoMark className="h-10 w-auto text-ink/15" />
            </div>
            <div>
              <p className="text-[1.125rem]">Add another apartment</p>
              <p className="mt-1 text-[0.875rem] text-muted">
                It stays hidden from the website until you switch it on.
              </p>
            </div>
          </Link>
        </li>
      </ul>

      {archived.length > 0 && (
        <Panel title="Archived" className="mt-10" flush>
          <p className="px-5 pt-1 pb-4 text-[0.9375rem] text-muted md:px-6">
            Off the website and out of the booking forms. Their past bookings stay on record.
          </p>
          <ul className="divide-y divide-line border-t border-line">
            {archived.map((a) => (
              <li
                key={a.slug}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-6"
              >
                <div>
                  <Link
                    href={`/admin/apartments/${a.slug}`}
                    className="underline decoration-1 underline-offset-4 hover:no-underline"
                  >
                    {a.name}
                  </Link>
                  <p className="text-[0.875rem] text-muted">{a.area}</p>
                </div>
                <QuickAction action="apartment.restore" target={a.id!} label="Restore" />
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}

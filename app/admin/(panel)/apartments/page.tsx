import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHead, StatusPill } from "@/components/admin/ui";
import { LogoMark } from "@/components/logo";
import { apartments } from "@/content/apartments";
import { requestTime } from "@/lib/admin/now";
import { naira } from "@/lib/format";

export const metadata: Metadata = { title: "Apartments" };

export default async function ApartmentsAdmin() {
  await requestTime();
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
                <Image
                  src={a.images[0].src}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw"
                  className="object-cover transition-transform duration-[1200ms] ease-out-quart group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-[1.125rem] tracking-[-0.01em] group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
                    {a.name}
                  </h2>
                  <StatusPill status="Listed" />
                </div>
                <p className="mt-1 text-[0.9375rem] text-muted">
                  {a.area}, {naira(a.pricePerNight)} a night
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
    </>
  );
}

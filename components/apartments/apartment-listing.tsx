import Link from "next/link";
import { ArrowUpRight, Check, Images, X } from "lucide-react";
import { FadeImage as Image } from "@/components/ui/fade-image";
import type { Apartment } from "@/content/types";
import { naira, plural } from "@/lib/format";
import { stayFit, type BookingInput, type StayFit } from "@/lib/booking";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { ApartmentFacts } from "./apartment-facts";

// Apartments stacked one per row, each with several photos, as one big link to its page.
// Wide screens: a mosaic of the cover and two more photos beside the details, alternating
// sides. Phones: a strip of photos to swipe, then the details.

const PHONE_PHOTOS = 5;

function Listing({
  apartment: a,
  flip,
  priority,
  stay,
  fit,
}: {
  apartment: Apartment;
  flip: boolean;
  priority: boolean;
  stay?: BookingInput;
  fit: StayFit;
}) {
  const [cover, ...rest] = a.images;
  const side = rest.slice(0, 2);
  const more = a.images.length - 1 - side.length;

  return (
    <Link
      href={`/apartments/${a.slug}${fit?.free ? stayQuery(stay) : fit ? "#availability" : ""}`}
      className="group grid gap-7 outline-offset-8 focus-visible:outline-2 focus-visible:outline-ink md:gap-9 lg:grid-cols-12 lg:items-center lg:gap-12"
    >
      {/* Mosaic, tablets and up */}
      <div
        className={`hidden aspect-[16/10] grid-cols-3 grid-rows-2 gap-2 md:grid lg:col-span-7 ${flip ? "lg:order-2" : ""}`}
      >
        <div className="relative col-span-2 row-span-2 overflow-hidden bg-surface">
          <Image
            draggable={false}
            src={cover.src}
            alt={cover.alt}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 40vw, 66vw"
            className="object-cover transition-transform duration-[1200ms] ease-out-quart group-hover:scale-[1.04]"
          />
        </div>
        {side.map((img, i) => (
          <div key={img.src} className="relative overflow-hidden bg-surface">
            <Image
              draggable={false}
              src={img.src}
              alt={img.alt}
              fill
              sizes="(min-width: 1024px) 20vw, 33vw"
              className="object-cover"
            />
            {i === side.length - 1 && more > 0 && (
              <span className="absolute right-3 bottom-3 flex items-center gap-1.5 bg-paper/95 px-2.5 py-1 text-[0.8125rem]">
                <Images aria-hidden="true" strokeWidth={1.5} className="size-3.5" />+{more} photos
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Swipeable strip, phones. The next photo peeks in to show there is more. */}
      <div className="-mx-5 flex snap-x snap-mandatory [scrollbar-width:none] gap-2 overflow-x-auto px-5 md:hidden">
        {a.images.slice(0, PHONE_PHOTOS).map((img, i) => (
          <div
            key={img.src}
            className="relative aspect-[4/5] w-[84%] shrink-0 snap-center overflow-hidden bg-surface"
          >
            <Image
              draggable={false}
              src={img.src}
              alt={img.alt}
              fill
              priority={priority && i === 0}
              sizes="84vw"
              className="object-cover"
            />
            {i === 0 && (
              <span className="absolute right-3 bottom-3 flex items-center gap-1.5 bg-paper/95 px-2.5 py-1 text-[0.8125rem]">
                <Images aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
                {a.images.length} photos
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Details */}
      <div className={`lg:col-span-5 ${flip ? "lg:order-1" : ""}`}>
        <p className="text-[0.9375rem] text-muted">
          {a.area}, {a.city}
        </p>
        <h3 className="mt-3 text-h1">{a.name}</h3>
        <p className="mt-4 max-w-[40ch] text-[1.0625rem] leading-[1.55] text-ink/75">{a.tagline}</p>
        <ApartmentFacts apartment={a} className="mt-7 border-t border-line pt-5" />
        {fit && (
          <p className={`mt-7 flex items-center gap-2 text-[0.9375rem] ${fit.free ? "" : "text-muted"}`}>
            {fit.free ? (
              <Check aria-hidden="true" strokeWidth={1.75} className="size-4" />
            ) : (
              <X aria-hidden="true" strokeWidth={1.5} className="size-4" />
            )}
            {fit.free ? "Free for your dates" : fit.reason}
          </p>
        )}
        <div
          className={`${fit ? "mt-4" : "mt-8"} flex flex-wrap items-center justify-between gap-x-6 gap-y-5`}
        >
          {fit?.free ? (
            <p>
              <span className="text-[1.5rem] font-medium tracking-[-0.015em] tabular-nums">
                {naira(fit.quote.total)}
              </span>
              <span className="text-[0.9375rem] text-muted">
                {" "}
                for {plural(fit.quote.nights, "night")}
                {fit.quote.cleaningFee > 0 && ", cleaning included"}
              </span>
            </p>
          ) : (
            <p>
              <span className="text-[1.5rem] font-medium tracking-[-0.015em] tabular-nums">
                {naira(a.pricePerNight)}
              </span>
              <span className="text-[0.9375rem] text-muted"> a night</span>
            </p>
          )}
          {/* Looks like the site's button; the whole row is the link. */}
          <span className="inline-flex h-12 items-stretch bg-ink text-paper transition-colors group-hover:bg-[#1c1c1c] max-md:w-full">
            <span className="flex flex-1 items-center px-5 text-base">
              {fit?.free ? "Book these dates" : "View the apartment"}
            </span>
            <span className="flex w-12 items-center justify-center bg-paper/12">
              <ArrowUpRight
                aria-hidden="true"
                strokeWidth={1.5}
                className="size-[1.125rem] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}

/** Carries searched dates on to the apartment page, so its booking card starts filled in. */
function stayQuery(stay?: BookingInput) {
  if (!stay?.checkIn || !stay.checkOut) return "";
  const q = new URLSearchParams({
    checkIn: stay.checkIn,
    checkOut: stay.checkOut,
    guests: String(stay.guests),
  });
  return `?${q.toString()}#book`;
}

export function ApartmentListings({
  apartments,
  stay,
  priorityFirst = false,
  className = "",
}: {
  apartments: Apartment[];
  /** Searched dates and guests: each apartment then says whether it is free, and free ones lead. */
  stay?: BookingInput;
  /** Load the first apartment's photos straight away: for a list near the top of the page. */
  priorityFirst?: boolean;
  className?: string;
}) {
  const rows = apartments.map((a) => ({ a, fit: stay ? stayFit(a, stay) : null }));
  if (stay) rows.sort((x, y) => Number(y.fit?.free ?? true) - Number(x.fit?.free ?? true));

  return (
    <div className={className}>
      <ul className="space-y-20 md:space-y-28">
        {rows.map(({ a, fit }, i) => (
          <li key={a.slug}>
            <Listing
              apartment={a}
              flip={i % 2 === 1}
              priority={priorityFirst && i === 0}
              stay={stay}
              fit={fit}
            />
          </li>
        ))}
      </ul>
      <div className="mt-16 max-w-[52ch] border-t border-line pt-6 text-[0.9375rem] text-muted md:mt-20">
        Not sure which suits you?{" "}
        <WhatsAppButton
          look="link"
          icon={false}
          side="top"
          className="inline text-ink underline decoration-1 underline-offset-4 hover:no-underline"
        >
          Message us on WhatsApp
        </WhatsAppButton>{" "}
        with who is coming and for how long, and we will help you choose.
      </div>
    </div>
  );
}

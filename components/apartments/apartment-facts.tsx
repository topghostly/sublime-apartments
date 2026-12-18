import { Bath, BedDouble, Ruler, Users } from "lucide-react";
import type { Apartment } from "@/content/types";
import { plural } from "@/lib/format";

type Facts = Pick<Apartment, "bedrooms" | "bathrooms" | "maxGuests" | "sizeSqm">;

/** Bedrooms, bathrooms, guests and size, each with an icon. */
export function ApartmentFacts({ apartment, className = "" }: { apartment: Facts; className?: string }) {
  const items = [
    { icon: BedDouble, label: apartment.bedrooms ? plural(apartment.bedrooms, "bedroom") : "Studio" },
    { icon: Bath, label: plural(apartment.bathrooms, "bathroom") },
    { icon: Users, label: `Up to ${apartment.maxGuests} guests` },
    ...(apartment.sizeSqm ? [{ icon: Ruler, label: `${apartment.sizeSqm} m²` }] : []),
  ];
  return (
    <ul className={`flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem] ${className}`}>
      {items.map(({ icon: Icon, label }) => (
        <li key={label} className="flex items-center gap-2">
          <Icon aria-hidden="true" strokeWidth={1.5} className="size-[1.125rem] text-muted" />
          {label}
        </li>
      ))}
    </ul>
  );
}

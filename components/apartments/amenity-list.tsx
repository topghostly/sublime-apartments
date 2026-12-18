import type { Amenity } from "@/content/types";
import { amenityIcons } from "./amenity-icon";

export function AmenityList({ amenities, columns = 2 }: { amenities: Amenity[]; columns?: 2 | 3 }) {
  return (
    <ul
      className={`grid border-t border-line sm:grid-cols-2 ${columns === 3 ? "lg:grid-cols-3" : ""} sm:gap-x-8`}
    >
      {amenities.map((a) => {
        const Icon = amenityIcons[a.icon];
        return (
          <li key={a.label} className="flex items-center gap-4 border-b border-line py-4">
            <Icon aria-hidden="true" strokeWidth={1.5} className="size-5 shrink-0" />
            <span className="text-[0.9375rem]">{a.label}</span>
          </li>
        );
      })}
    </ul>
  );
}

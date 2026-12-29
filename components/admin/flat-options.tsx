import { addDays, flatHeld } from "@/lib/admin/bookings";
import type { FlatTaken } from "@/lib/availability";

/**
 * The flats for a <select>, free ones first. The rest sit in their own group, greyed out, each
 * saying what holds it: "Flat 2, occupied until Sat 2 Jan". Goes by the stay's nights, or by
 * tonight until the dates are picked.
 */
export function FlatOptions({
  flats,
  stay,
  today,
}: {
  flats: FlatTaken[];
  stay?: { from: string; to: string };
  today: string;
}) {
  const { from, to } = stay ?? { from: today, to: addDays(today, 1) };
  const all = flats.map((f) => ({ ...f, held: flatHeld(f, from, to, today) }));
  const free = all.filter((f) => !f.held);
  const held = all.filter((f) => f.held);
  return (
    <>
      {free.length > 0 && (
        <optgroup label={stay ? "Free for these nights" : "Free tonight"}>
          {free.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </optgroup>
      )}
      {held.length > 0 && (
        <optgroup label={stay ? "Not free for these nights" : "Not free tonight"}>
          {held.map((f) => (
            <option key={f.id} value={f.id} disabled>
              {f.name}, {f.held}
            </option>
          ))}
        </optgroup>
      )}
    </>
  );
}

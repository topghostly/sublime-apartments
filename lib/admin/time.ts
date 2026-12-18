const LAGOS = "Africa/Lagos";

const parts = (now: Date, opts: Intl.DateTimeFormatOptions) =>
  Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: LAGOS, ...opts })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );

/** Today's calendar date in Lagos, `yyyy-mm-dd`. Servers run on UTC, guests and hosts don't. */
export function lagosToday(now: Date): string {
  const p = parts(now, { year: "numeric", month: "2-digit", day: "2-digit" });
  return `${p.year}-${p.month}-${p.day}`;
}

export function lagosGreeting(now: Date): string {
  const hour = Number(parts(now, { hour: "2-digit", hourCycle: "h23" }).hour);
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

/** `"2026-12-18T08:14:00Z"` → `"18 Dec, 9:14am"` in Lagos time. */
export function lagosDateTime(iso: string): string {
  const p = parts(new Date(iso), {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hourCycle: "h12",
  });
  return `${p.day} ${p.month}, ${p.hour}:${p.minute}${p.dayPeriod.toLowerCase().replace(/\./g, "")}`;
}

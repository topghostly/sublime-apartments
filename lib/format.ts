const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** `85000` → `"₦85,000"`. */
export function naira(n: number): string {
  return "₦" + Math.round(n).toLocaleString("en-NG");
}

/** Days since epoch for an ISO calendar date, or NaN if it is not a real date. */
export function dayNumber(iso: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return NaN;
  const [y, mo, d] = [+m[1], +m[2], +m[3]];
  const t = Date.UTC(y, mo - 1, d);
  const back = new Date(t);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return NaN;
  return t / 86_400_000;
}

/** A calendar `Date` (local midnight) → `yyyy-mm-dd`, for date-picker values. */
export function toIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** `yyyy-mm-dd` → local-midnight `Date`, for date-picker values. */
export function fromIso(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** `"2026-12-19"` → `"Sat 19 Dec"`, or with `year` → `"Sat 19 Dec 2026"`. */
export function formatDate(iso: string, opts: { year?: boolean } = {}): string {
  const n = dayNumber(iso);
  if (Number.isNaN(n)) return iso;
  const d = new Date(n * 86_400_000);
  const base = `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
  return opts.year ? `${base} ${d.getUTCFullYear()}` : base;
}

export function plural(n: number, one: string, many = one + "s"): string {
  return `${n} ${n === 1 ? one : many}`;
}

const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** `"2026-12-10"` → `"10 Dec 2026"`, for post bylines. */
export function postDate(iso: string): string {
  return formatDate(iso, { year: true }).replace(/^\w+ /, "");
}

/** `"2026-12"` → `"December 2026"`, for "Updated" stamps. */
export function monthYear(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTHS_LONG[m - 1]} ${y}`;
}

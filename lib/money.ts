// Money is stored and calculated in kobo (₦1 = 100 kobo), always as whole numbers. People type
// and read naira; these are the only places the two meet.

/** Naira to kobo, for amounts written in code: `kobo(150_000)` is ₦150,000. */
export const kobo = (naira: number): number => Math.round(naira * 100);

/** `15000000` → `"₦150,000"`; `15000050` → `"₦150,000.50"`. Kobo only show when there are some. */
export function naira(amount: number): string {
  const whole = amount % 100 === 0;
  return (
    (amount < 0 ? "-₦" : "₦") +
    (Math.abs(amount) / 100).toLocaleString("en-NG", {
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: 2,
    })
  );
}

/**
 * What someone typed in naira, as kobo: "150000", "150,000", "₦150,000.50" and "1,200.5" all
 * work. Null when it isn't an amount. Read digit by digit, never through floating point.
 */
export function parseNaira(input: string): number | null {
  const clean = input.replace(/[₦,\s]/g, "");
  const m = /^(\d{1,13})(?:\.(\d{1,2}))?$/.exec(clean);
  if (!m) return null;
  return Number(m[1]) * 100 + Number((m[2] ?? "").padEnd(2, "0"));
}

/** Kobo as a naira form value: `15000000` → `"150000"`, `15000050` → `"150000.50"`. */
export function nairaInput(amount: number): string {
  const n = Math.floor(amount / 100);
  const k = amount % 100;
  return k ? `${n}.${String(k).padStart(2, "0")}` : String(n);
}

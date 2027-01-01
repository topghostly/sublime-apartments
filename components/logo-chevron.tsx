// The first logo: stacked roofs in one colour. The site now uses the client's own logo
// (components/logo.tsx). This one is kept in case it is wanted again; its icon is at
// public/brand/logo-chevron.svg.

type LogoProps = {
  className?: string;
  /** Hide the wordmark and show only the chevron mark. */
  markOnly?: boolean;
};

/** Path data for the chevron mark, top roof first. */
export const CHEVRON_PATHS = [
  "M0 52 70 0l70 52v22L70 22 0 74z",
  "M0 72 70 34l70 38v22L70 56 0 94z",
  "M0 95 70 68l70 27v22L70 90 0 117z",
  "M0 120 70 102l70 18v20L70 122 0 140z",
  "M0 144 70 134l70 10v16L70 150 0 160z",
  "M0 172 70 165l70 7-70 8z",
  "M0 194 70 192l70 2-70 2z",
] as const;

/** The chevron mark: stacked roofs that flatten into a single line. */
export function ChevronMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 198" fill="currentColor" aria-hidden="true" className={className}>
      {CHEVRON_PATHS.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

export function ChevronLogo({ className = "", markOnly = false }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <ChevronMark className="h-7 w-auto shrink-0" />
      {!markOnly && (
        <span className="text-[1.0625rem] leading-none tracking-[-0.01em] whitespace-nowrap">
          <span className="font-medium">Sublime</span>{" "}
          <span className="font-light opacity-70">Apartments</span>
        </span>
      )}
    </span>
  );
}

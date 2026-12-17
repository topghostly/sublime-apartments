type LogoProps = {
  className?: string;
  /** Hide the wordmark and show only the chevron mark. */
  markOnly?: boolean;
};

/** The chevron mark: stacked roofs that flatten into a single line. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 140 198"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M0 52 70 0l70 52v22L70 22 0 74z" />
      <path d="M0 72 70 34l70 38v22L70 56 0 94z" />
      <path d="M0 95 70 68l70 27v22L70 90 0 117z" />
      <path d="M0 120 70 102l70 18v20L70 122 0 140z" />
      <path d="M0 144 70 134l70 10v16L70 150 0 160z" />
      <path d="M0 172 70 165l70 7-70 8z" />
      <path d="M0 194 70 192l70 2-70 2z" />
    </svg>
  );
}

export function Logo({ className = "", markOnly = false }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className="h-7 w-auto shrink-0" />
      {!markOnly && (
        <span className="flex flex-col leading-none">
          <span className="text-[1.0625rem] font-medium tracking-[-0.01em]">Sublime</span>
          <span className="mt-0.5 text-[0.6875rem] tracking-[0.02em] opacity-70">Apartments</span>
        </span>
      )}
    </span>
  );
}

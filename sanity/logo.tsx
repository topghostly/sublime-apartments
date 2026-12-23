// The Sublime mark for the editor's top bar. Same paths as components/logo.tsx.
const MARK_PATHS = [
  "M0 52 70 0l70 52v22L70 22 0 74z",
  "M0 72 70 34l70 38v22L70 56 0 94z",
  "M0 95 70 68l70 27v22L70 90 0 117z",
  "M0 120 70 102l70 18v20L70 122 0 140z",
  "M0 144 70 134l70 10v16L70 150 0 160z",
  "M0 172 70 165l70 7-70 8z",
  "M0 194 70 192l70 2-70 2z",
];

export function SublimeMark() {
  return (
    <svg viewBox="-29 0 198 198" fill="currentColor" aria-hidden="true" width="1em" height="1em">
      {MARK_PATHS.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

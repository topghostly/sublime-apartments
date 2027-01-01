import { useId, type CSSProperties } from "react";
import type { LogoSet } from "./logo";
import { APARTMENTS, FLOORS, PIN, PLACE, ROOFS, SUBLIME, WINDOWS } from "./logo-real-paths";

// The real logo: the client's own, in his red and blue, as stamped on his photos.
// To put it back across the whole site, change the import in components/logo.tsx.

type LogoProps = {
  className?: string;
  /** `color` for white backgrounds; `light` turns the blue parts white, for photos and black. */
  tone?: "color" | "light";
  /** Show the "Oba Ile." line under the name. Too small to read below about 80px tall. */
  location?: boolean;
};

const down = (y1: number, y2: number) => ({
  gradientUnits: "userSpaceOnUse" as const,
  x1: 0,
  x2: 0,
  y1,
  y2,
});

/** Red roofs, a blue tower, the name, and the red bar. */
function Logo({ className = "", tone = "color", location = false }: LogoProps) {
  const id = useId();
  const fill = (name: string) => `url(#${id}${name})`;
  const light = tone === "light";
  const blue = (
    <>
      {/* Both versions are drawn so the header can fade from one to the other. */}
      <g className={`transition-opacity duration-500 ${light ? "opacity-0" : ""}`}>
        <path fill={fill("tower")} d={FLOORS.join("") + WINDOWS} />
        <path fill={fill("name")} d={SUBLIME} />
        {location && <path d={PLACE} />}
      </g>
      <path
        fill="#fff"
        d={FLOORS.join("") + WINDOWS + SUBLIME + (location ? PLACE : "")}
        className={`transition-opacity duration-500 ${light ? "" : "opacity-0"}`}
      />
    </>
  );

  return (
    <svg viewBox={`0 0 1141 ${location ? 687 : 598}`} aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={`${id}roof`} {...down(150, 330)}>
          <stop stopColor="#f2041a" />
          <stop offset="1" stopColor="#d50812" />
        </linearGradient>
        <linearGradient id={`${id}tower`} {...down(0, 330)}>
          <stop stopColor="#0058c2" />
          <stop offset="1" stopColor="#003fa6" />
        </linearGradient>
        <linearGradient id={`${id}name`} {...down(349, 490)}>
          <stop stopColor="#005cc4" />
          <stop offset="1" stopColor="#002585" />
        </linearGradient>
        <linearGradient id={`${id}bar`} {...down(503, 596)}>
          <stop stopColor="#f0041b" />
          <stop offset="1" stopColor="#cc000c" />
        </linearGradient>
      </defs>
      <path fill={fill("roof")} d={ROOFS} />
      {blue}
      <rect fill={fill("bar")} x="29.5" y="503" width="1077" height="92.5" rx="46.25" />
      <path fill="#fff" d={APARTMENTS} />
      {location && (
        <>
          <path fill="#f0041b" fillRule="evenodd" d={PIN} />
          <rect fill="#ea0a1e" x="0" y="647.8" width="297" height="9.5" rx="4.75" />
          <rect fill="#ea0a1e" x="789" y="647.8" width="339" height="9.5" rx="4.75" />
        </>
      )}
    </svg>
  );
}

/** Just the roofs and tower, in the current text colour. */
function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="50 0 1020 330" fill="currentColor" aria-hidden="true" className={className}>
      <path d={ROOFS + FLOORS.join("") + WINDOWS} />
    </svg>
  );
}

const after = (delay: number) => ({ "--delay": `${delay}s` }) as CSSProperties;

/** The roofs go up, the tower builds floor by floor, then the name and the red bar rise in. */
function Intro() {
  return (
    <svg viewBox="0 0 1141 598" className="h-auto w-52 overflow-visible md:w-64">
      <path className="intro-part" style={after(0.1)} fill="#e3061a" d={ROOFS} />
      <path className="intro-part" style={after(0.3)} fill="#004cb4" d={WINDOWS} />
      {FLOORS.map((d, i) => (
        <path
          key={d}
          className="intro-part"
          style={after(0.4 + (FLOORS.length - 1 - i) * 0.06)}
          fill="#004cb4"
          d={d}
        />
      ))}
      <path className="intro-part" style={after(0.75)} fill="#003c9f" d={SUBLIME} />
      <g className="intro-part" style={after(0.95)}>
        <rect fill="#dc0315" x="29.5" y="503" width="1077" height="92.5" rx="46.25" />
        <path fill="#fff" d={APARTMENTS} />
      </g>
    </svg>
  );
}

export const logo: LogoSet = {
  name: "real",
  Header: ({ light }) => <Logo tone={light ? "light" : "color"} className="h-12 w-auto" />,
  Footer: () => <Logo tone="light" location className="h-32 w-auto" />,
  Card: () => <Logo className="h-14 w-auto" />,
  Admin: () => (
    <span className="flex items-center gap-3">
      <Logo className="h-10 w-auto" />
      <span className="text-[1rem] leading-none tracking-[-0.01em] text-muted">Admin</span>
    </span>
  ),
  Mark,
  Intro,
};

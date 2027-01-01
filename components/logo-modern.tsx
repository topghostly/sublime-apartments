import { useId, type CSSProperties } from "react";
import type { LogoSet } from "./logo";
import {
  ABOVE_ROOFS,
  ABOVE_SLOPES,
  APARTMENTS,
  BAR,
  FLOORS,
  GABLES,
  GROUND,
  HEIGHT,
  MIDDLE,
  SLOPES,
  SUBLIME,
  WIDTH,
  WINDOWS,
} from "./logo-modern-paths";

// The modern logo: the client's roofs, tower and name redrawn in one colour with clean angles,
// set in the site's own typeface. It takes the text colour, so it is black on white and white
// on photos. The bar under the name has the same shape as the site's buttons.

const PICTURE = [...GABLES, ...SLOPES, MIDDLE, ...FLOORS, ...WINDOWS].join("");

/** Just the roofs and tower. */
function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${WIDTH} ${GROUND}`} fill="currentColor" aria-hidden="true" className={className}>
      <path d={PICTURE} />
    </svg>
  );
}

/** The full logo, one part above the other. `on` is the colour behind it, for the bar's letters. */
function Stacked({ className, on }: { className: string; on: "paper" | "ink" }) {
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} fill="currentColor" aria-hidden="true" className={className}>
      <path d={PICTURE + SUBLIME.join("")} />
      <rect y={BAR.y} width={WIDTH} height={BAR.height} rx="2" />
      <path d={APARTMENTS} className={on === "ink" ? "fill-ink" : "fill-paper"} />
    </svg>
  );
}

/** The picture with words beside it, standing on the same line. */
function Beside({ mark, second }: { mark: string; second: string }) {
  return (
    <span className="flex items-baseline gap-2.5 text-[1rem] leading-none tracking-[-0.01em] whitespace-nowrap md:gap-3 md:text-[1.0625rem]">
      <Mark className={mark} />
      <span>
        <span className="font-medium">Sublime</span> <span className="font-light opacity-80">{second}</span>
      </span>
    </span>
  );
}

const after = (delay: number) => ({ "--delay": `${delay}s` }) as CSSProperties;

/**
 * The roofs come up out of the ground, the middle gable and the tower rise behind them floor by
 * floor, the windows light up, then the name and the bar arrive. The clip paths are what hides
 * each part until it is due.
 */
function Intro() {
  const id = useId();
  const behind = (name: string) => `url(#${id}${name})`;
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} fill="currentColor" className="h-auto w-52 md:w-64">
      <defs>
        <clipPath id={`${id}ground`}>
          <rect width={WIDTH} height={GROUND} />
        </clipPath>
        <clipPath id={`${id}slopes`}>
          <path d={ABOVE_SLOPES} />
        </clipPath>
        <clipPath id={`${id}roofs`}>
          <path d={ABOVE_ROOFS} />
        </clipPath>
        <clipPath id={`${id}name`}>
          <rect y={GROUND + 4} width={WIDTH} height={BAR.y - GROUND - 6} />
        </clipPath>
      </defs>
      <g clipPath={behind("ground")}>
        <path className="intro-rise" style={after(0.1)} d={GABLES[0]} />
        <path className="intro-rise" style={after(0.2)} d={GABLES[1]} />
        <path className="intro-rise" style={after(0.3)} d={SLOPES[0]} />
        <path className="intro-rise" style={after(0.36)} d={SLOPES[1]} />
      </g>
      <g clipPath={behind("slopes")}>
        <path className="intro-rise" style={after(0.5)} d={MIDDLE} />
      </g>
      <g clipPath={behind("roofs")}>
        {FLOORS.map((d, i) => (
          <path key={d} className="intro-floor" style={after(0.6 + (FLOORS.length - 1 - i) * 0.08)} d={d} />
        ))}
      </g>
      {[0, 2, 1].map((w, i) => (
        <path key={w} className="intro-light" style={after(0.95 + i * 0.1)} d={WINDOWS[w]} />
      ))}
      <g clipPath={behind("name")}>
        {SUBLIME.map((d, i) => (
          <path key={d} className="intro-letter" style={after(0.8 + i * 0.045)} d={d} />
        ))}
      </g>
      {/* The letters are white on white until the bar slides in under them. */}
      <rect className="intro-bar" style={after(1.1)} y={BAR.y} width={WIDTH} height={BAR.height} rx="2" />
      <path className="fill-paper" d={APARTMENTS} />
    </svg>
  );
}

export const logo: LogoSet = {
  name: "modern",
  // Lifted so the name shares a baseline with the menu beside it.
  Header: () => (
    <span className="block md:-translate-y-1.5">
      <Beside mark="h-[22px] w-auto md:h-[26px]" second="Apartments" />
    </span>
  ),
  Footer: () => <Stacked on="ink" className="h-28 w-auto" />,
  Card: () => <Stacked on="paper" className="h-16 w-auto" />,
  Admin: () => <Beside mark="h-[22px] w-auto" second="Admin" />,
  Mark,
  Intro,
};

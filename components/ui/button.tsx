import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "light" | "outline";
type Size = "sm" | "md" | "lg";

type BaseProps = {
  variant?: Variant;
  size?: Size;
  /** Optional trailing icon; it sits in its own square and nudges on hover. */
  icon?: LucideIcon;
  className?: string;
  children: ReactNode;
};

type LinkButtonProps = BaseProps & { href: string; target?: string; "aria-label"?: string };
type NativeButtonProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & { href?: undefined };

export type ButtonProps = LinkButtonProps | NativeButtonProps;

const variants: Record<Variant, { root: string; icon: string }> = {
  primary: {
    root: "bg-ink text-paper hover:bg-[#1c1c1c]",
    icon: "bg-paper/12",
  },
  light: {
    root: "bg-paper text-ink hover:bg-[#ededeb]",
    icon: "bg-ink/6",
  },
  outline: {
    root: "bg-transparent text-ink shadow-[inset_0_0_0_1px_var(--color-line)] hover:shadow-[inset_0_0_0_1px_var(--color-ink)]",
    icon: "bg-ink/5",
  },
};

const sizes: Record<Size, { root: string; label: string; icon: string; glyph: string }> = {
  sm: { root: "h-10 text-[0.9375rem]", label: "px-4", icon: "size-10", glyph: "size-4" },
  md: { root: "h-12 text-base", label: "px-5", icon: "size-12", glyph: "size-[1.125rem]" },
  lg: { root: "h-14 text-[1.0625rem]", label: "px-7", icon: "size-14", glyph: "size-5" },
};

/**
 * The site's one button. Label rolls up on hover, presses down on click,
 * and an optional icon gets its own square on the right.
 */
export function Button(props: ButtonProps) {
  const { variant = "primary", size = "md", icon: Icon, className = "", children } = props;
  const v = variants[variant];
  const s = sizes[size];

  const root = [
    "group/btn relative inline-flex shrink-0 select-none items-stretch overflow-hidden rounded-[2px] font-medium tracking-[0.01em]",
    "transition-[background-color,box-shadow,transform] duration-300 ease-out-quart active:scale-[0.98]",
    "disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40",
    v.root,
    s.root,
    className,
  ].join(" ");

  const inner = (
    <>
      <span className={`flex flex-1 items-center justify-center ${s.label}`}>
        <span className="relative block overflow-hidden leading-[1.25]">
          <span className="block transition-transform duration-500 ease-out-quart group-hover/btn:-translate-y-full">
            {children}
          </span>
          <span
            aria-hidden="true"
            className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-out-quart group-hover/btn:translate-y-0"
          >
            {children}
          </span>
        </span>
      </span>
      {Icon && (
        <span className={`relative grid shrink-0 place-items-center overflow-hidden ${v.icon} ${s.icon}`}>
          <Icon
            aria-hidden="true"
            strokeWidth={1.5}
            className={`${s.glyph} transition-transform duration-500 ease-out-quart group-hover/btn:translate-x-[140%] group-hover/btn:-translate-y-[140%]`}
          />
          <Icon
            aria-hidden="true"
            strokeWidth={1.5}
            className={`${s.glyph} absolute -translate-x-[140%] translate-y-[140%] transition-transform duration-500 ease-out-quart group-hover/btn:translate-x-0 group-hover/btn:translate-y-0`}
          />
        </span>
      )}
    </>
  );

  if (props.href !== undefined) {
    const external = /^(https?:|mailto:|tel:)/.test(props.href);
    if (external) {
      return (
        <a
          href={props.href}
          className={root}
          aria-label={props["aria-label"]}
          target={props.target ?? (props.href.startsWith("http") ? "_blank" : undefined)}
          rel={props.href.startsWith("http") ? "noopener noreferrer" : undefined}
        >
          {inner}
        </a>
      );
    }
    return (
      <Link href={props.href} className={root} aria-label={props["aria-label"]}>
        {inner}
      </Link>
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { variant: _v, size: _s, icon: _i, className: _c, children: _ch, href: _h, ...rest } = props;
  return (
    <button type="button" {...rest} className={root}>
      {inner}
    </button>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

export function PageHead({
  title,
  description,
  actions,
  back,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="mb-8 md:mb-10">
      {back && (
        <Link
          href={back.href}
          className="mb-5 inline-flex items-center gap-2 text-[0.875rem] text-muted hover:text-ink"
        >
          <ArrowLeft aria-hidden="true" strokeWidth={1.5} className="size-4" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div>
          <h1 className="text-[1.75rem] leading-[1.15] tracking-[-0.02em] md:text-[2.125rem]">{title}</h1>
          {description && (
            <p className="mt-2 max-w-[60ch] text-[0.9375rem] leading-[1.55] text-muted">{description}</p>
          )}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}

export function Panel({
  title,
  action,
  children,
  className = "",
  flush = false,
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  /** No inner padding, for tables and lists that run edge to edge. */
  flush?: boolean;
}) {
  return (
    <section className={`bg-paper shadow-[inset_0_0_0_1px_var(--color-line)] ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 md:px-6">
          <h2 className="text-[1.0625rem] font-medium tracking-[-0.01em]">{title}</h2>
          {action}
        </div>
      )}
      <div className={flush ? "" : "p-5 md:p-6"}>{children}</div>
    </section>
  );
}

const tones = {
  ok: "text-ok",
  warn: "text-warn",
  bad: "text-bad",
  ink: "text-ink",
  muted: "text-muted",
} as const;

export type Tone = keyof typeof tones;

const toneFor: Record<string, Tone> = {
  Confirmed: "ok",
  "In the apartment": "ink",
  "Awaiting payment": "warn",
  "Deposit paid": "warn",
  "Hold expired": "bad",
  Completed: "muted",
  Cancelled: "bad",
  New: "warn",
  Replied: "ok",
  Closed: "muted",
  Active: "ok",
  Invited: "warn",
  Disabled: "muted",
  Listed: "ok",
  Hidden: "muted",
  Archived: "muted",
  Published: "ok",
  Draft: "muted",
  "Unpublished changes": "warn",
};

/** A status in words with a coloured dot. The word carries the meaning; colour only helps scanning. */
export function StatusPill({ status }: { status: string }) {
  const tone = toneFor[status] ?? "muted";
  return (
    <span className="inline-flex max-w-full items-center gap-2 text-[0.875rem] whitespace-nowrap">
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full bg-current ${tones[tone]}`} />
      <span className="truncate">{status}</span>
    </span>
  );
}

export function Initials({ name, className = "" }: { name: string; className?: string }) {
  const letters = name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={`grid size-9 shrink-0 place-items-center rounded-full bg-ink text-[0.8125rem] font-medium text-paper ${className}`}
    >
      {letters}
    </span>
  );
}

/** Label and value rows, for booking and enquiry details. */
export function Details({ rows }: { rows: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="divide-y divide-line">
      {rows.map((r) => (
        <div
          key={r.label}
          className="grid grid-cols-[minmax(7rem,40%)_1fr] gap-4 py-3 text-[0.9375rem] first:pt-0 last:pb-0"
        >
          <dt className="text-muted">{r.label}</dt>
          <dd className="min-w-0 break-words">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="py-6 text-[0.9375rem] text-muted">{children}</p>;
}

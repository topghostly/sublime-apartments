import type { ReactNode } from "react";

// Loading placeholders for the admin. Each one is built from the same panels, grids and
// spacing as its page, so nothing jumps when the real content arrives. The shimmer comes
// from `.skeleton` in globals.css and stops for people who reduce motion.

/** One grey shape. Width and height come from the class. */
export function Bone({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`skeleton block rounded-[2px] ${className}`} />;
}

/** Wraps a skeleton so screen readers hear "Loading" once, not every shape. */
export function Loading({ label = "Loading", children }: { label?: string; children: ReactNode }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{label}…</span>
      {children}
    </div>
  );
}

function Head({ back = false, actions = 0 }: { back?: boolean; actions?: number }) {
  return (
    <div className="mb-8 md:mb-10">
      {back && <Bone className="mb-5 h-4 w-24" />}
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div className="w-full max-w-md">
          <Bone className="h-8 w-3/5 md:h-9" />
          <Bone className="mt-3 h-4 w-11/12" />
        </div>
        {actions > 0 && (
          <div className="flex gap-2">
            {Array.from({ length: actions }, (_, i) => (
              <Bone key={i} className="h-9 w-28" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Box({
  title = true,
  className = "",
  children,
}: {
  title?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`bg-paper shadow-[inset_0_0_0_1px_var(--color-line)] ${className}`}>
      {title && (
        <div className="flex items-center justify-between border-b border-line px-5 py-4 md:px-6">
          <Bone className="h-5 w-32" />
          <Bone className="h-4 w-16" />
        </div>
      )}
      {children}
    </section>
  );
}

/** Text widths vary row to row so a list reads as a list, not a grid of bars. */
const widths = ["w-3/5", "w-2/5", "w-1/2", "w-2/3", "w-[45%]", "w-[55%]"];

function Rows({
  count,
  lead = "none",
  pill = false,
}: {
  count: number;
  lead?: "date" | "avatar" | "none";
  pill?: boolean;
}) {
  return (
    <ul className="divide-y divide-line">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="flex items-center gap-4 px-5 py-4 md:px-6">
          {lead === "date" && (
            <span className="grid w-[3.25rem] shrink-0 justify-items-center gap-1.5">
              <Bone className="h-6 w-7" />
              <Bone className="h-3 w-8" />
            </span>
          )}
          {lead === "avatar" && <Bone className="size-9 shrink-0 rounded-full" />}
          <span className="min-w-0 flex-1 space-y-2">
            <Bone className={`h-4 ${widths[i % widths.length]}`} />
            <Bone className={`h-3.5 ${widths[(i + 2) % widths.length]}`} />
          </span>
          {pill && <Bone className="hidden h-4 w-20 rounded-full sm:block" />}
        </li>
      ))}
    </ul>
  );
}

function DetailRows({ count }: { count: number }) {
  return (
    <div className="space-y-4 p-5 md:p-6">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center justify-between gap-6">
          <Bone className="h-3.5 w-24" />
          <Bone className={`h-4 ${["w-40", "w-28", "w-36", "w-20", "w-32"][i % 5]}`} />
        </div>
      ))}
    </div>
  );
}

function Tiles({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-px overflow-hidden bg-line shadow-[inset_0_0_0_1px_var(--color-line)] sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="bg-paper p-5 md:p-6">
          <Bone className="h-3.5 w-28" />
          <Bone className="mt-4 h-7 w-24" />
          <Bone className="mt-3 h-3.5 w-36" />
        </div>
      ))}
    </div>
  );
}

/* ---------- Pages ---------- */

export function OverviewSkeleton() {
  return (
    <Loading label="Loading the overview">
      <Head />
      <Tiles />
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Box className="lg:col-span-2">
          <Rows count={5} lead="date" pill />
        </Box>
        <Box>
          <Rows count={3} />
        </Box>
      </div>
    </Loading>
  );
}

/** Neutral fallback: a heading and a list, close to most admin pages. */
export function PageSkeleton() {
  return (
    <Loading>
      <Head />
      <Box>
        <Rows count={5} />
      </Box>
    </Loading>
  );
}

export function BookingsSkeleton() {
  return (
    <Loading label="Loading bookings">
      <Head />
      <div className="mb-5 flex gap-1">
        {["w-24", "w-14", "w-24", "w-10"].map((w) => (
          <Bone key={w} className={`h-9 ${w}`} />
        ))}
      </div>
      <Box title={false}>
        <div className="hidden grid-cols-[2fr_1.4fr_1fr_1fr_1fr] gap-4 border-b border-line px-6 py-3.5 md:grid">
          {["w-12", "w-10", "w-10", "w-12", "ml-auto w-10"].map((w, i) => (
            <Bone key={i} className={`h-3 ${w}`} />
          ))}
        </div>
        <ul className="divide-y divide-line">
          {Array.from({ length: 6 }, (_, i) => (
            <li
              key={i}
              className="grid grid-cols-[1fr_auto] items-center gap-4 px-5 py-4 md:grid-cols-[2fr_1.4fr_1fr_1fr_1fr] md:px-6"
            >
              <span className="space-y-2">
                <Bone className={`h-4 ${widths[i % widths.length]}`} />
                <Bone className="h-3.5 w-2/3" />
              </span>
              <span className="hidden space-y-2 md:block">
                <Bone className="h-4 w-24" />
                <Bone className="h-3.5 w-20" />
              </span>
              <Bone className="hidden h-4 w-16 md:block" />
              <Bone className="hidden h-4 w-20 rounded-full md:block" />
              <Bone className="ml-auto h-4 w-20" />
            </li>
          ))}
        </ul>
      </Box>
    </Loading>
  );
}

export function DetailSkeleton() {
  return (
    <Loading>
      <Head back actions={2} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Box>
            <DetailRows count={5} />
          </Box>
          <Box>
            <DetailRows count={4} />
          </Box>
        </div>
        <div className="space-y-6">
          <Box>
            <DetailRows count={3} />
          </Box>
          <Box>
            <div className="flex gap-3 p-5 md:p-6">
              <Bone className="h-10 w-32" />
              <Bone className="h-10 w-28" />
            </div>
          </Box>
        </div>
      </div>
    </Loading>
  );
}

export function EnquiriesSkeleton() {
  return (
    <Loading label="Loading enquiries">
      <Head />
      <Box title={false}>
        <ul className="divide-y divide-line">
          {Array.from({ length: 5 }, (_, i) => (
            <li key={i} className="space-y-2.5 px-5 py-5 md:px-6">
              <span className="flex items-center justify-between gap-4">
                <Bone className={`h-4 ${["w-36", "w-28", "w-40", "w-32", "w-24"][i]}`} />
                <Bone className="h-3.5 w-24" />
              </span>
              <Bone className="h-3.5 w-full" />
              <Bone className={`h-3.5 ${widths[i % widths.length]}`} />
            </li>
          ))}
        </ul>
      </Box>
    </Loading>
  );
}

function Month({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <div className="mb-5 flex items-center justify-between">
        <Bone className="h-5 w-32" />
        <span className="flex gap-2">
          <Bone className="size-8" />
          <Bone className="size-8" />
        </span>
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: 7 }, (_, i) => (
          <Bone key={`d${i}`} className="mx-auto mb-1 h-3 w-5" />
        ))}
        {Array.from({ length: 35 }, (_, i) => (
          <Bone key={i} className="skeleton-soft aspect-square w-full" />
        ))}
      </div>
    </div>
  );
}

export function CalendarSkeleton() {
  return (
    <Loading label="Loading the calendar">
      <Head />
      <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
        <div className="bg-paper p-5 shadow-[inset_0_0_0_1px_var(--color-line)] md:p-6">
          <div className="grid gap-10 lg:grid-cols-2">
            <Month />
            <Month className="hidden lg:block" />
          </div>
          <div className="mt-6 flex flex-wrap gap-5">
            {["w-56", "w-36", "w-20"].map((w) => (
              <span key={w} className="flex items-center gap-2">
                <Bone className="size-3" />
                <Bone className={`h-3.5 ${w}`} />
              </span>
            ))}
          </div>
        </div>
        <Box>
          <div className="space-y-5 p-5 md:p-6">
            <Bone className="h-4 w-4/5" />
            <Bone className="h-11 w-full" />
            <Bone className="h-11 w-full" />
            <Bone className="h-10 w-32" />
          </div>
        </Box>
      </div>
      <Box className="mt-6">
        <Rows count={2} />
      </Box>
    </Loading>
  );
}

export function ApartmentsSkeleton() {
  return (
    <Loading label="Loading apartments">
      <Head actions={1} />
      <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 2 }, (_, i) => (
          <li key={i} className="bg-paper shadow-[inset_0_0_0_1px_var(--color-line)]">
            <Bone className="aspect-[4/3] w-full rounded-none" />
            <div className="space-y-2.5 p-5">
              <span className="flex items-center justify-between gap-4">
                <Bone className="h-5 w-36" />
                <Bone className="h-4 w-14 rounded-full" />
              </span>
              <Bone className="h-4 w-48" />
            </div>
            <div className="flex gap-4 border-t border-line px-5 py-3.5">
              <Bone className="h-3.5 w-8" />
              <Bone className="h-3.5 w-20" />
            </div>
          </li>
        ))}
      </ul>
    </Loading>
  );
}

export function FormSkeleton() {
  return (
    <Loading label="Loading the form">
      <Head back actions={1} />
      <div className="bg-paper p-5 shadow-[inset_0_0_0_1px_var(--color-line)] md:p-8">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="grid gap-6 border-t border-line py-8 first:border-t-0 first:pt-0 lg:grid-cols-[15rem_1fr] lg:gap-10"
          >
            <div className="space-y-2.5">
              <Bone className="h-5 w-28" />
              <Bone className="h-3.5 w-48" />
              <Bone className="h-3.5 w-36" />
            </div>
            {i === 1 ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 3 }, (_, j) => (
                  <Bone key={j} className="aspect-[4/3] w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-5">
                {Array.from({ length: i === 0 ? 3 : 2 }, (_, j) => (
                  <div key={j} className="space-y-2">
                    <Bone className="h-3.5 w-24" />
                    <Bone className="h-12 w-full" />
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </Loading>
  );
}

export function TeamSkeleton() {
  return (
    <Loading label="Loading the team">
      <Head />
      <div className="grid gap-6 lg:grid-cols-3">
        <Box className="lg:col-span-2">
          <ul className="divide-y divide-line">
            {Array.from({ length: 3 }, (_, i) => (
              <li key={i} className="px-5 py-5 md:px-6">
                <div className="flex items-start gap-4">
                  <Bone className="size-9 shrink-0 rounded-full" />
                  <span className="flex-1 space-y-2">
                    <Bone className={`h-4 ${["w-40", "w-32", "w-44"][i]}`} />
                    <Bone className="h-3.5 w-52 max-w-full" />
                    <Bone className="h-3 w-36" />
                  </span>
                  <Bone className="h-4 w-16 rounded-full" />
                </div>
                <div className="mt-4 flex flex-wrap gap-2 pl-[3.25rem]">
                  {["w-24", "w-20", "w-28"].map((w) => (
                    <Bone key={w} className={`h-7 ${w} rounded-full`} />
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </Box>
        <Box>
          <div className="space-y-5 p-5 md:p-6">
            <Bone className="h-3.5 w-full" />
            <Bone className="h-3.5 w-3/4" />
            {Array.from({ length: 2 }, (_, i) => (
              <div key={i} className="space-y-2">
                <Bone className="h-3.5 w-16" />
                <Bone className="h-12 w-full" />
              </div>
            ))}
            <Bone className="h-10 w-40" />
          </div>
        </Box>
      </div>
    </Loading>
  );
}

export function AccountSkeleton() {
  return (
    <Loading label="Loading your passkeys">
      <Head />
      <div className="grid gap-6 lg:grid-cols-3">
        <Box className="lg:col-span-2">
          <Rows count={2} lead="avatar" />
          <div className="space-y-4 border-t border-line p-5 md:p-6">
            <Bone className="h-3.5 w-80 max-w-full" />
            <Bone className="h-11 w-64" />
          </div>
        </Box>
        <Box>
          <DetailRows count={2} />
        </Box>
      </div>
    </Loading>
  );
}

/** First load of any admin screen: sidebar, top bar and the overview's shape. */
export function PanelSkeleton() {
  return (
    <div className="lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line bg-paper px-4 py-6 lg:flex">
        <div className="flex items-center gap-2.5 px-3">
          <Bone className="h-6 w-5" />
          <Bone className="h-4 w-28" />
        </div>
        <div className="mt-10 flex-1 space-y-1.5 px-3">
          {["w-24", "w-20", "w-24", "w-20", "w-24", "w-12", "w-14"].map((w, i) => (
            <span key={i} className="flex h-10 items-center gap-3">
              <Bone className="size-[1.125rem]" />
              <Bone className={`h-3.5 ${w}`} />
            </span>
          ))}
        </div>
        <div className="flex items-center gap-3 border-t border-line px-3 pt-5">
          <Bone className="size-9 rounded-full" />
          <span className="space-y-2">
            <Bone className="h-3.5 w-24" />
            <Bone className="h-3 w-20" />
          </span>
        </div>
      </aside>
      <div className="flex h-16 items-center justify-between border-b border-line bg-paper px-5 lg:hidden">
        <Bone className="h-6 w-32" />
        <Bone className="size-8" />
      </div>
      <main className="mx-auto w-full max-w-[1200px] px-5 py-8 md:px-8 md:py-10">
        <OverviewSkeleton />
      </main>
    </div>
  );
}

export function PostEditorSkeleton() {
  return (
    <Loading label="Opening the post">
      <div className="-mx-5 -mt-8 md:-mx-8 md:-mt-10">
        <div className="flex h-15 items-center gap-3 border-b border-line bg-paper px-3 md:px-6">
          <Bone className="h-5 w-24" />
          <Bone className="ml-auto h-10 w-10" />
          <Bone className="h-10 w-28" />
        </div>
        <div className="px-5 pt-8 md:px-8 md:pt-10 lg:grid lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-10 xl:gap-14">
          <div className="space-y-9">
            <Bone className="h-12 w-4/5" />
            <div className="space-y-3">
              <Bone className="h-4 w-20" />
              <Bone className="h-20 w-full" />
            </div>
            <Bone className="aspect-[16/9] w-full" />
            <Bone className="h-96 w-full" />
          </div>
          <div className="mt-12 space-y-6 lg:mt-0">
            <Bone className="h-60 w-full" />
            <Bone className="h-40 w-full" />
          </div>
        </div>
      </div>
    </Loading>
  );
}

export function PostHistorySkeleton() {
  return (
    <Loading label="Loading the versions">
      <Head back />
      <div className="lg:grid lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-10 xl:gap-14">
        <div className="bg-paper shadow-[inset_0_0_0_1px_var(--color-line)]">
          <div className="border-b border-line bg-surface px-5 py-2.5">
            <Bone className="h-3.5 w-16" />
          </div>
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="space-y-2 border-b border-line px-5 py-4 last:border-0">
              <Bone className="h-4 w-24" />
              <Bone className="h-3.5 w-40" />
            </div>
          ))}
        </div>
        <div className="hidden space-y-6 lg:block">
          <div className="flex items-start justify-between border-b border-line pb-5">
            <div className="space-y-2">
              <Bone className="h-5 w-52" />
              <Bone className="h-4 w-32" />
            </div>
            <Bone className="h-10 w-44" />
          </div>
          <Bone className="h-4 w-3/4" />
          <Bone className="mx-auto h-[36rem] w-full max-w-[390px]" />
        </div>
      </div>
    </Loading>
  );
}

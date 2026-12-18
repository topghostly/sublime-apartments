import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/logo";

export function AuthCard({
  title,
  intro,
  children,
  foot,
}: {
  title: string;
  intro: ReactNode;
  children: ReactNode;
  foot?: ReactNode;
}) {
  return (
    <div className="w-full max-w-[26rem]">
      <div className="bg-paper p-7 shadow-[inset_0_0_0_1px_var(--color-line)] md:p-9">
        <Link href="/" aria-label="Sublime Apartments website" className="inline-block">
          <LogoMark className="h-9 w-auto" />
        </Link>
        <h1 className="mt-8 text-[1.625rem] leading-[1.2] tracking-[-0.02em]">{title}</h1>
        <div className="mt-3 text-[0.9375rem] leading-[1.6] text-muted">{intro}</div>
        <div className="mt-8">{children}</div>
      </div>
      {foot && <div className="mt-5 px-1 text-[0.875rem] leading-[1.6] text-muted">{foot}</div>}
    </div>
  );
}

/** Shown in place of an auth card while it loads. */
export function AuthCardSkeleton() {
  return (
    <div className="w-full max-w-[26rem]" role="status" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <div className="bg-paper p-7 shadow-[inset_0_0_0_1px_var(--color-line)] md:p-9">
        <span aria-hidden="true" className="skeleton block h-9 w-8 rounded-[2px]" />
        <span aria-hidden="true" className="skeleton mt-8 block h-7 w-4/5 rounded-[2px]" />
        <span aria-hidden="true" className="skeleton mt-4 block h-4 w-full rounded-[2px]" />
        <span aria-hidden="true" className="skeleton mt-2 block h-4 w-3/5 rounded-[2px]" />
        <span aria-hidden="true" className="skeleton mt-8 block h-12 w-full rounded-[2px]" />
      </div>
    </div>
  );
}

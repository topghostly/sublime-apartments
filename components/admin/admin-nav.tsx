"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  CalendarCheck,
  Inbox,
  LayoutGrid,
  LogOut,
  PenLine,
  Users,
  type LucideIcon,
} from "lucide-react";
import { LogoMark } from "@/components/logo";
import { MenuIcon } from "@/components/site-header";
import { signOut } from "@/app/admin/auth-actions";
import { can, type Access, type Permission } from "@/lib/auth/permissions";
import { Initials } from "./ui";

type Item = { href: string; label: string; icon: LucideIcon; count?: number; need?: Permission };

export type NavCounts = { enquiries: number; awaiting: number };
export type NavUser = Access & { name: string; viaMasterKey: boolean };

/** Only the areas this person may open. */
const items = (c: NavCounts, access: Access): Item[] =>
  (
    [
      { href: "/admin", label: "Overview", icon: LayoutGrid },
      {
        href: "/admin/bookings",
        label: "Bookings",
        icon: CalendarCheck,
        count: c.awaiting,
        need: "bookings",
      },
      { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, count: c.enquiries, need: "enquiries" },
      { href: "/admin/calendar", label: "Calendar", icon: CalendarDays, need: "bookings" },
      { href: "/admin/apartments", label: "Apartments", icon: Building2, need: "apartments" },
      { href: "/admin/blog", label: "Blog", icon: PenLine, need: "blog" },
      { href: "/admin/team", label: "Team", icon: Users, need: "team" },
    ] satisfies Item[]
  ).filter((i) => !i.need || can(access, i.need));

function useActive() {
  const pathname = usePathname();
  return (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
}

function NavList({
  counts,
  access,
  onNavigate,
  large = false,
}: {
  counts: NavCounts;
  access: Access;
  onNavigate?: () => void;
  large?: boolean;
}) {
  const isActive = useActive();
  return (
    <ul className={large ? "divide-y divide-line border-y border-line" : "space-y-0.5"}>
      {items(counts, access).map(({ href, label, icon: Icon, count }) => (
        <li key={href}>
          <Link
            href={href}
            onClick={onNavigate}
            aria-current={isActive(href) ? "page" : undefined}
            className={
              large
                ? "flex items-center gap-4 py-4 text-[1.375rem] font-light tracking-[-0.02em] aria-[current=page]:font-normal"
                : "flex h-10 items-center gap-3 rounded-[2px] px-3 text-[0.9375rem] text-ink/70 transition-colors hover:bg-surface hover:text-ink aria-[current=page]:bg-surface aria-[current=page]:text-ink"
            }
          >
            <Icon
              aria-hidden="true"
              strokeWidth={1.5}
              className={large ? "size-5 text-muted" : "size-[1.125rem]"}
            />
            <span className="flex-1">{label}</span>
            {!!count && (
              <span className="min-w-6 rounded-full bg-ink px-1.5 text-center text-[0.75rem] leading-6 text-paper">
                {count}
                <span className="sr-only"> need attention</span>
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-2.5 rounded-[2px]">
      <LogoMark className="h-6 w-auto" />
      <span className="text-[1rem] leading-none tracking-[-0.01em]">
        <span className="font-medium">Sublime</span> <span className="font-light text-muted">Admin</span>
      </span>
    </Link>
  );
}

function Footer({ user, onNavigate }: { user: NavUser; onNavigate?: () => void }) {
  const router = useRouter();
  const [leaving, startLeaving] = useTransition();
  const leave = () =>
    startLeaving(async () => {
      await signOut();
      router.replace("/admin/login");
    });
  return (
    <div className="space-y-1 border-t border-line pt-4">
      <Link
        href="/"
        className="flex h-10 items-center gap-3 rounded-[2px] px-3 text-[0.9375rem] text-ink/70 hover:bg-surface hover:text-ink"
      >
        <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-[1.125rem]" />
        View the website
      </Link>
      <Link
        href="/admin/account"
        onClick={onNavigate}
        className="flex items-center gap-3 rounded-[2px] p-3 hover:bg-surface"
      >
        <Initials name={user.name} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[0.9375rem]">{user.name}</span>
          <span className="block truncate text-[0.8125rem] text-muted">
            {user.viaMasterKey ? "Signed in with the master key" : "Your passkeys"}
          </span>
        </span>
      </Link>
      <button
        type="button"
        onClick={leave}
        disabled={leaving}
        className="flex h-10 w-full items-center gap-3 rounded-[2px] px-3 text-left text-[0.9375rem] text-ink/70 hover:bg-surface hover:text-ink disabled:opacity-60"
      >
        <LogOut aria-hidden="true" strokeWidth={1.5} className="size-[1.125rem]" />
        {leaving ? "Signing out…" : "Sign out"}
      </button>
    </div>
  );
}

export function AdminNav({ counts, user }: { counts: NavCounts; user: NavUser }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line bg-paper px-4 py-6 lg:flex">
        <div className="px-3">
          <Brand />
        </div>
        <nav aria-label="Admin" className="mt-10 flex-1">
          <NavList counts={counts} access={user} />
        </nav>
        <Footer user={user} />
      </aside>

      {/* Phone and tablet bar */}
      <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-line bg-paper/95 px-5 backdrop-blur-md lg:hidden">
        <Brand />
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="admin-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="grid size-10 place-items-center rounded-[2px]"
        >
          <MenuIcon open={open} />
        </button>
      </div>
      <div
        id="admin-menu"
        inert={!open}
        className={[
          "fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto bg-paper px-5 pt-4 pb-8 lg:hidden",
          "transition-[clip-path,visibility] ease-in-out-quart",
          open
            ? "visible duration-500 [clip-path:inset(0_0_0_0)]"
            : "invisible duration-300 [clip-path:inset(0_0_100%_0)]",
        ].join(" ")}
      >
        <nav aria-label="Admin">
          <NavList counts={counts} access={user} large onNavigate={() => setOpen(false)} />
        </nav>
        <div className="mt-8">
          <Footer user={user} onNavigate={() => setOpen(false)} />
        </div>
      </div>
    </>
  );
}

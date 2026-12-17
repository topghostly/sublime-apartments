"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { nav, site } from "@/content/site";

/** Reads the pathname for active links. Wrap in <Suspense> (Cache Components). */
export function SiteHeaderWithPath() {
  const pathname = usePathname();
  return <SiteHeader pathname={pathname} />;
}

export function SiteHeader({ pathname }: { pathname?: string }) {
  const [overHero, setOverHero] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Over the home hero the bar is transparent with white text.
  useEffect(() => {
    const check = () => {
      const hero = document.querySelector<HTMLElement>("[data-hero]");
      setOverHero(!!hero && hero.getBoundingClientRect().bottom > 72);
      setScrolled(window.scrollY > 8);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [pathname]);

  // Lock page scroll while the menu is open. Links close it on tap.
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const dark = overHero && !open;
  const isActive = (href: string) => pathname === href || pathname?.startsWith(href + "/");

  return (
    <>
    <header
      className={[
        "fixed inset-x-0 top-0 z-50 transition-[background-color,color,box-shadow] duration-500 ease-out-quart",
        dark
          ? "bg-transparent text-paper"
          : "bg-paper/90 text-ink backdrop-blur-md",
        !dark && scrolled ? "shadow-[0_1px_0_var(--color-line)]" : "",
      ].join(" ")}
    >
      <Container className="flex h-[72px] items-center justify-between gap-6">
        <Link href="/" aria-label="Sublime Apartments, home" className="rounded-[2px]">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={[
                "relative rounded-[2px] px-3.5 py-2 text-[0.9375rem] transition-opacity duration-300",
                "after:absolute after:inset-x-3.5 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-500 after:ease-out-quart",
                "hover:after:scale-x-100 aria-[current=page]:after:scale-x-100",
              ].join(" ")}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden md:block">
            <Button href="/apartments/the-residence" size="sm" variant={dark ? "light" : "primary"}>
              Book a stay
            </Button>
          </div>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-10 place-items-center rounded-[2px] md:hidden"
          >
            {open ? <X strokeWidth={1.5} className="size-6" /> : <Menu strokeWidth={1.5} className="size-6" />}
          </button>
        </div>
      </Container>
    </header>

      {/* Mobile menu. Outside <header>: its backdrop blur would trap a fixed child. */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-[72px] z-50 overflow-y-auto bg-paper text-ink md:hidden"
      >
        <Container className="flex min-h-full flex-col justify-between pb-8 pt-6">
          <nav aria-label="Mobile">
            <ul className="divide-y divide-line border-y border-line">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between py-5 text-[2rem] font-light tracking-[-0.03em]"
                  >
                    {item.label}
                    <ArrowUpRight strokeWidth={1.25} className="size-6 text-muted" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-10 space-y-6">
            <Button href="/apartments/the-residence" size="lg" className="w-full">
              Book a stay
            </Button>
            <div className="text-[0.9375rem] text-muted">
              <p>{site.area}</p>
              <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="text-ink">
                {site.phone}
              </a>
            </div>
          </div>
        </Container>
      </div>
    </>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Logo, LogoMark } from "@/components/logo";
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
          dark ? "bg-transparent text-paper" : "bg-paper/90 text-ink backdrop-blur-md",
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
              <MenuIcon open={open} />
            </button>
          </div>
        </Container>
      </header>

      {/* Mobile menu. Outside <header>: its backdrop blur would trap a fixed child.
          Opening wipes the panel down, then the links rise in one after another.
          Closing runs faster with no stagger. `inert` keeps it out of reach when closed. */}
      <div
        id="mobile-menu"
        inert={!open}
        className={[
          "fixed inset-x-0 top-[72px] bottom-0 z-50 overflow-y-auto bg-paper text-ink md:hidden",
          "transition-[clip-path,visibility] ease-in-out-quart",
          open
            ? "visible duration-700 [clip-path:inset(0_0_0_0)]"
            : "invisible duration-500 [clip-path:inset(0_0_100%_0)]",
        ].join(" ")}
      >
        <Container className="flex min-h-full flex-col justify-between pt-6 pb-8">
          <nav aria-label="Mobile">
            <ul className="border-b border-line">
              {nav.map((item, i) => (
                <li
                  key={item.href}
                  className={[
                    "relative before:absolute before:inset-x-0 before:top-0 before:h-px before:origin-left before:bg-line",
                    "before:transition-transform before:ease-out-quart",
                    open ? "before:scale-x-100 before:duration-1000" : "before:scale-x-0 before:duration-300",
                  ].join(" ")}
                  style={{ ["--i" as string]: i }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className="group flex items-center justify-between overflow-hidden py-5 text-[2rem] font-light tracking-[-0.03em]"
                  >
                    <span
                      className={[
                        "flex w-full items-center justify-between transition-[translate,opacity] ease-out-quart",
                        open
                          ? "translate-y-0 opacity-100 [transition-delay:calc(180ms+var(--i)*70ms)] duration-700"
                          : "translate-y-full opacity-0 duration-300",
                      ].join(" ")}
                    >
                      <span className="group-aria-[current=page]:underline group-aria-[current=page]:decoration-1 group-aria-[current=page]:underline-offset-[0.2em]">
                        {item.label}
                      </span>
                      <ArrowUpRight
                        strokeWidth={1.25}
                        className="size-6 text-muted transition-transform duration-300 ease-out-quart group-active:translate-x-1 group-active:-translate-y-1"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div
            className={[
              "mt-10 space-y-6 transition-[translate,opacity] ease-out-quart",
              open
                ? "translate-y-0 opacity-100 delay-[520ms] duration-700"
                : "translate-y-4 opacity-0 duration-200",
            ].join(" ")}
          >
            <Button href="/apartments/the-residence" size="lg" className="w-full">
              Book a stay
            </Button>
            <div className="flex items-end justify-between gap-6">
              <div className="text-[0.9375rem] text-muted">
                <p>{site.area}</p>
                <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="text-ink">
                  {site.phone}
                </a>
              </div>
              <LogoMark className="h-10 w-auto text-ink/15" />
            </div>
          </div>
        </Container>
      </div>
    </>
  );
}

/**
 * Two bars that slide together, then turn into an X. Closing plays it in reverse:
 * the bars straighten first, then part. Each bar has an outer span for the slide
 * and an inner span for the turn so the two steps can run one after the other.
 */
export function MenuIcon({ open }: { open: boolean }) {
  const slide =
    "absolute inset-x-0 top-[calc(50%-0.75px)] transition-transform duration-300 ease-in-out-quart";
  const turn =
    "block h-[1.5px] w-full rounded-full bg-current transition-transform duration-300 ease-in-out-quart";
  return (
    <span aria-hidden="true" className="relative block h-4 w-[22px]">
      <span
        className={[slide, open ? "translate-y-0" : "-translate-y-[3.5px]", open ? "" : "delay-200"].join(
          " ",
        )}
      >
        <span className={[turn, open ? "rotate-45 delay-200" : "rotate-0"].join(" ")} />
      </span>
      <span
        className={[slide, open ? "translate-y-0" : "translate-y-[3.5px]", open ? "" : "delay-200"].join(" ")}
      >
        <span className={[turn, open ? "-rotate-45 delay-200" : "rotate-0"].join(" ")} />
      </span>
    </span>
  );
}

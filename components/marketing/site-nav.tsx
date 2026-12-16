"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, ShoppingBag, X } from "lucide-react";
import { SurpixyMark } from "./surpixy-mark";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/boxes", label: "Boxes", prefetch: true },
  { href: "/how-it-works", label: "How it works", prefetch: false },
  { href: "/guarantee", label: "Guarantee", prefetch: false },
] as const;

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 bg-porcelain transition-colors duration-150",
        scrolled || menuOpen ? "border-b border-hairline" : "border-b border-transparent"
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between px-5 md:px-8 lg:px-12">
        <Link
          href="/"
          aria-label="Surpixy home"
          className="inline-flex min-h-[44px] items-center rounded-[10px]"
          onClick={() => setMenuOpen(false)}
        >
          <SurpixyMark size={26} />
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              prefetch={item.prefetch}
              className="inline-flex min-h-[44px] items-center text-body text-ink transition-colors duration-150 hover:text-harbor"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Cart, 0 items"
            title="Cart opens February 1"
            className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-[999px] px-2.5 text-ink transition-colors duration-150 hover:bg-mist"
          >
            <ShoppingBag className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            <span className="text-small tabular-nums text-slate">0</span>
          </button>

          <button
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[999px] text-ink transition-colors duration-150 hover:bg-mist md:hidden"
          >
            {menuOpen ? (
              <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-hairline bg-porcelain px-5 py-4 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  prefetch={item.prefetch}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-[10px] px-2 text-body text-ink transition-colors duration-150 hover:bg-mist hover:text-harbor"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}

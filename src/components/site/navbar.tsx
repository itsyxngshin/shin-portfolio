"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

interface NavbarProps {
  monogram: string;
  availabilityText: string;
  isAvailable: boolean;
}

const navLinks = [
  { href: "/#about", label: "About & Services" },
  { href: "/#showcase", label: "Showcase" },
  { href: "/blog", label: "Blog" },
  { href: "/features", label: "Features" },
  { href: "/#contact", label: "Contact" },
];

export function Navbar({
  monogram,
  availabilityText,
  isAvailable,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-3 z-50 mx-auto w-full max-w-6xl px-3 sm:top-4 sm:px-6">
      <nav className="glass-panel rounded-xl px-4 py-2.5 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          {/* Brand Monogram */}
          <Link
            href="/"
            className="flex items-center gap-2 font-sans text-lg font-extrabold tracking-tight text-ink"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-purple font-mono text-xs font-bold text-white shadow-sm">
              {monogram.slice(0, 2)}
            </span>
            <span>
              {monogram}
              <span className="text-goldenrod">.</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <ul className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => {
              const isActive =
                link.href !== "/" &&
                !link.href.startsWith("/#") &&
                pathname.startsWith(link.href);

              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`rounded-lg px-3.5 py-2 text-sm font-bold transition-colors ${
                      isActive
                        ? "bg-brand-purple/12 text-brand-purple"
                        : "text-ink-muted hover:bg-surface/80 hover:text-ink"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {isAvailable && (
              <span className="hidden items-center gap-2 rounded-md border border-accent-mint/35 bg-accent-mint/10 px-2.5 py-1.5 font-mono text-[11px] font-bold text-accent-mint lg:inline-flex">
                <span className="h-2 w-2 rounded-xs bg-accent-mint animate-pulse" />
                {availabilityText}
              </span>
            )}

            <ThemeToggle />

            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-border-subtle bg-surface text-ink transition hover:border-goldenrod md:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Slide-Down Drawer */}
        {mobileOpen && (
          <div className="mt-3 space-y-1.5 border-t border-border-subtle/70 pt-3 md:hidden">
            {isAvailable && (
              <div className="mb-2 flex items-center gap-2 rounded-md border border-accent-mint/30 bg-accent-mint/10 px-3 py-2 font-mono text-[11px] font-bold text-accent-mint">
                <span className="h-2 w-2 rounded-xs bg-accent-mint" />
                {availabilityText}
              </div>
            )}
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-11 items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-bold text-ink transition hover:bg-brand-purple/10 hover:text-brand-purple"
              >
                <span>{link.label}</span>
                <span className="font-mono text-[11px] text-goldenrod">→</span>
              </Link>
            ))}
          </div>
        )}
      </nav>
    </header>
  );
}
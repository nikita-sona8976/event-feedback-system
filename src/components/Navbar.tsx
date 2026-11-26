"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const LINKS = [
  { href: "/", label: "Home", isActive: (p: string) => p === "/" },
  { href: "/events", label: "Events", isActive: (p: string) => p.startsWith("/events") },
  { href: "/feedback", label: "Feedback", isActive: (p: string) => p.startsWith("/feedback") },
  { href: "/feedback#submitted", label: "Submitted feedback", isActive: () => false },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const linkClass = (active: boolean) =>
    `block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
      active ? "bg-brand-tint text-brand-dark" : "text-ink-soft hover:bg-paper hover:text-ink"
    }`;

  return (
    <header className="border-b border-line bg-white">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="text-lg font-bold tracking-tight text-brand-dark" onClick={() => setOpen(false)}>
          Event Feedback Manager
        </Link>

        <button
          type="button"
          className="rounded-md border border-line p-2 text-ink md:hidden"
          aria-expanded={open}
          aria-controls="primary-menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>

        <ul id="primary-menu" className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={linkClass(link.isActive(pathname))}
                aria-current={link.isActive(pathname) ? "page" : undefined}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {open && (
        <ul className="space-y-1 border-t border-line px-4 py-3 md:hidden">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={linkClass(link.isActive(pathname))}
                aria-current={link.isActive(pathname) ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}

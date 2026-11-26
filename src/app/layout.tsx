import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Event Feedback Manager",
    template: "%s | Event Feedback Manager",
  },
  description: "Collect, store and review attendee feedback for your events.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-brand focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <Navbar />
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
          {children}
        </main>
        <footer className="border-t border-line bg-white">
          <p className="mx-auto max-w-6xl px-4 py-5 text-sm text-ink-soft sm:px-6 lg:px-8">
            Event Feedback Manager. Built with Next.js, TypeScript, Tailwind CSS and SQLite.
          </p>
        </footer>
      </body>
    </html>
  );
}
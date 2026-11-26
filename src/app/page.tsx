import Link from "next/link";
import { getFeedbackStats } from "@/lib/db";

export const dynamic = "force-dynamic";

const CARDS = [
  {
    href: "/events",
    title: "Browse events",
    body: "See upcoming sessions with dates, venues and summaries, then jump straight to the feedback form for the one you attended.",
  },
  {
    href: "/feedback",
    title: "Give feedback",
    body: "Pick an event, rate it from 1 to 5 and tell organisers what worked and what did not.",
  },
  {
    href: "/feedback#submitted",
    title: "Read submitted feedback",
    body: "Review every response, newest first, and filter by event to spot patterns.",
  },
];

export default async function HomePage() {
  const { total, average } = await getFeedbackStats();

  return (
    <div className="space-y-14">
      <section className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
        <div className="md:col-span-7">
          <h1 className="animate-fade-up text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl">
            Find out what your attendees really thought.
          </h1>
          <p className="animate-fade-up-delay-1 mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">
            Event Feedback Manager collects ratings and comments from participants, stores them in a database and
            puts them in one place for organisers to review. Attendees submit a short form; you read the results.
          </p>
          <div className="animate-fade-up-delay-1 mt-7 flex flex-wrap gap-3">
            <Link
              href="/feedback"
              className="btn btn-primary transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0"
            >
              Give feedback
            </Link>
            <Link
              href="/events"
              className="btn btn-secondary transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0"
            >
              Browse events
            </Link>
          </div>
          <p className="animate-fade-up-delay-2 mt-6 text-sm text-ink-soft">
            {total === 0
              ? "No feedback has been submitted yet."
              : `${total} ${total === 1 ? "response" : "responses"} so far, averaging ${average?.toFixed(1)} out of 5.`}
          </p>
        </div>

        <div className="animate-fade-up-delay-2 md:col-span-5">
          <div className="card-interactive overflow-hidden rounded-2xl">
            <img
              src="/feedback-hero.png"
              alt="Attendee submitting event feedback after a session"
              className="h-auto w-full object-contain mix-blend-multiply"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="quick-nav" className="animate-fade-up-delay-2">
        <h2 id="quick-nav" className="text-xl font-bold">
          Where to next
        </h2>
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {CARDS.map((card, idx) => (
            <li
              key={card.href}
              className="animate-fade-up"
              style={{ animationDelay: `${220 + idx * 90}ms` }}
            >
              <Link
                href={card.href}
                className="panel card-interactive block h-full border-l-4 border-l-brand p-5 transition-colors hover:bg-brand-tint"
              >
                <h3 className="text-lg font-semibold text-ink">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{card.body}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
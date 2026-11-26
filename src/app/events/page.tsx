import type { Metadata } from "next";
import Link from "next/link";
import { listEvents } from "@/lib/db";
import { formatEventDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Events" };

export default async function EventsPage() {
  const events = await listEvents();

  return (
    <div>
      <h1 className="text-3xl font-extrabold">Events</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">
        Choose an event to leave feedback. The form opens with that event already selected.
      </p>

      <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <li key={event.id} className="panel flex flex-col p-5">
            <h2 className="text-lg font-bold leading-snug">{event.title}</h2>
            <dl className="mt-3 space-y-1 text-sm text-ink-soft">
              <div>
                <dt className="sr-only">Date</dt>
                <dd>
                  <time dateTime={event.date}>{formatEventDate(event.date)}</time>
                </dd>
              </div>
              <div>
                <dt className="sr-only">Location</dt>
                <dd>{event.location}</dd>
              </div>
            </dl>
            <p className="mt-3 flex-1 text-sm leading-relaxed">{event.summary}</p>
            <Link
              href={`/feedback?eventId=${event.id}`}
              className="btn btn-primary mt-5 self-start"
              aria-label={`Give feedback for ${event.title}`}
            >
              Give feedback
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

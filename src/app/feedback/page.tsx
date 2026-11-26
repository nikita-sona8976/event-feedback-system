import type { Metadata } from "next";
import { Suspense } from "react";
import FeedbackClient from "@/components/FeedbackClient";
import { listEvents } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Feedback" };

export default async function FeedbackPage() {
  const events = await listEvents();

  return (
    <div>
      <h1 className="text-3xl font-extrabold">Feedback</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">
        Share how an event went, then read what other attendees have said.
      </p>
      <Suspense fallback={<p className="mt-8 text-ink-soft">Loading the feedback form...</p>}>
        <FeedbackClient events={events} />
      </Suspense>
    </div>
  );
}

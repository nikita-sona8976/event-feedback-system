"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { EventItem, FeedbackItem } from "@/lib/types";
import FeedbackForm from "./FeedbackForm";
import FeedbackList from "./FeedbackList";

export default function FeedbackClient({ events }: { events: EventItem[] }) {
  const searchParams = useSearchParams();
  const requested = searchParams.get("eventId");
  const initialEventId = events.some((event) => String(event.id) === requested) ? String(requested) : "";

  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("");

  const load = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const query = filter ? `?eventId=${encodeURIComponent(filter)}` : "";
        const response = await fetch(`/api/feedback${query}`, { cache: "no-store", signal });
        if (!response.ok) throw new Error(`Request failed with ${response.status}`);
        const json = (await response.json()) as { data: FeedbackItem[] };
        if (signal?.aborted) return;
        setItems(json.data);
      } catch {
        if (signal?.aborted) return;
        setError("We couldn't load the feedback list. Check your connection and try again.");
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [filter],
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-5">
      <div className="lg:col-span-2">
        <FeedbackForm events={events} initialEventId={initialEventId} onSubmitted={() => load()} />
      </div>
      <section id="submitted" aria-labelledby="submitted-heading" className="scroll-mt-6 lg:col-span-3">
        <FeedbackList
          items={items}
          events={events}
          loading={loading}
          error={error}
          filter={filter}
          onFilterChange={setFilter}
          onRetry={() => load()}
        />
      </section>
    </div>
  );
}

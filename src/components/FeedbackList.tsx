import type { EventItem, FeedbackItem } from "@/lib/types";
import { formatSubmitted } from "@/lib/format";

function RatingDots({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-2" role="img" aria-label={`Rated ${rating} out of 5`}>
      <span className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={`h-2.5 w-2.5 rounded-full ${n <= rating ? "bg-mark" : "bg-line"}`} />
        ))}
      </span>
      <span className="text-sm font-bold" aria-hidden="true">
        {rating}/5
      </span>
    </span>
  );
}

export default function FeedbackList({
  items,
  events,
  loading,
  error,
  filter,
  onFilterChange,
  onRetry,
}: {
  items: FeedbackItem[];
  events: EventItem[];
  loading: boolean;
  error: string | null;
  filter: string;
  onFilterChange: (value: string) => void;
  onRetry: () => void;
}) {
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="submitted-heading" className="text-xl font-bold">
            Submitted feedback
          </h2>
          <p className="mt-1 text-sm text-ink-soft" aria-live="polite">
            {loading ? "Loading..." : `${items.length} ${items.length === 1 ? "response" : "responses"}, newest first`}
          </p>
        </div>
        <div>
          <label htmlFor="filter" className="mb-1 block text-sm font-semibold">
            Filter by event
          </label>
          <select
            id="filter"
            className="input min-w-[14rem]"
            value={filter}
            onChange={(e) => onFilterChange(e.target.value)}
          >
            <option value="">All events</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-5 rounded-md border border-red-600 bg-red-50 px-4 py-3 text-sm text-red-900">
          <p className="font-medium">{error}</p>
          <button type="button" className="btn btn-secondary mt-3" onClick={onRetry}>
            Try again
          </button>
        </div>
      )}

      {!error && !loading && items.length === 0 && (
        <p className="panel mt-5 p-6 text-ink-soft">
          {filter
            ? "No feedback for this event yet. Be the first to share how it went."
            : "No feedback yet. Fill in the form to add the first response."}
        </p>
      )}

      <ul className="mt-5 space-y-4">
        {items.map((item) => (
          <li key={item.id} className="panel p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 className="text-base font-bold">{item.eventName}</h3>
              <RatingDots rating={item.rating} />
            </div>
            <p className="mt-3 whitespace-pre-line break-words text-[15px] leading-relaxed">{item.comment}</p>
            <p className="mt-4 text-sm text-ink-soft">
              <span className="font-semibold text-ink">{item.participantName}</span>
              {" • "}
              <a className="underline" href={`mailto:${item.email}`}>
                {item.email}
              </a>
              {" • "}
              <time dateTime={item.createdAt}>{formatSubmitted(item.createdAt)}</time>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

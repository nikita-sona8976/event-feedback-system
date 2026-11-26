"use client";

import { FormEvent, ReactNode, useEffect, useState } from "react";
import type { EventItem } from "@/lib/types";
import { COMMENT_MAX, FieldErrors, validateFeedback } from "@/lib/validation";

type Values = {
  eventId: string;
  participantName: string;
  email: string;
  rating: number;
  comment: string;
};

type Banner = { type: "success" | "error"; text: string } | null;

const RATING_LABELS = ["Poor", "Fair", "Good", "Very good", "Excellent"];

const emptyValues = (eventId: string): Values => ({
  eventId,
  participantName: "",
  email: "",
  rating: 0,
  comment: "",
});

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export default function FeedbackForm({
  events,
  initialEventId,
  onSubmitted,
}: {
  events: EventItem[];
  initialEventId: string;
  onSubmitted: () => void;
}) {
  const [values, setValues] = useState<Values>(emptyValues(initialEventId));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<Banner>(null);

  // Keep the dropdown in sync when arriving from an event card.
  useEffect(() => {
    if (initialEventId) {
      setValues((current) => ({ ...current, eventId: initialEventId }));
      setErrors((current) => ({ ...current, eventId: undefined }));
    }
  }, [initialEventId]);

  function update<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBanner(null);

    const result = validateFeedback(values);
    if (!result.ok) {
      setErrors(result.errors);
      setBanner({ type: "error", text: "Please fix the highlighted fields and submit again." });
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });
      const json = (await response.json().catch(() => null)) as {
        error?: string;
        errors?: FieldErrors;
      } | null;

      if (response.status === 201) {
        setBanner({ type: "success", text: `Thank you, ${result.data.participantName}. Your feedback was saved.` });
        setValues(emptyValues(""));
        onSubmitted();
        return;
      }

      if (response.status === 400 && json?.errors) {
        setErrors(json.errors);
        setBanner({ type: "error", text: json.error ?? "Please fix the highlighted fields." });
        return;
      }

      setBanner({ type: "error", text: json?.error ?? "Something went wrong while saving. Please try again." });
    } catch {
      setBanner({ type: "error", text: "We couldn't reach the server. Check your connection and try again." });
    } finally {
      setSubmitting(false);
    }
  }

  const describedBy = (id: string, hasError: boolean) => (hasError ? `${id}-error` : undefined);

  return (
    <form onSubmit={handleSubmit} noValidate className="panel space-y-5 p-5 sm:p-6" aria-labelledby="form-heading">
      <h2 id="form-heading" className="text-xl font-bold">
        Share your feedback
      </h2>

      {banner && (
        <div
          role={banner.type === "success" ? "status" : "alert"}
          className={`flex items-start justify-between gap-3 rounded-md border px-4 py-3 text-sm font-medium ${
            banner.type === "success"
              ? "border-green-600 bg-green-50 text-green-900"
              : "border-red-600 bg-red-50 text-red-900"
          }`}
        >
          <span>{banner.text}</span>
          <button type="button" className="font-semibold underline" onClick={() => setBanner(null)}>
            Dismiss
          </button>
        </div>
      )}

      <Field id="eventId" label="Event" error={errors.eventId}>
        <select
          id="eventId"
          className={`input ${errors.eventId ? "input-error" : ""}`}
          value={values.eventId}
          onChange={(e) => update("eventId", e.target.value)}
          aria-invalid={Boolean(errors.eventId)}
          aria-describedby={describedBy("eventId", Boolean(errors.eventId))}
        >
          <option value="">Select an event</option>
          {events.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
      </Field>

      <Field id="participantName" label="Your name" error={errors.participantName}>
        <input
          id="participantName"
          type="text"
          autoComplete="name"
          className={`input ${errors.participantName ? "input-error" : ""}`}
          value={values.participantName}
          onChange={(e) => update("participantName", e.target.value)}
          aria-invalid={Boolean(errors.participantName)}
          aria-describedby={describedBy("participantName", Boolean(errors.participantName))}
        />
      </Field>

      <Field id="email" label="Email address" error={errors.email}>
        <input
          id="email"
          type="email"
          autoComplete="email"
          className={`input ${errors.email ? "input-error" : ""}`}
          value={values.email}
          onChange={(e) => update("email", e.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={describedBy("email", Boolean(errors.email))}
        />
      </Field>

      <fieldset aria-describedby={describedBy("rating", Boolean(errors.rating))}>
        <legend className="mb-1.5 text-sm font-semibold">Rating</legend>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="flex-1">
              <input
                id={`rating-${n}`}
                type="radio"
                name="rating"
                value={n}
                checked={values.rating === n}
                onChange={() => update("rating", n)}
                className="peer sr-only"
              />
              <label
                htmlFor={`rating-${n}`}
                className={`block cursor-pointer rounded-md border py-2 text-center text-base font-bold transition-colors peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand ${
                  errors.rating ? "border-red-600" : "border-line"
                } bg-white hover:bg-brand-tint peer-checked:hover:bg-brand`}
              >
                <span aria-hidden="true">{n}</span>
                <span className="sr-only">
                  {n} out of 5, {RATING_LABELS[n - 1]}
                </span>
              </label>
            </div>
          ))}
        </div>
        <div className="mt-1 flex justify-between text-xs text-ink-soft" aria-hidden="true">
          <span>Poor</span>
          <span>Excellent</span>
        </div>
        {errors.rating && (
          <p id="rating-error" className="mt-1 text-sm font-medium text-red-700">
            {errors.rating}
          </p>
        )}
      </fieldset>

      <Field
        id="comment"
        label="Comments"
        error={errors.comment}
        hint={`${values.comment.trim().length} / ${COMMENT_MAX} characters`}
      >
        <textarea
          id="comment"
          rows={5}
          className={`input resize-y ${errors.comment ? "input-error" : ""}`}
          value={values.comment}
          onChange={(e) => update("comment", e.target.value)}
          aria-invalid={Boolean(errors.comment)}
          aria-describedby={describedBy("comment", Boolean(errors.comment))}
        />
      </Field>

      <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
        {submitting ? "Submitting..." : "Submit feedback"}
      </button>
    </form>
  );
}

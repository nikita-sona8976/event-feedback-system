// Shared by the browser form and the API route so both apply identical rules.

export const NAME_MIN = 2;
export const NAME_MAX = 80;
export const COMMENT_MIN = 10;
export const COMMENT_MAX = 1000;

export type FeedbackInput = {
  eventId: number;
  participantName: string;
  email: string;
  rating: number;
  comment: string;
};

export type FieldErrors = Partial<Record<keyof FeedbackInput, string>>;

export type ValidationResult =
  | { ok: true; data: FeedbackInput }
  | { ok: false; errors: FieldErrors };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function toInteger(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.trim() !== "") return Number(value);
  return Number.NaN;
}

function toText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function validateFeedback(raw: unknown): ValidationResult {
  const source = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const errors: FieldErrors = {};

  const eventId = toInteger(source.eventId);
  if (!Number.isInteger(eventId) || eventId < 1) {
    errors.eventId = "Choose the event you attended.";
  }

  const participantName = toText(source.participantName);
  if (!participantName) {
    errors.participantName = "Enter your name.";
  } else if (participantName.length < NAME_MIN) {
    errors.participantName = `Your name needs at least ${NAME_MIN} characters.`;
  } else if (participantName.length > NAME_MAX) {
    errors.participantName = `Keep your name under ${NAME_MAX} characters.`;
  }

  const email = toText(source.email);
  if (!email) {
    errors.email = "Enter your email address.";
  } else if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    errors.email = "Enter a valid email address, like name@example.com.";
  }

  const rating = toInteger(source.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = "Pick a rating from 1 to 5.";
  }

  const comment = toText(source.comment);
  if (!comment) {
    errors.comment = "Tell us what you thought of the event.";
  } else if (comment.length < COMMENT_MIN) {
    errors.comment = `Add a little more detail (at least ${COMMENT_MIN} characters).`;
  } else if (comment.length > COMMENT_MAX) {
    errors.comment = `Keep comments under ${COMMENT_MAX} characters.`;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return { ok: true, data: { eventId, participantName, email, rating, comment } };
}

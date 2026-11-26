export type EventItem = {
  id: number;
  title: string;
  date: string; // YYYY-MM-DD
  location: string;
  summary: string;
};

export type FeedbackItem = {
  id: number;
  eventId: number;
  eventName: string;
  participantName: string;
  email: string;
  rating: number;
  comment: string;
  createdAt: string; // ISO 8601, UTC
};

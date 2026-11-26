import { NextResponse } from "next/server";
import { createFeedback, getEvent, listFeedback } from "@/lib/db";
import { validateFeedback } from "@/lib/validation";

export const dynamic = "force-dynamic";

// GET /api/feedback            -> all feedback, newest first
// GET /api/feedback?eventId=2  -> feedback for one event
export async function GET(request: Request) {
  try {
    const raw = new URL(request.url).searchParams.get("eventId");
    let eventId: number | undefined;

    if (raw !== null && raw !== "") {
      const parsed = Number(raw);
      if (!Number.isInteger(parsed) || parsed < 1) {
        return NextResponse.json({ error: "eventId must be a positive integer." }, { status: 400 });
      }
      eventId = parsed;
    }

    const data = await listFeedback(eventId);
    return NextResponse.json({ data, count: data.length });
  } catch (error) {
    console.error("GET /api/feedback failed:", error);
    return NextResponse.json({ error: "Could not load feedback." }, { status: 500 });
  }
}

// POST /api/feedback -> 201 Created | 400 Bad Request | 500 Internal Server Error
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const result = validateFeedback(body);
  if (!result.ok) {
    return NextResponse.json(
      { error: "Please correct the highlighted fields.", errors: result.errors },
      { status: 400 },
    );
  }

  try {
    const event = await getEvent(result.data.eventId);
    if (!event) {
      return NextResponse.json(
        { error: "The selected event does not exist.", errors: { eventId: "Choose an event from the list." } },
        { status: 400 },
      );
    }

    const created = await createFeedback(result.data, event.title);
    return NextResponse.json({ message: "Feedback submitted.", data: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/feedback failed:", error);
    return NextResponse.json({ error: "Could not save your feedback. Please try again." }, { status: 500 });
  }
}

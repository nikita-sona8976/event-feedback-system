import { NextResponse } from "next/server";
import { ensureDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureDb();
    return NextResponse.json({
      status: "ok",
      message: "Welcome to the Event Feedback Management System API.",
      database: "connected",
      timestamp: new Date().toISOString(),
      endpoints: ["GET /api/health", "GET /api/events", "GET /api/feedback", "POST /api/feedback"],
    });
  } catch (error) {
    console.error("Health check failed:", error);
    return NextResponse.json(
      { status: "error", message: "The API is running but the database is unavailable.", database: "unavailable" },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";
import { listEvents } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await listEvents();
    return NextResponse.json({ data, count: data.length });
  } catch (error) {
    console.error("GET /api/events failed:", error);
    return NextResponse.json({ error: "Could not load events." }, { status: 500 });
  }
}

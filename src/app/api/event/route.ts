import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { saveEvent } from "@/lib/db";
import type { AnalyticsEvent } from "@/lib/types";

const eventSchema = z.object({
  site_id: z.string().min(1, { message: "site_id is required" }),
  event_type: z.string().min(1, { message: "event_type is required" }),
  path: z.string(),
  user_id: z.string(),
  timestamp: z.string().datetime(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = eventSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { message: "Invalid request body", errors: validation.error.errors },
        { status: 400 }
      );
    }

    const event: AnalyticsEvent = validation.data;

    // The request is valid, place it into the "queue" for processing.
    // In our simulation, this just saves it to our in-memory store.
    await saveEvent(event);

    // Immediately return a success response to the client.
    return NextResponse.json({ message: "Event received" }, { status: 202 });
  } catch (error) {
    console.error("Error processing event:", error);
    if (error instanceof SyntaxError) {
      return NextResponse.json({ message: "Invalid JSON" }, { status: 400 });
    }
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

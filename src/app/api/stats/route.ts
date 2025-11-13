import { NextResponse, type NextRequest } from "next/server";
import { getEvents } from "@/lib/db";
import type { AnalyticsEvent, StatSummary, TopPath } from "@/lib/types";
import { format, isSameDay } from 'date-fns';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const siteId = searchParams.get("site_id");
  const dateParam = searchParams.get("date"); // Expects yyyy-MM-dd format

  if (!siteId) {
    return NextResponse.json({ message: "site_id is required" }, { status: 400 });
  }

  try {
    // 1. Pull events from the "DB"
    const allEvents = await getEvents();
    const targetDate = dateParam ? new Date(dateParam) : new Date();

    // 2. Process events: filter by site_id and optional date
    const relevantEvents = allEvents.filter(event => {
      const eventDate = new Date(event.timestamp);
      // add timezone offset to avoid issues with date comparison
      const eventDateUTC = new Date(eventDate.valueOf() + eventDate.getTimezoneOffset() * 60 * 1000);
      const targetDateUTC = new Date(targetDate.valueOf() + targetDate.getTimezoneOffset() * 60 * 1000);

      const isSameSite = event.site_id === siteId;
      const isTargetDay = isSameDay(eventDateUTC, targetDateUTC);
      
      return isSameSite && isTargetDay;
    });

    // 3. Aggregate data
    const total_views = relevantEvents.length;
    
    const unique_users = new Set(relevantEvents.map(e => e.user_id)).size;

    const pathCounts = relevantEvents.reduce((acc, event) => {
      acc[event.path] = (acc[event.path] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const top_paths: TopPath[] = Object.entries(pathCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([path, views]) => ({ path, views }));
      
    const summary: StatSummary = {
      site_id: siteId,
      date: format(targetDate, 'yyyy-MM-dd'),
      total_views,
      unique_users,
      top_paths
    };

    return NextResponse.json(summary);

  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

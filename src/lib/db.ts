import type { AnalyticsEvent } from './types';

// This is a simple in-memory store to simulate a database and event queue.
// In a real-world application, you would use a persistent database like Firestore,
// PostgreSQL, or a dedicated analytics database, along with a message queue like
// Google Cloud Pub/Sub.
const events: AnalyticsEvent[] = [];

/**
 * Simulates writing an event to a database/queue.
 * @param event The analytics event to save.
 */
export async function saveEvent(event: AnalyticsEvent): Promise<void> {
  // In a real DB, this would be an INSERT operation.
  events.push(event);
  console.log(`Event saved. Total events: ${events.length}`);
}

/**
 * Simulates querying the event database.
 * @returns A promise that resolves to all stored events.
 */
export async function getEvents(): Promise<AnalyticsEvent[]> {
  // In a real DB, this would be a SELECT query.
  // We return a copy to prevent mutation of the original array.
  return [...events];
}

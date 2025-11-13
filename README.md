# Event Horizon Analytics

This is a simple Next.js application that serves as a basic analytics event ingestion and dashboarding platform. It features an API for receiving events, a simulated processing queue, and a dashboard to display aggregated statistics.

## Architecture

### Asynchronous Event Processing

To ensure the `/api/event` endpoint is fast and responsive, we've implemented a simulated asynchronous processing model.

**How it works:**

1.  **Ingestion:** When an event is sent to the `POST /api/event` endpoint, the API immediately validates the request payload.
2.  **Queueing:** Instead of processing and storing the event in a database directly (which could be slow), the API places the event into a simple in-memory array that acts as a message queue. This is done in the `src/lib/db.ts` file.
3.  **Acknowledgement:** The API immediately returns a `202 Accepted` response to the client, acknowledging that the event has been received and will be processed.

**Why this approach?**

This pattern, often called "write-ahead logging" or using a message queue, is standard for high-throughput systems.

-   **Performance & Scalability:** It decouples the ingestion process from the data processing and storage, allowing the API to handle a high volume of incoming events without getting bogged down by database write times.
-   **Resilience:** In a real-world scenario, the in-memory array would be replaced by a durable message queue like **Google Cloud Pub/Sub**. This would ensure that events are not lost even if the processing service is temporarily unavailable.
-   **User Experience:** The client receives a fast response and isn't forced to wait for the entire data processing pipeline to complete.

For this project, an in-memory array was chosen for simplicity to demonstrate the architectural concept without requiring external services like a database or a real message queue.

## Database Schema

The system uses a single, simple data structure to represent an analytics event. In a real database, this would correspond to a table (e.g., in PostgreSQL) or a collection (e.g., in Firestore).

**`AnalyticsEvent` Structure:**

| Field       | Type   | Description                                           |
| :---------- | :----- | :---------------------------------------------------- |
| `site_id`   | string | The unique identifier for the website being tracked.  |
| `event_type`| string | The type of event (e.g., `page_view`, `click`).       |
| `path`      | string | The URL path where the event occurred (e.g., `/pricing`). |
| `user_id`   | string | An anonymous identifier for the user.                 |
| `timestamp` | string | The ISO 8601 timestamp of when the event occurred.    |

## Setup Instructions

Follow these steps to build and run the system locally.

1.  **Install Dependencies:**
    Open your terminal, navigate to the project root, and run:
    ```bash
    npm install
    ```

2.  **Run the Development Server:**
    Once the dependencies are installed, start the Next.js development server:
    ```bash
    npm run dev
    ```

3.  **Access the Application:**
    The application will be running and accessible at `http://localhost:9002`.

The API, simulated queue, and frontend are all part of the same Next.js application and will run together with the `npm run dev` command.

## API Usage

You can test the API endpoints using `curl` or any other API client.

### POST /api/event

Sends a new analytics event to the ingestion endpoint.

**Example `curl` command:**

```bash
curl -X POST http://localhost:9002/api/event \
-H "Content-Type: application/json" \
-d '{
  "site_id": "site-abc-123",
  "event_type": "page_view",
  "path": "/features",
  "user_id": "user-xyz-789",
  "timestamp": "'$(date -u +"%Y-%m-%dT%H:%M:%SZ")'"
}'
```

On success, you will receive a `202 Accepted` status and the following response:
```json
{
  "message": "Event received"
}
```

### GET /api/stats

Retrieves aggregated statistics for a given site on a specific date.

**Parameters:**

-   `site_id` (required): The ID of the site.
-   `date` (required): The date in `YYYY-MM-DD` format.

**Example `curl` command:**

```bash
curl "http://localhost:9002/api/stats?site_id=site-abc-123&date=$(date +'%Y-%m-%d')"
```

**Example Success Response:**

```json
{
  "site_id": "site-abc-123",
  "date": "2023-10-27",
  "total_views": 5,
  "unique_users": 2,
  "top_paths": [
    { "path": "/features", "views": 3 },
    { "path": "/", "views": 2 }
  ]
}
```
# Event-Horizon-Analytics

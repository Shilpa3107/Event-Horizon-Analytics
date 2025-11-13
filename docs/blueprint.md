# **App Name**: Event Horizon Analytics

## Core Features:

- Event Ingestion API: Accepts POST requests to the /event endpoint, validates the JSON body, places the event into an asynchronous processing queue, and immediately returns a success acknowledgement.
- Asynchronous Event Processing: Background worker service that pulls events from the queue, processes them, and writes them into the database.
- Reporting API: Accepts GET requests to the /stats endpoint, queries the database, and returns aggregated data for a given site_id and optional date.
- Data Aggregation and Summarization: Aggregates data to provide a summary including total views, unique users, and top paths with view counts.
- Database Integration: Stores and retrieves event data, optimized for analytics and reporting.

## Style Guidelines:

- Primary color: Deep Indigo (#3F51B5) to convey data insights and intelligence.
- Background color: Light Gray (#ECEFF1), providing a clean and modern look.
- Accent color: Vibrant Orange (#FF5722) to highlight key metrics and actions.
- Body and headline font: 'Inter', a grotesque-style sans-serif, for a modern, machined, objective look. Suitable for both headlines and body text.
- Use clean, minimalist icons to represent data types and actions.
- Design a clear, data-focused dashboard layout for the Reporting API, emphasizing key metrics and trends.
- Incorporate subtle animations for loading states and data updates.
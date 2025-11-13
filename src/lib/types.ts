export type AnalyticsEvent = {
  site_id: string;
  event_type: string;
  path: string;
  user_id: string;
  timestamp: string; // ISO 8601 format
};

export type TopPath = {
  path: string;
  views: number;
};

export type StatSummary = {
  site_id: string;
  date: string;
  total_views: number;
  unique_users: number;
  top_paths: TopPath[];
};

import { apiClient } from "../../lib/axios.js";

/**
 * Fetches all upcoming events (`GET /api/events`).
 */
export async function fetchUpcomingEvents() {
  const response = await apiClient.get("/events");
  return response.data.events ?? [];
}

/**
 * Searches events using backend query filters (`GET /api/events/search`).
 */
export async function searchEvents(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );
  const response = await apiClient.get("/events/search", {
    params: cleanParams,
  });
  return response.data.events ?? [];
}

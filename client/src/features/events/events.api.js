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

/**
 * Creates a new event (Admin only: `POST /api/events`).
 */
export async function createEvent(payload) {
  const response = await apiClient.post("/events", payload);
  return response.data;
}

/**
 * Updates an existing event (Admin only: `PUT /api/events/:id`).
 */
export async function updateEvent({ id, data }) {
  const response = await apiClient.put(`/events/${id}`, data);
  return response.data;
}

/**
 * Deletes an event (Admin only: `DELETE /api/events/:id`).
 */
export async function deleteEvent(id) {
  const response = await apiClient.delete(`/events/${id}`);
  return response.data;
}

/**
 * Adds seats to an event (Admin only: `POST /api/events/:id/add-seats`).
 */
export async function addEventSeats({ id, seats }) {
  const response = await apiClient.post(`/events/${id}/add-seats`, { seats });
  return response.data;
}

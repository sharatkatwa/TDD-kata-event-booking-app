import { apiClient } from "../../lib/axios.js";

/**
 * Books tickets for an event (`POST /api/events/:id/book`).
 */
export async function bookEventTickets({ eventId, tickets }) {
  const response = await apiClient.post(`/events/${eventId}/book`, { tickets });
  return response.data;
}

/**
 * Fetches the authenticated user's bookings (`GET /api/bookings/me`).
 */
export async function fetchMyBookings() {
  const response = await apiClient.get("/bookings/me");
  return response.data.bookings ?? [];
}

/**
 * Cancels a booking owned by the user (`POST /api/bookings/:id/cancel`).
 */
export async function cancelBooking(bookingId) {
  const response = await apiClient.post(`/bookings/${bookingId}/cancel`);
  return response.data;
}

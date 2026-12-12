import { useQuery } from "@tanstack/react-query";
import { fetchMyBookings } from "./bookings.api.js";

export const MY_BOOKINGS_QUERY_KEY = ["bookings", "me"];

export function useMyBookingsQuery() {
  return useQuery({
    queryKey: MY_BOOKINGS_QUERY_KEY,
    queryFn: fetchMyBookings,
  });
}

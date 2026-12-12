import { useQuery } from "@tanstack/react-query";
import { fetchUpcomingEvents, searchEvents } from "./events.api.js";

export const EVENTS_QUERY_KEY = ["events"];

export function useUpcomingEventsQuery() {
  return useQuery({
    queryKey: [...EVENTS_QUERY_KEY, "upcoming"],
    queryFn: fetchUpcomingEvents,
  });
}

export function useSearchEventsQuery(filters, enabled = true) {
  return useQuery({
    queryKey: [...EVENTS_QUERY_KEY, "search", filters],
    queryFn: () => searchEvents(filters),
    enabled,
  });
}

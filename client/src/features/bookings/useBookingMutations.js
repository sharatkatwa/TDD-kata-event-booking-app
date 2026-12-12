import { useMutation, useQueryClient } from "@tanstack/react-query";
import { EVENTS_QUERY_KEY } from "../events/useEventsQueries.js";
import { bookEventTickets } from "./bookings.api.js";

export function useBookTicketsMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: bookEventTickets,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EVENTS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
  });
}

import { useState } from "react";
import { CheckCircle2, Minus, Plus } from "lucide-react";
import { Link } from "react-router";
import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import { getApiErrorMessage } from "../../lib/axios.js";
import {
  formatCurrency,
  formatEventDateTime,
  getEventAvailability,
} from "../events/eventFormatters.js";
import { useBookTicketsMutation } from "./useBookingMutations.js";

export default function BookTicketsModal({ event, isOpen, onClose }) {
  const [tickets, setTickets] = useState(1);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const bookMutation = useBookTicketsMutation();

  if (!event || !isOpen) return null;

  const maxSeats = Math.max(0, Number(event.availableSeats ?? 0));
  const availability = getEventAvailability(event);
  const totalAmount = Number(event.ticketPrice ?? 0) * tickets;

  const handleAdjust = (delta) => {
    setTickets((prev) => {
      const next = prev + delta;
      if (next < 1) return 1;
      if (next > maxSeats) return maxSeats;
      return next;
    });
  };

  const handleConfirm = async () => {
    try {
      const response = await bookMutation.mutateAsync({
        eventId: event.id,
        tickets,
      });
      setConfirmedBooking(response.booking);
    } catch {
      // Error surfaced via bookMutation.error
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Book Tickets"
      description="Review event details and select ticket quantity."
      footer={
        confirmedBooking ? (
          <>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Link
              to="/bookings"
              onClick={onClose}
              className="inline-flex items-center justify-center h-10 px-4 rounded-lg bg-primary-container text-on-primary text-label-lg hover:bg-primary transition-colors"
            >
              View My Bookings
            </Link>
          </>
        ) : (
          <>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={!availability.canBook || tickets < 1 || tickets > maxSeats}
              isLoading={bookMutation.isPending}
              onClick={handleConfirm}
            >
              Confirm Booking
            </Button>
          </>
        )
      }
    >
      <div className="flex flex-col gap-5">
        {/* Event Summary */}
        <div className="p-4 rounded-lg bg-background border border-outline-variant/70 flex flex-col gap-1">
          <h3 className="text-headline-sm text-on-surface">{event.name}</h3>
          <p className="text-body-sm text-on-surface-variant">
            {formatEventDateTime(event.startsAt)}
          </p>
          <p className="text-body-sm text-on-surface-variant">{event.venue}</p>
        </div>

        {bookMutation.isError && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-error-container text-on-error-container text-body-sm font-medium"
          >
            {getApiErrorMessage(bookMutation.error, "Unable to complete booking")}
          </div>
        )}

        {confirmedBooking ? (
          <div
            role="status"
            className="p-4 rounded-lg bg-success-container text-on-success-container flex items-start gap-3"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-body-sm">
              <p className="font-semibold">Booking confirmed!</p>
              <p className="mt-1">
                Booked{" "}
                <span className="font-mono font-semibold">
                  {confirmedBooking.tickets}
                </span>{" "}
                ticket{confirmedBooking.tickets === 1 ? "" : "s"} for{" "}
                <span className="font-mono font-semibold">
                  {formatCurrency(confirmedBooking.totalPrice)}
                </span>
                .
              </p>
              <p className="mt-1 text-xs opacity-90">
                Reference:{" "}
                <span className="font-mono">{confirmedBooking.id}</span>
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Quantity Stepper */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-label-lg text-on-surface">
                  Number of tickets
                </p>
                <p className="text-body-sm text-on-surface-variant tabular-nums">
                  {maxSeats} {maxSeats === 1 ? "seat" : "seats"} available
                </p>
              </div>

              <div className="inline-flex items-center border border-outline-variant rounded-lg bg-surface">
                <button
                  type="button"
                  onClick={() => handleAdjust(-1)}
                  disabled={tickets <= 1 || bookMutation.isPending}
                  aria-label="Decrease ticket quantity"
                  className="px-3 py-2 text-on-surface hover:bg-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed rounded-l-lg"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span
                  data-testid="booking-ticket-qty"
                  className="px-4 py-2 text-mono-md text-on-surface tabular-nums min-w-[3rem] text-center"
                >
                  {tickets}
                </span>
                <button
                  type="button"
                  onClick={() => handleAdjust(1)}
                  disabled={tickets >= maxSeats || bookMutation.isPending}
                  aria-label="Increase ticket quantity"
                  className="px-3 py-2 text-on-surface hover:bg-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed rounded-r-lg"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="pt-4 border-t border-outline-variant/60 flex flex-col gap-2">
              <div className="flex items-center justify-between text-on-surface-variant text-body-md">
                <span>Price per ticket</span>
                <span className="text-mono-md tabular-nums">
                  {formatCurrency(event.ticketPrice)}
                </span>
              </div>
              <div className="flex items-center justify-between text-on-surface text-headline-sm pt-1">
                <span>Total amount</span>
                <span
                  data-testid="booking-total-price"
                  className="tabular-nums text-primary-container font-display"
                >
                  {formatCurrency(totalAmount)}
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}

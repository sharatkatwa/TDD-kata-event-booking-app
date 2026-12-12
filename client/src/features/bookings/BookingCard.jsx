import { Ticket } from "lucide-react";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import { Card } from "../../components/ui/Card.jsx";
import {
  formatCurrency,
  formatEventDateTime,
  getCategoryVisual,
  hasEventStarted,
} from "../events/eventFormatters.js";

function formatBookedDate(dateValue) {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export default function BookingCard({ booking, onRequestCancel }) {
  const isCancelled = booking.status === "CANCELLED";
  const eventStarted = hasEventStarted(booking.event?.startsAt);
  const canCancel = !isCancelled && !eventStarted;
  const visual = getCategoryVisual(booking.event?.category);

  return (
    <Card
      variant="elevated"
      className={`p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5 ${
        isCancelled ? "opacity-80" : ""
      }`}
    >
      {/* Left: Event Info + Booking Metadata */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
        <div
          className={`w-full sm:w-28 h-28 sm:h-20 rounded-lg shrink-0 overflow-hidden flex items-center justify-center ${
            visual.bgClass
          } ${isCancelled ? "grayscale" : ""}`}
        >
          {booking.event?.imageUrl ? (
            <img
              src={booking.event.imageUrl}
              alt={booking.event.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-1 text-white">
              <Ticket className="h-5 w-5 opacity-85" aria-hidden="true" />
              <span className="text-[11px] font-mono tracking-wider uppercase opacity-90">
                {booking.event?.eventCode ?? "EVT"}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="text-headline-sm text-on-surface truncate">
              {booking.event?.name ?? "Event"}
            </h3>
            <Badge variant={isCancelled ? "error" : "success"}>
              {isCancelled ? "Cancelled" : "Confirmed"}
            </Badge>
          </div>

          <p className="text-body-sm text-on-surface-variant">
            {formatEventDateTime(booking.event?.startsAt)} —{" "}
            {booking.event?.venue}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-body-sm text-on-surface-variant">
            <span>
              Ref:{" "}
              <span className="text-mono-md text-on-surface">{booking.id}</span>
            </span>
            <span>Booked: {formatBookedDate(booking.bookedAt)}</span>
            {isCancelled && booking.cancelledAt && (
              <span>Cancelled: {formatBookedDate(booking.cancelledAt)}</span>
            )}
          </div>
        </div>
      </div>

      {/* Right: Tickets, Price & Cancel Action */}
      <div className="flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-6 pt-4 lg:pt-0 border-t lg:border-t-0 border-outline-variant/60 shrink-0">
        <div className="flex items-center gap-6">
          <div>
            <span className="block text-body-sm text-on-surface-variant">
              Tickets
            </span>
            <span className="text-headline-sm text-on-surface tabular-nums font-display">
              {booking.tickets}
            </span>
          </div>
          <div>
            <span className="block text-body-sm text-on-surface-variant">
              Total Price
            </span>
            <span
              className={`text-headline-sm text-on-surface tabular-nums font-display ${
                isCancelled ? "line-through text-on-surface-variant" : ""
              }`}
            >
              {formatCurrency(booking.totalPrice)}
            </span>
          </div>
        </div>

        {canCancel ? (
          <Button
            variant="outline"
            size="md"
            onClick={() => onRequestCancel(booking)}
            className="border-error text-error hover:bg-error-container/30 hover:border-error"
          >
            Cancel Booking
          </Button>
        ) : (
          <span className="text-label-md text-on-surface-variant px-3 py-2">
            {isCancelled ? "Refunded" : "Event Started"}
          </span>
        )}
      </div>
    </Card>
  );
}

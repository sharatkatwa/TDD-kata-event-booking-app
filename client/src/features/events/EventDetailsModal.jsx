import { Calendar, MapPin, Tag, Ticket } from "lucide-react";
import { Link } from "react-router";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import Modal from "../../components/ui/Modal.jsx";
import {
  formatCurrency,
  formatEventDateTime,
  getEventAvailability,
} from "./eventFormatters.js";

export default function EventDetailsModal({
  event,
  isOpen,
  onClose,
  onBook,
}) {
  if (!event) return null;

  const availability = getEventAvailability(event);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={event.name}
      description={`Event Code: ${event.eventCode}`}
      footer={
        <>
          <Link
            to={`/events/${event.id}`}
            onClick={onClose}
            className="text-label-lg text-primary-container hover:text-primary mr-auto transition-colors"
          >
            Open full page →
          </Link>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="primary"
            disabled={!availability.canBook}
            onClick={() => {
              onClose();
              onBook(event);
            }}
          >
            {availability.buttonLabel}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {event.imageUrl && (
          <div className="overflow-hidden rounded-lg border border-outline-variant/70 bg-surface-container-low">
            <img
              src={event.imageUrl}
              alt={event.name}
              className="h-44 w-full object-cover"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary" className="capitalize">
            {event.category}
          </Badge>
          <Badge variant={availability.badgeVariant} className="tabular-nums">
            {availability.badgeText}
          </Badge>
        </div>

        <div className="rounded-lg bg-background border border-outline-variant/70 p-4 flex flex-col gap-2.5 text-body-md text-on-surface">
          <p className="inline-flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary-container shrink-0" aria-hidden="true" />
            <span>{formatEventDateTime(event.startsAt)}</span>
          </p>
          <p className="inline-flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary-container shrink-0" aria-hidden="true" />
            <span>{event.venue}</span>
          </p>
          <p className="inline-flex items-center gap-2">
            <Tag className="h-4 w-4 text-primary-container shrink-0" aria-hidden="true" />
            <span className="text-mono-md">{event.eventCode}</span>
          </p>
          <p className="inline-flex items-center gap-2 pt-1 border-t border-outline-variant/60">
            <Ticket className="h-4 w-4 text-primary-container shrink-0" aria-hidden="true" />
            <span className="font-semibold tabular-nums">
              {formatCurrency(event.ticketPrice)} per ticket
            </span>
          </p>
        </div>
      </div>
    </Modal>
  );
}

import { useState } from "react";
import { ArrowLeft, Calendar, MapPin, Tag, Ticket } from "lucide-react";
import { Link, useParams } from "react-router";
import EmptyState from "../../components/shared/EmptyState.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import { Card, CardBody } from "../../components/ui/Card.jsx";
import Loader from "../../components/ui/Loader.jsx";
import BookTicketsModal from "../../features/bookings/BookTicketsModal.jsx";
import {
  formatCurrency,
  formatEventDateTime,
  getCategoryVisual,
  getEventAvailability,
} from "../../features/events/eventFormatters.js";
import { useUpcomingEventsQuery } from "../../features/events/useEventsQueries.js";

export default function EventDetails() {
  const { id } = useParams();
  const [isBookOpen, setIsBookOpen] = useState(false);
  const { data: events = [], isLoading } = useUpcomingEventsQuery();

  if (isLoading) {
    return <Loader variant="centered" label="Loading event details..." />;
  }

  const event = events.find((item) => item.id === id);

  if (!event) {
    return (
      <div className="flex flex-col gap-4">
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-label-lg text-primary-container hover:text-primary w-fit"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Explore Events
        </Link>
        <EmptyState
          icon={<Ticket className="h-6 w-6" aria-hidden="true" />}
          title="Event not found"
          description="This event may have been removed or is no longer upcoming."
        />
      </div>
    );
  }

  const availability = getEventAvailability(event);
  const visual = getCategoryVisual(event.category);

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto">
      <Link
        to="/events"
        className="inline-flex items-center gap-1.5 text-label-lg text-primary-container hover:text-primary w-fit"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Explore Events
      </Link>

      <Card variant="elevated">
        <div
          className={`h-56 ${visual.bgClass} relative flex items-center justify-center p-8`}
        >
          {event.imageUrl ? (
            <img
              src={event.imageUrl}
              alt={event.name}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="text-center text-white">
              <Ticket className="h-10 w-10 mx-auto mb-2 opacity-85" aria-hidden="true" />
              <span className="text-mono-md tracking-widest uppercase opacity-90">
                {event.eventCode}
              </span>
            </div>
          )}

          <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-surface text-primary-container text-label-md capitalize shadow-xs">
            {event.category}
          </span>
        </div>

        <CardBody className="flex flex-col gap-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-headline-lg text-on-surface">{event.name}</h1>
              <p className="text-mono-md text-on-surface-variant mt-1">
                Code: {event.eventCode}
              </p>
            </div>
            <Badge variant={availability.badgeVariant} className="tabular-nums">
              {availability.badgeText}
            </Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-background border border-outline-variant/70">
            <div className="flex items-start gap-2.5">
              <Calendar className="h-5 w-5 text-primary-container shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-label-md text-on-surface-variant">Date & Time</p>
                <p className="text-body-md text-on-surface font-medium mt-0.5">
                  {formatEventDateTime(event.startsAt)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <MapPin className="h-5 w-5 text-primary-container shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-label-md text-on-surface-variant">Venue</p>
                <p className="text-body-md text-on-surface font-medium mt-0.5">
                  {event.venue}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Tag className="h-5 w-5 text-primary-container shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-label-md text-on-surface-variant">Ticket Price</p>
                <p className="text-headline-sm text-on-surface tabular-nums mt-0.5">
                  {formatCurrency(event.ticketPrice)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-outline-variant/60">
            <Button
              variant="primary"
              size="lg"
              disabled={!availability.canBook}
              onClick={() => setIsBookOpen(true)}
            >
              {availability.buttonLabel}
            </Button>
          </div>
        </CardBody>
      </Card>

      {isBookOpen && (
        <BookTicketsModal
          key={event.id}
          event={event}
          isOpen
          onClose={() => setIsBookOpen(false)}
        />
      )}
    </div>
  );
}

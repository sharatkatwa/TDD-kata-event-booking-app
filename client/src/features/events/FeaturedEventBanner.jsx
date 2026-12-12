import { Calendar, MapPin, Sparkles, Ticket } from "lucide-react";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import { Card } from "../../components/ui/Card.jsx";
import {
  formatCurrency,
  formatEventDateTime,
  getCategoryVisual,
  getEventAvailability,
} from "./eventFormatters.js";

export default function FeaturedEventBanner({ event, onViewDetails, onBook }) {
  if (!event) return null;

  const availability = getEventAvailability(event);
  const visual = getCategoryVisual(event.category);

  return (
    <section aria-labelledby="featured-heading">
      <div className="flex items-center justify-between mb-4">
        <h2 id="featured-heading" className="text-headline-md text-on-surface">
          Featured Event
        </h2>
      </div>

      <Card variant="elevated" className="grid grid-cols-1 lg:grid-cols-12">
        <div
          className={`lg:col-span-5 relative min-h-[240px] ${visual.bgClass} flex items-center justify-center p-8`}
        >
          {event.imageUrl ? (
            <img
              src={event.imageUrl}
              alt={event.name}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="text-center text-white">
              <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-xs flex items-center justify-center mx-auto mb-3">
                <Ticket className="h-7 w-7 text-white" aria-hidden="true" />
              </div>
              <p className="text-mono-md text-white/85 tracking-widest uppercase">
                {event.eventCode}
              </p>
            </div>
          )}

          <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-primary text-label-md shadow-xs capitalize">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Featured • {event.category}
          </span>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-primary-container text-label-md">
                <Calendar className="h-4 w-4" aria-hidden="true" />
                {formatEventDateTime(event.startsAt)}
              </span>

              <Badge variant={availability.badgeVariant} className="tabular-nums">
                {availability.badgeText}
              </Badge>
            </div>

            <h3 className="text-headline-lg text-on-surface">{event.name}</h3>

            <div className="flex flex-wrap items-center gap-4 text-on-surface-variant text-body-md pt-1">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {event.venue}
              </span>
              <span className="text-mono-md bg-surface-container-low px-2.5 py-0.5 rounded-md border border-outline-variant/60">
                {event.eventCode}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 border-t border-outline-variant/60">
            <div>
              <span className="text-body-sm text-on-surface-variant block">
                Ticket price
              </span>
              <span className="text-headline-md text-on-surface tabular-nums font-display">
                {formatCurrency(event.ticketPrice)}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={() => onViewDetails(event)}>
                View Details
              </Button>
              <Button
                variant="primary"
                disabled={!availability.canBook}
                onClick={() => onBook(event)}
              >
                {availability.buttonLabel}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </section>
  );
}

import { Calendar, MapPin, Mic2, Music, Ticket, Trophy, Drama } from "lucide-react";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import { Card } from "../../components/ui/Card.jsx";
import {
  formatCurrency,
  formatEventDateTime,
  getCategoryVisual,
  getEventAvailability,
} from "./eventFormatters.js";

function CategoryArtworkIcon({ category = "" }) {
  const normalized = category.toLowerCase();
  if (normalized.includes("concert")) return <Music className="h-10 w-10 text-white/75" aria-hidden="true" />;
  if (normalized.includes("conference")) return <Mic2 className="h-10 w-10 text-white/75" aria-hidden="true" />;
  if (normalized.includes("sport")) return <Trophy className="h-10 w-10 text-white/75" aria-hidden="true" />;
  if (normalized.includes("theatre") || normalized.includes("theater")) {
    return <Drama className="h-10 w-10 text-white/75" aria-hidden="true" />;
  }
  return <Ticket className="h-10 w-10 text-white/75" aria-hidden="true" />;
}

export default function EventCard({ event, onViewDetails, onBook }) {
  const availability = getEventAvailability(event);
  const visual = getCategoryVisual(event.category);

  return (
    <Card
      variant="interactive"
      className={`flex flex-col h-full ${
        availability.canBook ? "" : "opacity-90"
      }`}
    >
      {/* Visual Header */}
      <div
        className={`relative h-44 shrink-0 overflow-hidden ${visual.bgClass} flex items-center justify-center`}
      >
        {event.imageUrl ? (
          <img
            src={event.imageUrl}
            alt={event.name}
            className={`w-full h-full object-cover ${
              availability.canBook ? "" : "grayscale"
            }`}
          />
        ) : (
          <div className="flex flex-col items-center gap-2">
            <CategoryArtworkIcon category={event.category} />
            <span className="text-mono-md text-white/80 tracking-wider uppercase">
              {event.eventCode}
            </span>
          </div>
        )}

        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface text-primary-container text-label-sm shadow-xs capitalize">
          {event.category}
        </span>

        {availability.soldOut && !availability.started && (
          <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-error text-on-error text-label-sm shadow-xs">
            Sold Out
          </span>
        )}

        {availability.started && (
          <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-inverse-surface text-inverse-on-surface text-label-sm shadow-xs">
            Started
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-headline-sm text-on-surface line-clamp-2">
              {event.name}
            </h3>
          </div>

          <p className="inline-flex items-center gap-1.5 text-body-sm text-on-surface-variant">
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{formatEventDateTime(event.startsAt)}</span>
          </p>

          <p className="inline-flex items-center gap-1.5 text-body-sm text-on-surface-variant">
            <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{event.venue}</span>
          </p>
        </div>

        {/* Footer */}
        <div className="flex flex-col gap-3 pt-3 border-t border-outline-variant/60">
          <div className="flex items-center justify-between gap-2">
            <span className="text-headline-sm text-on-surface tabular-nums font-display">
              {formatCurrency(event.ticketPrice)}
            </span>
            <Badge variant={availability.badgeVariant} className="tabular-nums">
              {availability.badgeText}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="md"
              onClick={() => onViewDetails(event)}
              className="w-full"
            >
              View Details
            </Button>

            <Button
              variant={availability.canBook ? "primary" : "secondary"}
              size="md"
              disabled={!availability.canBook}
              onClick={() => onBook(event)}
              className="w-full"
            >
              {availability.buttonLabel}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

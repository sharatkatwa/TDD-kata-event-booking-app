import { useMemo, useState } from "react";
import { SearchX } from "lucide-react";
import EmptyState from "../../components/shared/EmptyState.jsx";
import Button from "../../components/ui/Button.jsx";
import Loader from "../../components/ui/Loader.jsx";
import BookTicketsModal from "../../features/bookings/BookTicketsModal.jsx";
import EventCard from "../../features/events/EventCard.jsx";
import EventDetailsModal from "../../features/events/EventDetailsModal.jsx";
import EventFilters from "../../features/events/EventFilters.jsx";
import FeaturedEventBanner from "../../features/events/FeaturedEventBanner.jsx";
import {
  useSearchEventsQuery,
  useUpcomingEventsQuery,
} from "../../features/events/useEventsQueries.js";
import { getApiErrorMessage } from "../../lib/axios.js";

function mapPriceRange(priceRange) {
  if (priceRange === "under100") return { maxPrice: "99.99" };
  if (priceRange === "100to200") return { minPrice: "100", maxPrice: "200" };
  if (priceRange === "over200") return { minPrice: "200.01" };
  return {};
}

export default function Events() {
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [priceRange, setPriceRange] = useState("all");

  const [detailsEvent, setDetailsEvent] = useState(null);
  const [bookingEvent, setBookingEvent] = useState(null);

  const serverFilters = useMemo(() => {
    const params = {};
    if (category !== "All") {
      params.category = category;
    }
    if (startDate) {
      params.startDate = new Date(`${startDate}T00:00:00`).toISOString();
    }
    if (endDate) {
      params.endDate = new Date(`${endDate}T23:59:59`).toISOString();
    }
    Object.assign(params, mapPriceRange(priceRange));
    return params;
  }, [category, startDate, endDate, priceRange]);

  const hasServerFilters = Object.keys(serverFilters).length > 0;
  const hasActiveFilters = hasServerFilters || Boolean(searchTerm.trim());

  const upcomingQuery = useUpcomingEventsQuery();
  const searchQuery = useSearchEventsQuery(serverFilters, hasServerFilters);

  const activeQuery = hasServerFilters ? searchQuery : upcomingQuery;
  const rawEvents = useMemo(
    () => activeQuery.data ?? [],
    [activeQuery.data],
  );

  const filteredEvents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return rawEvents;

    return rawEvents.filter((event) => {
      const haystack = [
        event.name,
        event.venue,
        event.category,
        event.eventCode,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [rawEvents, searchTerm]);

  const featuredEvent = useMemo(() => {
    if (hasActiveFilters || filteredEvents.length === 0) return null;
    return (
      filteredEvents.find((event) => Number(event.availableSeats) > 0) ??
      filteredEvents[0]
    );
  }, [filteredEvents, hasActiveFilters]);

  const handleClearFilters = () => {
    setSearchTerm("");
    setCategory("All");
    setStartDate("");
    setEndDate("");
    setPriceRange("all");
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Header + Search & Filters */}
      <section className="flex flex-col gap-6">
        <div>
          <h1 className="text-display-lg text-on-surface text-balance">
            Discover Upcoming Events
          </h1>
          <p className="text-body-lg text-on-surface-variant mt-2 max-w-2xl text-pretty">
            Browse curated concerts, industry conferences, championship sports,
            and live theatre with real-time seat availability.
          </p>
        </div>

        <EventFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          category={category}
          onCategoryChange={setCategory}
          startDate={startDate}
          onStartDateChange={setStartDate}
          endDate={endDate}
          onEndDateChange={setEndDate}
          priceRange={priceRange}
          onPriceRangeChange={setPriceRange}
          onClearFilters={handleClearFilters}
          hasActiveFilters={hasActiveFilters}
        />
      </section>

      {activeQuery.isLoading ? (
        <Loader variant="centered" label="Loading upcoming events..." />
      ) : activeQuery.isError ? (
        <div
          role="alert"
          className="p-4 rounded-xl bg-error-container text-on-error-container text-body-md flex items-center justify-between gap-4"
        >
          <span>
            {getApiErrorMessage(activeQuery.error, "Failed to load events")}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => activeQuery.refetch()}
          >
            Retry
          </Button>
        </div>
      ) : (
        <>
          {featuredEvent && (
            <FeaturedEventBanner
              event={featuredEvent}
              onViewDetails={setDetailsEvent}
              onBook={setBookingEvent}
            />
          )}

          <section aria-labelledby="upcoming-heading">
            <div className="flex items-center justify-between mb-5">
              <h2
                id="upcoming-heading"
                className="text-headline-md text-on-surface"
              >
                Upcoming Events
              </h2>
              <span className="text-body-md text-on-surface-variant tabular-nums">
                Showing {filteredEvents.length}{" "}
                {filteredEvents.length === 1 ? "event" : "events"}
              </span>
            </div>

            {filteredEvents.length === 0 ? (
              <EmptyState
                icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
                title="No matching events"
                description="Try clearing your search query or adjusting the category, date, and price filters."
                action={
                  hasActiveFilters ? (
                    <Button variant="outline" onClick={handleClearFilters}>
                      Reset filters
                    </Button>
                  ) : null
                }
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {filteredEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onViewDetails={setDetailsEvent}
                    onBook={setBookingEvent}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <EventDetailsModal
        event={detailsEvent}
        isOpen={Boolean(detailsEvent)}
        onClose={() => setDetailsEvent(null)}
        onBook={(ev) => setBookingEvent(ev)}
      />

      {bookingEvent && (
        <BookTicketsModal
          key={bookingEvent.id}
          event={bookingEvent}
          isOpen
          onClose={() => setBookingEvent(null)}
        />
      )}
    </div>
  );
}

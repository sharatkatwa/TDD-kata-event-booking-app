import { useMemo } from "react";
import {
  AlertTriangle,
  Armchair,
  ArrowRight,
  Calendar,
  Plus,
  TicketX,
} from "lucide-react";
import { Link } from "react-router";
import Badge from "../../components/ui/Badge.jsx";
import { Card, CardBody, CardHeader } from "../../components/ui/Card.jsx";
import Loader from "../../components/ui/Loader.jsx";
import {
  formatCurrency,
  formatEventDateTime,
} from "../../features/events/eventFormatters.js";
import { useUpcomingEventsQuery } from "../../features/events/useEventsQueries.js";

export default function Dashboard() {
  const eventsQuery = useUpcomingEventsQuery();
  const events = useMemo(() => eventsQuery.data ?? [], [eventsQuery.data]);

  const metrics = useMemo(() => {
    let totalSeats = 0;
    let lowStockCount = 0;
    let soldOutCount = 0;
    const byCategory = {};

    for (const ev of events) {
      const seats = Number(ev.availableSeats ?? 0);
      totalSeats += seats;
      if (seats === 0) {
        soldOutCount += 1;
      } else if (seats <= 10) {
        lowStockCount += 1;
      }
      const key = (ev.category || "other").toLowerCase();
      byCategory[key] = (byCategory[key] ?? 0) + 1;
    }

    return {
      totalEvents: events.length,
      totalSeats,
      lowStockCount,
      soldOutCount,
      categories: Object.entries(byCategory),
    };
  }, [events]);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-headline-lg text-on-surface">Admin Dashboard</h1>
          <p className="text-body-md text-on-surface-variant mt-1">
            Monitor upcoming inventory, low-seat alerts, and quick event actions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/events?create=1"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary-container text-on-primary text-label-lg hover:bg-primary transition-colors shadow-xs"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create Event
          </Link>
          <Link
            to="/admin/events"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-outline-variant bg-surface text-on-surface text-label-lg hover:bg-surface-container-low transition-colors"
          >
            Manage Events
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {eventsQuery.isLoading ? (
        <Loader variant="centered" label="Loading dashboard metrics..." />
      ) : (
        <>
          <section
            aria-label="Dashboard KPIs"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            <Card variant="elevated" className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-label-md text-on-surface-variant">
                  Upcoming Events
                </span>
                <Calendar
                  className="h-5 w-5 text-primary-container"
                  aria-hidden="true"
                />
              </div>
              <p className="text-headline-lg font-display tabular-nums text-on-surface">
                {metrics.totalEvents}
              </p>
            </Card>

            <Card variant="elevated" className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-label-md text-on-surface-variant">
                  Available Seats
                </span>
                <Armchair
                  className="h-5 w-5 text-success"
                  aria-hidden="true"
                />
              </div>
              <p className="text-headline-lg font-display tabular-nums text-on-surface">
                {metrics.totalSeats}
              </p>
            </Card>

            <Card variant="elevated" className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-label-md text-on-surface-variant">
                  Low Stock (≤10)
                </span>
                <AlertTriangle
                  className="h-5 w-5 text-warning"
                  aria-hidden="true"
                />
              </div>
              <p className="text-headline-lg font-display tabular-nums text-on-surface">
                {metrics.lowStockCount}
              </p>
            </Card>

            <Card variant="elevated" className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-label-md text-on-surface-variant">
                  Sold Out
                </span>
                <TicketX className="h-5 w-5 text-error" aria-hidden="true" />
              </div>
              <p className="text-headline-lg font-display tabular-nums text-on-surface">
                {metrics.soldOutCount}
              </p>
            </Card>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card variant="elevated" className="lg:col-span-2">
              <CardHeader className="flex items-center justify-between">
                <h2 className="text-headline-sm text-on-surface">
                  Upcoming Schedule
                </h2>
                <Link
                  to="/admin/events"
                  className="text-label-md text-primary-container hover:text-primary"
                >
                  View all
                </Link>
              </CardHeader>
              <CardBody className="divide-y divide-outline-variant/60 p-0">
                {events.length === 0 ? (
                  <p className="p-6 text-body-md text-on-surface-variant">
                    No upcoming events scheduled yet.
                  </p>
                ) : (
                  events.slice(0, 5).map((ev) => (
                    <div
                      key={ev.id}
                      className="px-6 py-4 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-label-lg text-on-surface truncate">
                          {ev.name}
                        </p>
                        <p className="text-body-sm text-on-surface-variant">
                          {formatEventDateTime(ev.startsAt)} • {ev.venue}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-mono-md tabular-nums text-on-surface">
                          {formatCurrency(ev.ticketPrice)}
                        </span>
                        <Badge
                          variant={
                            ev.availableSeats === 0
                              ? "error"
                              : ev.availableSeats <= 10
                                ? "warning"
                                : "success"
                          }
                          className="tabular-nums"
                        >
                          {ev.availableSeats} seats
                        </Badge>
                      </div>
                    </div>
                  ))
                )}
              </CardBody>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <h2 className="text-headline-sm text-on-surface">
                  By Category
                </h2>
              </CardHeader>
              <CardBody className="flex flex-col gap-3">
                {metrics.categories.length === 0 ? (
                  <p className="text-body-md text-on-surface-variant">
                    No categories yet.
                  </p>
                ) : (
                  metrics.categories.map(([cat, count]) => (
                    <div
                      key={cat}
                      className="flex items-center justify-between py-2 border-b border-outline-variant/40 last:border-none"
                    >
                      <span className="text-body-md capitalize text-on-surface">
                        {cat}
                      </span>
                      <Badge variant="primary" className="tabular-nums">
                        {count}
                      </Badge>
                    </div>
                  ))
                )}
              </CardBody>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

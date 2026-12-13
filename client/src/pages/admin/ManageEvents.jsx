import { useMemo, useState } from "react";
import {
  Armchair,
  Calendar,
  CalendarPlus,
  Pencil,
  Plus,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { useSearchParams } from "react-router";
import EmptyState from "../../components/shared/EmptyState.jsx";
import Badge from "../../components/ui/Badge.jsx";
import Button from "../../components/ui/Button.jsx";
import { Card } from "../../components/ui/Card.jsx";
import Loader from "../../components/ui/Loader.jsx";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "../../components/ui/Table.jsx";
import AddSeatsModal from "../../features/events/AddSeatsModal.jsx";
import DeleteEventModal from "../../features/events/DeleteEventModal.jsx";
import EventFormModal from "../../features/events/EventFormModal.jsx";
import {
  formatCurrency,
  formatEventDateTime,
} from "../../features/events/eventFormatters.js";
import { useUpcomingEventsQuery } from "../../features/events/useEventsQueries.js";
import { getApiErrorMessage } from "../../lib/axios.js";

export default function ManageEvents() {
  const [searchParams, setSearchParams] = useSearchParams();
  const wantsCreateFromQuery = searchParams.get("create") === "1";

  const [formState, setFormState] = useState({ open: false, event: null });
  const [seatsEvent, setSeatsEvent] = useState(null);
  const [deleteEvent, setDeleteEvent] = useState(null);

  const eventsQuery = useUpcomingEventsQuery();
  const events = useMemo(() => eventsQuery.data ?? [], [eventsQuery.data]);

  const stats = useMemo(() => {
    const totalSeats = events.reduce(
      (sum, item) => sum + Number(item.availableSeats ?? 0),
      0,
    );
    return {
      totalEvents: events.length,
      upcomingEvents: events.length,
      totalSeats,
    };
  }, [events]);

  const isFormOpen = formState.open || wantsCreateFromQuery;
  const formEvent = formState.open ? formState.event : null;

  const openCreateModal = () => {
    setFormState({ open: true, event: null });
  };

  const openEditModal = (event) => {
    if (wantsCreateFromQuery) {
      setSearchParams({}, { replace: true });
    }
    setFormState({ open: true, event });
  };

  const closeFormModal = () => {
    setFormState({ open: false, event: null });
    if (wantsCreateFromQuery) {
      setSearchParams({}, { replace: true });
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-headline-lg text-on-surface">Event Management</h1>
          <p className="text-body-md text-on-surface-variant mt-1">
            Create upcoming events, update pricing, and allocate additional seat
            inventory.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={openCreateModal}
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          className="self-start sm:self-auto"
        >
          Create Event
        </Button>
      </div>

      {/* Summary Cards */}
      <section
        aria-label="Inventory summary"
        className="grid grid-cols-1 sm:grid-cols-3 gap-5"
      >
        <Card variant="elevated" className="p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-label-md text-on-surface-variant">
              Total Events
            </h2>
            <Calendar
              className="h-5 w-5 text-primary-container"
              aria-hidden="true"
            />
          </div>
          <p
            data-testid="admin-total-events"
            className="text-headline-lg text-on-surface tabular-nums font-display"
          >
            {stats.totalEvents}
          </p>
        </Card>

        <Card variant="elevated" className="p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-label-md text-on-surface-variant">
              Upcoming Events
            </h2>
            <TrendingUp className="h-5 w-5 text-success" aria-hidden="true" />
          </div>
          <p
            data-testid="admin-upcoming-events"
            className="text-headline-lg text-on-surface tabular-nums font-display"
          >
            {stats.upcomingEvents}
          </p>
        </Card>

        <Card variant="elevated" className="p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-label-md text-on-surface-variant">
              Total Available Seats
            </h2>
            <Armchair
              className="h-5 w-5 text-primary-container"
              aria-hidden="true"
            />
          </div>
          <p
            data-testid="admin-total-seats"
            className="text-headline-lg text-on-surface tabular-nums font-display"
          >
            {stats.totalSeats}
          </p>
        </Card>
      </section>

      {/* Events Management Table */}
      <section aria-label="Events table">
        {eventsQuery.isLoading ? (
          <Loader variant="centered" label="Loading event inventory..." />
        ) : eventsQuery.isError ? (
          <div
            role="alert"
            className="p-4 rounded-xl bg-error-container text-on-error-container text-body-md flex items-center justify-between gap-4"
          >
            <span>
              {getApiErrorMessage(eventsQuery.error, "Failed to load events")}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => eventsQuery.refetch()}
            >
              Retry
            </Button>
          </div>
        ) : events.length === 0 ? (
          <EmptyState
            icon={<CalendarPlus className="h-6 w-6" aria-hidden="true" />}
            title="No upcoming events"
            description="Create your first event to start selling tickets on Eventra."
            action={
              <Button
                variant="primary"
                onClick={openCreateModal}
                leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              >
                Create Event
              </Button>
            }
          />
        ) : (
          <Table className="min-w-[900px]">
            <TableHead>
              <TableRow>
                <TableHeaderCell>Event Name</TableHeaderCell>
                <TableHeaderCell>Event Code</TableHeaderCell>
                <TableHeaderCell>Category</TableHeaderCell>
                <TableHeaderCell>Date</TableHeaderCell>
                <TableHeaderCell>Venue</TableHeaderCell>
                <TableHeaderCell>Ticket Price</TableHeaderCell>
                <TableHeaderCell>Available Seats</TableHeaderCell>
                <TableHeaderCell className="text-right">
                  Actions
                </TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {events.map((event) => {
                const seats = Number(event.availableSeats ?? 0);
                const seatColorClass =
                  seats === 0
                    ? "text-error font-semibold"
                    : seats <= 10
                      ? "text-warning font-semibold"
                      : "text-on-surface";

                return (
                  <TableRow key={event.id} interactive>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        {event.imageUrl && (
                          <img
                            src={event.imageUrl}
                            alt={event.name}
                            className="h-9 w-9 rounded-lg object-cover border border-outline-variant shrink-0"
                          />
                        )}
                        <span>{event.name}</span>
                      </div>
                    </TableCell>
                    <TableCell mono className="text-on-surface-variant">
                      {event.eventCode}
                    </TableCell>
                    <TableCell>
                      <Badge variant="primary" className="capitalize">
                        {event.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-on-surface-variant tabular-nums">
                      {formatEventDateTime(event.startsAt)}
                    </TableCell>
                    <TableCell className="text-on-surface-variant">
                      {event.venue}
                    </TableCell>
                    <TableCell mono className="tabular-nums">
                      {formatCurrency(event.ticketPrice)}
                    </TableCell>
                    <TableCell mono className={`tabular-nums ${seatColorClass}`}>
                      {seats}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSeatsEvent(event)}
                        >
                          Add Seats
                        </Button>
                        <button
                          type="button"
                          onClick={() => openEditModal(event)}
                          aria-label={`Edit ${event.name}`}
                          className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-primary-container transition-colors"
                        >
                          <Pencil className="h-[18px] w-[18px]" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteEvent(event)}
                          aria-label={`Delete ${event.name}`}
                          className="p-1.5 rounded-lg text-on-surface-variant hover:bg-error-container/50 hover:text-error transition-colors"
                        >
                          <Trash2 className="h-[18px] w-[18px]" aria-hidden="true" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </section>

      {isFormOpen && (
        <EventFormModal
          key={formEvent?.id ?? "create"}
          event={formEvent}
          isOpen
          onClose={closeFormModal}
        />
      )}

      {seatsEvent && (
        <AddSeatsModal
          key={seatsEvent.id}
          event={seatsEvent}
          isOpen
          onClose={() => setSeatsEvent(null)}
        />
      )}

      {deleteEvent && (
        <DeleteEventModal
          key={deleteEvent.id}
          event={deleteEvent}
          isOpen
          onClose={() => setDeleteEvent(null)}
        />
      )}
    </div>
  );
}

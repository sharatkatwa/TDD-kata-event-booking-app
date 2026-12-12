import { useMemo, useState } from "react";
import { CheckCircle2, ReceiptText, Ticket, XCircle } from "lucide-react";
import { Link } from "react-router";
import EmptyState from "../../components/shared/EmptyState.jsx";
import Button from "../../components/ui/Button.jsx";
import { Card } from "../../components/ui/Card.jsx";
import Loader from "../../components/ui/Loader.jsx";
import BookingCard from "../../features/bookings/BookingCard.jsx";
import CancelBookingModal from "../../features/bookings/CancelBookingModal.jsx";
import { useMyBookingsQuery } from "../../features/bookings/useBookingQueries.js";
import { getApiErrorMessage } from "../../lib/axios.js";

export default function MyBookings() {
  const [bookingToCancel, setBookingToCancel] = useState(null);
  const bookingsQuery = useMyBookingsQuery();

  const bookings = useMemo(
    () => bookingsQuery.data ?? [],
    [bookingsQuery.data],
  );

  const stats = useMemo(() => {
    let confirmed = 0;
    let cancelled = 0;
    for (const item of bookings) {
      if (item.status === "CANCELLED") {
        cancelled += 1;
      } else {
        confirmed += 1;
      }
    }
    return {
      total: bookings.length,
      confirmed,
      cancelled,
    };
  }, [bookings]);

  return (
    <div className="flex flex-col gap-8">
      {/* Page Header */}
      <div>
        <h1 className="text-headline-lg text-on-surface">My Bookings</h1>
        <p className="text-body-md text-on-surface-variant mt-1">
          View your upcoming event passes, booking references, and cancellation
          history.
        </p>
      </div>

      {/* Summary Cards */}
      <section
        aria-label="Booking summary"
        className="grid grid-cols-1 sm:grid-cols-3 gap-5"
      >
        <Card variant="elevated" className="p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-label-md text-on-surface-variant">
              Total Bookings
            </h2>
            <ReceiptText
              className="h-5 w-5 text-primary-container"
              aria-hidden="true"
            />
          </div>
          <p
            data-testid="stat-total"
            className="text-headline-lg text-on-surface tabular-nums font-display"
          >
            {stats.total}
          </p>
        </Card>

        <Card variant="elevated" className="p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-label-md text-on-surface-variant">Confirmed</h2>
            <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />
          </div>
          <p
            data-testid="stat-confirmed"
            className="text-headline-lg text-on-surface tabular-nums font-display"
          >
            {stats.confirmed}
          </p>
        </Card>

        <Card variant="elevated" className="p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-label-md text-on-surface-variant">Cancelled</h2>
            <XCircle className="h-5 w-5 text-error" aria-hidden="true" />
          </div>
          <p
            data-testid="stat-cancelled"
            className="text-headline-lg text-on-surface tabular-nums font-display"
          >
            {stats.cancelled}
          </p>
        </Card>
      </section>

      {/* Booking History List */}
      {bookingsQuery.isLoading ? (
        <Loader variant="centered" label="Loading your bookings..." />
      ) : bookingsQuery.isError ? (
        <div
          role="alert"
          className="p-4 rounded-xl bg-error-container text-on-error-container text-body-md flex items-center justify-between gap-4"
        >
          <span>
            {getApiErrorMessage(bookingsQuery.error, "Failed to load bookings")}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => bookingsQuery.refetch()}
          >
            Retry
          </Button>
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<Ticket className="h-6 w-6" aria-hidden="true" />}
          title="No bookings yet"
          description="When you reserve tickets for upcoming concerts, conferences, or sports events, your passes will appear here."
          action={
            <Link
              to="/events"
              className="inline-flex items-center justify-center h-10 px-5 rounded-lg bg-primary-container text-on-primary text-label-lg hover:bg-primary transition-colors shadow-xs"
            >
              Explore Events
            </Link>
          }
        />
      ) : (
        <section aria-label="Booking history" className="flex flex-col gap-4">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onRequestCancel={setBookingToCancel}
            />
          ))}
        </section>
      )}

      {bookingToCancel && (
        <CancelBookingModal
          key={bookingToCancel.id}
          booking={bookingToCancel}
          isOpen
          onClose={() => setBookingToCancel(null)}
        />
      )}
    </div>
  );
}

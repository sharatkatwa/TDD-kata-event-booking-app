import type {
  BookingResponse,
  BookingWithEventEntity,
} from "../../types/booking.js";
import { ApiError } from "../../utils/apiError.js";
import type { BookingRepository } from "./booking.repository.js";

/**
 * Business logic for ticket booking, listing user bookings, and cancellations.
 */
export class BookingService {
  constructor(private readonly bookingRepository: BookingRepository) {}

  private toBookingResponse(booking: BookingWithEventEntity): BookingResponse {
    return {
      id: booking.id,
      userId: booking.userId,
      eventId: booking.eventId,
      tickets: booking.tickets,
      ticketPriceAtBooking: Number(booking.ticketPriceAtBooking),
      totalPrice: Number(booking.totalPrice),
      status: booking.status,
      bookedAt: booking.bookedAt,
      cancelledAt: booking.cancelledAt,
      event: {
        id: booking.event.id,
        eventCode: booking.event.eventCode,
        name: booking.event.name,
        venue: booking.event.venue,
        category: booking.event.category,
        startsAt: booking.event.startsAt,
        ticketPrice: Number(booking.event.ticketPrice),
      },
    };
  }

  private parseTicketCount(tickets: unknown): number {
    if (
      typeof tickets !== "number" ||
      !Number.isInteger(tickets) ||
      tickets < 1
    ) {
      throw new ApiError(400, "tickets must be a whole number of at least 1");
    }
    return tickets;
  }

  async bookTickets(
    userId: string,
    eventId: string,
    ticketsInput: unknown,
  ): Promise<BookingResponse> {
    const tickets = this.parseTicketCount(ticketsInput);

    const event = await this.bookingRepository.findEventById(eventId);
    if (!event) {
      throw new ApiError(404, "Event not found");
    }

    if (event.startsAt.getTime() <= Date.now()) {
      throw new ApiError(400, "Cannot book tickets for a past event");
    }

    if (tickets > event.availableSeats) {
      throw new ApiError(400, "Not enough seats available");
    }

    const ticketPriceAtBooking = Number(event.ticketPrice);
    const totalPrice = Number((ticketPriceAtBooking * tickets).toFixed(2));

    const booking = await this.bookingRepository.createBookingWithSeatDecrement({
      userId,
      eventId,
      tickets,
      ticketPriceAtBooking,
      totalPrice,
    });

    if (!booking) {
      throw new ApiError(400, "Not enough seats available");
    }

    return this.toBookingResponse(booking);
  }

  async getMyBookings(userId: string): Promise<BookingResponse[]> {
    const bookings = await this.bookingRepository.findBookingsByUserId(userId);
    return bookings.map((booking) => this.toBookingResponse(booking));
  }

  async cancelBooking(
    userId: string,
    bookingId: string,
  ): Promise<BookingResponse> {
    const booking = await this.bookingRepository.findBookingById(bookingId);
    if (!booking) {
      throw new ApiError(404, "Booking not found");
    }

    if (booking.userId !== userId) {
      throw new ApiError(403, "You can only cancel your own bookings");
    }

    if (booking.status === "CANCELLED") {
      throw new ApiError(400, "Booking is already cancelled");
    }

    if (booking.event.startsAt.getTime() <= Date.now()) {
      throw new ApiError(400, "Cannot cancel booking after event has started");
    }

    const cancelled = await this.bookingRepository.cancelBookingAndRestoreSeats(
      bookingId,
      new Date(),
    );

    if (!cancelled) {
      throw new ApiError(400, "Booking is already cancelled");
    }

    return this.toBookingResponse(cancelled);
  }
}

import { db } from "../../config/database.js";
import type { BookingWithEventEntity } from "../../types/booking.js";
import type { EventEntity } from "../../types/event.js";

export interface CreateBookingData {
  userId: string;
  eventId: string;
  tickets: number;
  ticketPriceAtBooking: number;
  totalPrice: number;
}

export interface BookingRepository {
  findEventById(eventId: string): Promise<EventEntity | null>;
  createBookingWithSeatDecrement(
    data: CreateBookingData,
  ): Promise<BookingWithEventEntity | null>;
  findBookingsByUserId(userId: string): Promise<BookingWithEventEntity[]>;
  findBookingById(bookingId: string): Promise<BookingWithEventEntity | null>;
  cancelBookingAndRestoreSeats(
    bookingId: string,
    cancelledAt: Date,
  ): Promise<BookingWithEventEntity | null>;
}

/**
 * PostgreSQL/Prisma 8 implementation of BookingRepository using transactions
 * for atomic seat reservation and cancellation restoration.
 */
export class PrismaBookingRepository implements BookingRepository {
  async findEventById(eventId: string): Promise<EventEntity | null> {
    return db.orm.public.Event.where({ id: eventId })
      .where((e) => e.deletedAt.isNull())
      .first();
  }

  async createBookingWithSeatDecrement(
    data: CreateBookingData,
  ): Promise<BookingWithEventEntity | null> {
    return db.transaction(async (tx) => {
      const event = await tx.orm.public.Event.where({ id: data.eventId })
        .where((e) => e.deletedAt.isNull())
        .forUpdate()
        .first();

      if (!event || event.availableSeats < data.tickets) {
        return null;
      }

      const updatedEvent = await tx.orm.public.Event.where({
        id: data.eventId,
      }).update({
        availableSeats: event.availableSeats - data.tickets,
      });

      const booking = await tx.orm.public.Booking.create({
        userId: data.userId,
        eventId: data.eventId,
        tickets: data.tickets,
        ticketPriceAtBooking: data.ticketPriceAtBooking.toFixed(2),
        totalPrice: data.totalPrice.toFixed(2),
        status: "CONFIRMED",
      });

      return {
        ...booking,
        event: updatedEvent ?? event,
      };
    });
  }

  async findBookingsByUserId(
    userId: string,
  ): Promise<BookingWithEventEntity[]> {
    return db.orm.public.Booking.where({ userId })
      .include("event")
      .orderBy((b) => b.bookedAt.desc())
      .all();
  }

  async findBookingById(
    bookingId: string,
  ): Promise<BookingWithEventEntity | null> {
    return db.orm.public.Booking.where({ id: bookingId })
      .include("event")
      .first();
  }

  async cancelBookingAndRestoreSeats(
    bookingId: string,
    cancelledAt: Date,
  ): Promise<BookingWithEventEntity | null> {
    return db.transaction(async (tx) => {
      const booking = await tx.orm.public.Booking.where({ id: bookingId })
        .forUpdate()
        .first();

      if (!booking || booking.status === "CANCELLED") {
        return null;
      }

      const event = await tx.orm.public.Event.where({ id: booking.eventId })
        .forUpdate()
        .first();

      if (!event) {
        return null;
      }

      const updatedBooking = await tx.orm.public.Booking.where({
        id: bookingId,
      }).update({
        status: "CANCELLED",
        cancelledAt,
      });

      if (!updatedBooking) {
        return null;
      }

      const updatedEvent = await tx.orm.public.Event.where({
        id: booking.eventId,
      }).update({
        availableSeats: event.availableSeats + booking.tickets,
      });

      return {
        ...updatedBooking,
        event: updatedEvent ?? event,
      };
    });
  }
}

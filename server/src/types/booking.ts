import type { Models } from "../prisma/contract.d.js";
import type { EventEntity } from "./event.js";

export type BookingStatus = Models.public_Booking["status"];

export type BookingEntity = Omit<
  Models.public_Booking,
  "user" | "event" | "ticketPriceAtBooking" | "totalPrice"
> & {
  ticketPriceAtBooking: string;
  totalPrice: string;
};

export type BookingWithEventEntity = BookingEntity & {
  event: EventEntity;
};

export type BookingEventSummary = {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  startsAt: Date;
  ticketPrice: number;
};

export type BookingResponse = {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  ticketPriceAtBooking: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: Date;
  cancelledAt: Date | null;
  event: BookingEventSummary;
};

export type BookTicketsRequest = {
  tickets: number;
};

import type { Models } from "../prisma/contract.d.js";

export type EventEntity = Omit<
  Models.public_Event,
  "bookings" | "ticketPrice"
> & {
  ticketPrice: string;
};

export type EventResponse = Omit<EventEntity, "ticketPrice" | "deletedAt"> & {
  ticketPrice: number;
};

export type CreateEventRequest = {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  imageUrl?: string | null;
  startsAt: string | Date;
  ticketPrice: number;
  availableSeats: number;
};

export type UpdateEventRequest = Partial<CreateEventRequest>;

export type EventSearchQuery = {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number | string;
  maxPrice?: number | string;
};

export type EventSearchFilters = {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: Date;
  endDate?: Date;
  minPrice?: number;
  maxPrice?: number;
};

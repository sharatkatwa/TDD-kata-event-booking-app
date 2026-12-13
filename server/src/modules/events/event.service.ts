import type {
  CreateEventRequest,
  EventEntity,
  EventResponse,
  EventSearchFilters,
  EventSearchQuery,
  UpdateEventRequest,
} from "../../types/event.js";
import { ApiError } from "../../utils/apiError.js";
import type { EventRepository, EventUpdateData } from "./event.repository.js";

/**
 * Business logic for creating, searching, updating, deleting, and managing seats for events.
 */
export class EventService {
  constructor(private readonly eventRepository: EventRepository) {}

  private toEventResponse(event: EventEntity): EventResponse {
    return {
      id: event.id,
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      imageUrl: event.imageUrl ?? null,
      startsAt: event.startsAt,
      ticketPrice: Number(event.ticketPrice),
      availableSeats: event.availableSeats,
      createdAt: event.createdAt,
      updatedAt: event.updatedAt,
    };
  }

  private parseOptionalImageUrl(value: unknown): string | null | undefined {
    if (value === undefined) {
      return undefined;
    }
    if (value === null) {
      return null;
    }
    if (typeof value !== "string") {
      throw new ApiError(400, "imageUrl must be a valid HTTP/HTTPS URL");
    }
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        throw new Error("Unsupported protocol");
      }
      return trimmed;
    } catch {
      throw new ApiError(400, "imageUrl must be a valid HTTP/HTTPS URL");
    }
  }

  private parseRequiredText(value: unknown, fieldName: string): string {
    if (typeof value !== "string" || !value.trim()) {
      throw new ApiError(400, `${fieldName} is required`);
    }
    return value.trim();
  }

  private parseNonNegativePrice(value: unknown): number {
    const parsed = Number(value);
    if (
      value === undefined ||
      value === null ||
      value === "" ||
      !Number.isFinite(parsed) ||
      parsed < 0
    ) {
      throw new ApiError(400, "ticketPrice must be a non-negative number");
    }
    return parsed;
  }

  private parseWholeSeats(value: unknown, min: number, fieldName: string): number {
    const parsed = Number(value);
    if (
      value === undefined ||
      value === null ||
      value === "" ||
      !Number.isInteger(parsed) ||
      parsed < min
    ) {
      throw new ApiError(
        400,
        `${fieldName} must be a whole number of at least ${min}`,
      );
    }
    return parsed;
  }

  private parseDate(value: unknown, fieldName: string): Date {
    const date = value instanceof Date ? value : new Date(String(value ?? ""));
    if (!value || Number.isNaN(date.getTime())) {
      throw new ApiError(400, `${fieldName} must be a valid date`);
    }
    return date;
  }

  async createEvent(input: CreateEventRequest): Promise<EventResponse> {
    const eventCode = this.parseRequiredText(input.eventCode, "eventCode");
    const name = this.parseRequiredText(input.name, "name");
    const venue = this.parseRequiredText(input.venue, "venue");
    const category = this.parseRequiredText(input.category, "category");
    const imageUrl = this.parseOptionalImageUrl(input.imageUrl);
    const startsAt = this.parseDate(input.startsAt, "startsAt");
    const ticketPrice = this.parseNonNegativePrice(input.ticketPrice);
    const availableSeats = this.parseWholeSeats(
      input.availableSeats,
      0,
      "availableSeats",
    );

    if (startsAt.getTime() <= Date.now()) {
      throw new ApiError(400, "startsAt must be in the future");
    }

    const existing = await this.eventRepository.findByEventCode(eventCode);
    if (existing) {
      throw new ApiError(409, "Event code already exists");
    }

    const created = await this.eventRepository.create({
      eventCode,
      name,
      venue,
      category,
      imageUrl: imageUrl ?? null,
      startsAt,
      ticketPrice,
      availableSeats,
    });

    return this.toEventResponse(created);
  }

  async listUpcomingEvents(): Promise<EventResponse[]> {
    const events = await this.eventRepository.findUpcoming(new Date());
    return events.map((event) => this.toEventResponse(event));
  }

  async searchEvents(query: EventSearchQuery): Promise<EventResponse[]> {
    const filters: EventSearchFilters = {};

    if (typeof query.name === "string" && query.name.trim()) {
      filters.name = query.name.trim();
    }
    if (typeof query.venue === "string" && query.venue.trim()) {
      filters.venue = query.venue.trim();
    }
    if (typeof query.category === "string" && query.category.trim()) {
      filters.category = query.category.trim();
    }
    if (query.startDate) {
      filters.startDate = this.parseDate(query.startDate, "startDate");
    }
    if (query.endDate) {
      filters.endDate = this.parseDate(query.endDate, "endDate");
    }
    if (
      filters.startDate &&
      filters.endDate &&
      filters.startDate.getTime() > filters.endDate.getTime()
    ) {
      throw new ApiError(400, "startDate cannot be after endDate");
    }

    if (query.minPrice !== undefined && query.minPrice !== "") {
      filters.minPrice = this.parseNonNegativePrice(query.minPrice);
    }
    if (query.maxPrice !== undefined && query.maxPrice !== "") {
      filters.maxPrice = this.parseNonNegativePrice(query.maxPrice);
    }
    if (
      filters.minPrice !== undefined &&
      filters.maxPrice !== undefined &&
      filters.minPrice > filters.maxPrice
    ) {
      throw new ApiError(400, "minPrice cannot exceed maxPrice");
    }

    const events = await this.eventRepository.search(filters);
    return events.map((event) => this.toEventResponse(event));
  }

  async updateEvent(
    id: string,
    input: UpdateEventRequest,
  ): Promise<EventResponse> {
    const existing = await this.eventRepository.findById(id);
    if (!existing) {
      throw new ApiError(404, "Event not found");
    }

    const updateData: EventUpdateData = {};

    if (input.eventCode !== undefined) {
      const nextCode = this.parseRequiredText(input.eventCode, "eventCode");
      const duplicate = await this.eventRepository.findByEventCode(nextCode);
      if (duplicate && duplicate.id !== id) {
        throw new ApiError(409, "Event code already exists");
      }
      updateData.eventCode = nextCode;
    }

    if (input.name !== undefined) {
      updateData.name = this.parseRequiredText(input.name, "name");
    }
    if (input.venue !== undefined) {
      updateData.venue = this.parseRequiredText(input.venue, "venue");
    }
    if (input.category !== undefined) {
      updateData.category = this.parseRequiredText(input.category, "category");
    }
    if (input.imageUrl !== undefined) {
      updateData.imageUrl = this.parseOptionalImageUrl(input.imageUrl) ?? null;
    }
    if (input.startsAt !== undefined) {
      updateData.startsAt = this.parseDate(input.startsAt, "startsAt");
    }
    if (input.ticketPrice !== undefined) {
      updateData.ticketPrice = this.parseNonNegativePrice(input.ticketPrice);
    }
    if (input.availableSeats !== undefined) {
      updateData.availableSeats = this.parseWholeSeats(
        input.availableSeats,
        0,
        "availableSeats",
      );
    }

    const updated = await this.eventRepository.update(id, updateData);
    if (!updated) {
      throw new ApiError(404, "Event not found");
    }

    return this.toEventResponse(updated);
  }

  async deleteEvent(id: string): Promise<void> {
    const existing = await this.eventRepository.findById(id);
    if (!existing) {
      throw new ApiError(404, "Event not found");
    }

    await this.eventRepository.softDelete(id);
  }

  async addSeats(id: string, seats: unknown): Promise<EventResponse> {
    const seatsToAdd = this.parseWholeSeats(seats, 1, "seats");

    const existing = await this.eventRepository.findById(id);
    if (!existing) {
      throw new ApiError(404, "Event not found");
    }

    const updated = await this.eventRepository.addSeats(id, seatsToAdd);
    if (!updated) {
      throw new ApiError(404, "Event not found");
    }

    return this.toEventResponse(updated);
  }
}

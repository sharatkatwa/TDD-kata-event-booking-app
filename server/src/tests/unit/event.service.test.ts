import { describe, it, expect, vi, type Mock } from "vitest";
import type { EventRepository } from "../../modules/events/event.repository.js";
import { EventService } from "../../modules/events/event.service.js";
import { ApiError } from "../../utils/apiError.js";
import {
  createEventInput,
  futureEventDate,
  pastEventDate,
  storedEvent,
} from "./constants.js";

type MockEventRepository = {
  [K in keyof EventRepository]: Mock<EventRepository[K]>;
};

const createMockEventRepository = (
  overrides: Partial<MockEventRepository> = {},
): MockEventRepository => ({
  findById: vi.fn<EventRepository["findById"]>().mockResolvedValue(storedEvent),
  findByEventCode: vi
    .fn<EventRepository["findByEventCode"]>()
    .mockResolvedValue(null),
  create: vi.fn<EventRepository["create"]>().mockResolvedValue(storedEvent),
  findUpcoming: vi
    .fn<EventRepository["findUpcoming"]>()
    .mockResolvedValue([storedEvent]),
  search: vi.fn<EventRepository["search"]>().mockResolvedValue([storedEvent]),
  update: vi.fn<EventRepository["update"]>().mockResolvedValue(storedEvent),
  softDelete: vi
    .fn<EventRepository["softDelete"]>()
    .mockResolvedValue({ ...storedEvent, deletedAt: new Date() }),
  addSeats: vi.fn<EventRepository["addSeats"]>().mockResolvedValue({
    ...storedEvent,
    availableSeats: storedEvent.availableSeats + 50,
  }),
  ...overrides,
});

describe("EventService", () => {
  describe("createEvent", () => {
    it("should create a new event when input is valid and eventCode is unique", async () => {
      const mockRepo = createMockEventRepository();
      const service = new EventService(mockRepo);

      const result = await service.createEvent(createEventInput);

      expect(mockRepo.findByEventCode).toHaveBeenCalledWith(
        createEventInput.eventCode,
      );
      expect(mockRepo.create).toHaveBeenCalledTimes(1);
      expect(result).toMatchObject({
        id: storedEvent.id,
        eventCode: storedEvent.eventCode,
        name: storedEvent.name,
        venue: storedEvent.venue,
        category: storedEvent.category,
        ticketPrice: 1500,
        availableSeats: 100,
      });
    });

    it("should reject creating an event if eventCode already exists", async () => {
      const mockRepo = createMockEventRepository({
        findByEventCode: vi.fn().mockResolvedValue(storedEvent),
      });
      const service = new EventService(mockRepo);

      await expect(service.createEvent(createEventInput)).rejects.toMatchObject({
        statusCode: 409,
        message: "Event code already exists",
      });
      expect(mockRepo.create).not.toHaveBeenCalled();
    });

    it("should reject creating an event with missing required fields", async () => {
      const mockRepo = createMockEventRepository();
      const service = new EventService(mockRepo);

      await expect(
        service.createEvent({
          ...createEventInput,
          name: "   ",
        }),
      ).rejects.toBeInstanceOf(ApiError);
      expect(mockRepo.create).not.toHaveBeenCalled();
    });

    it("should reject negative ticketPrice, invalid availableSeats, or past startsAt", async () => {
      const mockRepo = createMockEventRepository();
      const service = new EventService(mockRepo);

      await expect(
        service.createEvent({ ...createEventInput, ticketPrice: -10 }),
      ).rejects.toMatchObject({ statusCode: 400 });

      await expect(
        service.createEvent({ ...createEventInput, availableSeats: -1 }),
      ).rejects.toMatchObject({ statusCode: 400 });

      await expect(
        service.createEvent({ ...createEventInput, availableSeats: 12.5 }),
      ).rejects.toMatchObject({ statusCode: 400 });

      await expect(
        service.createEvent({
          ...createEventInput,
          startsAt: pastEventDate.toISOString(),
        }),
      ).rejects.toMatchObject({ statusCode: 400 });

      expect(mockRepo.create).not.toHaveBeenCalled();
    });
  });

  describe("listUpcomingEvents", () => {
    it("should list upcoming events with numeric ticketPrice", async () => {
      const mockRepo = createMockEventRepository();
      const service = new EventService(mockRepo);

      const events = await service.listUpcomingEvents();

      expect(mockRepo.findUpcoming).toHaveBeenCalledWith(expect.any(Date));
      expect(events).toHaveLength(1);
      expect(events[0].ticketPrice).toBe(1500);
    });
  });

  describe("searchEvents", () => {
    it("should forward parsed search filters to repository", async () => {
      const mockRepo = createMockEventRepository();
      const service = new EventService(mockRepo);

      const startDate = new Date(futureEventDate.getTime() - 3600_000).toISOString();
      const endDate = new Date(futureEventDate.getTime() + 3600_000).toISOString();

      const results = await service.searchEvents({
        name: "Rock",
        venue: "Mumbai",
        category: "concert",
        startDate,
        endDate,
        minPrice: 500,
        maxPrice: 2000,
      });

      expect(mockRepo.search).toHaveBeenCalledWith({
        name: "Rock",
        venue: "Mumbai",
        category: "concert",
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        minPrice: 500,
        maxPrice: 2000,
      });
      expect(results).toHaveLength(1);
    });

    it("should reject invalid price range or date range", async () => {
      const mockRepo = createMockEventRepository();
      const service = new EventService(mockRepo);

      await expect(
        service.searchEvents({ minPrice: 2000, maxPrice: 500 }),
      ).rejects.toMatchObject({ statusCode: 400 });

      await expect(
        service.searchEvents({
          startDate: futureEventDate.toISOString(),
          endDate: pastEventDate.toISOString(),
        }),
      ).rejects.toMatchObject({ statusCode: 400 });
    });
  });

  describe("updateEvent", () => {
    it("should update event when event exists and code is unique", async () => {
      const updated = { ...storedEvent, name: "Jazz Night" };
      const mockRepo = createMockEventRepository({
        findByEventCode: vi.fn().mockResolvedValue(storedEvent),
        update: vi.fn().mockResolvedValue(updated),
      });
      const service = new EventService(mockRepo);

      const result = await service.updateEvent(storedEvent.id, {
        name: "Jazz Night",
        eventCode: storedEvent.eventCode,
      });

      expect(mockRepo.update).toHaveBeenCalledTimes(1);
      expect(result.name).toBe("Jazz Night");
    });

    it("should reject update with 404 when event does not exist", async () => {
      const mockRepo = createMockEventRepository({
        findById: vi.fn().mockResolvedValue(null),
      });
      const service = new EventService(mockRepo);

      await expect(
        service.updateEvent("missing-id", { name: "Updated" }),
      ).rejects.toMatchObject({ statusCode: 404 });
      expect(mockRepo.update).not.toHaveBeenCalled();
    });

    it("should reject update with 409 when eventCode belongs to another event", async () => {
      const mockRepo = createMockEventRepository({
        findByEventCode: vi.fn().mockResolvedValue({
          ...storedEvent,
          id: "other-event-id",
        }),
      });
      const service = new EventService(mockRepo);

      await expect(
        service.updateEvent(storedEvent.id, { eventCode: "EVT-999" }),
      ).rejects.toMatchObject({
        statusCode: 409,
        message: "Event code already exists",
      });
      expect(mockRepo.update).not.toHaveBeenCalled();
    });

    it("should accept valid HTTP/HTTPS imageUrl and reject invalid imageUrl", async () => {
      const mockRepo = createMockEventRepository({
        update: vi.fn().mockResolvedValue({
          ...storedEvent,
          imageUrl: "https://ik.imagekit.io/demo/poster.png",
        }),
      });
      const service = new EventService(mockRepo);

      const updated = await service.updateEvent(storedEvent.id, {
        imageUrl: "https://ik.imagekit.io/demo/poster.png",
      });

      expect(mockRepo.update).toHaveBeenCalledWith(storedEvent.id, {
        imageUrl: "https://ik.imagekit.io/demo/poster.png",
      });
      expect(updated.imageUrl).toBe("https://ik.imagekit.io/demo/poster.png");

      await expect(
        service.createEvent({
          ...createEventInput,
          imageUrl: "javascript:alert(1)",
        }),
      ).rejects.toMatchObject({
        statusCode: 400,
        message: "imageUrl must be a valid HTTP/HTTPS URL",
      });
    });
  });

  describe("deleteEvent", () => {
    it("should soft delete an existing event", async () => {
      const mockRepo = createMockEventRepository();
      const service = new EventService(mockRepo);

      await service.deleteEvent(storedEvent.id);

      expect(mockRepo.softDelete).toHaveBeenCalledWith(storedEvent.id);
    });

    it("should reject deleting a missing or already deleted event with 404", async () => {
      const mockRepo = createMockEventRepository({
        findById: vi.fn().mockResolvedValue(null),
      });
      const service = new EventService(mockRepo);

      await expect(service.deleteEvent("missing-id")).rejects.toMatchObject({
        statusCode: 404,
      });
      expect(mockRepo.softDelete).not.toHaveBeenCalled();
    });
  });

  describe("addSeats", () => {
    it("should add seats to an existing event", async () => {
      const mockRepo = createMockEventRepository();
      const service = new EventService(mockRepo);

      const result = await service.addSeats(storedEvent.id, 50);

      expect(mockRepo.addSeats).toHaveBeenCalledWith(storedEvent.id, 50);
      expect(result.availableSeats).toBe(150);
    });

    it("should reject non-positive or non-integer seat counts", async () => {
      const mockRepo = createMockEventRepository();
      const service = new EventService(mockRepo);

      await expect(service.addSeats(storedEvent.id, 0)).rejects.toMatchObject({
        statusCode: 400,
      });
      await expect(service.addSeats(storedEvent.id, -10)).rejects.toMatchObject({
        statusCode: 400,
      });
      await expect(service.addSeats(storedEvent.id, 2.5)).rejects.toMatchObject({
        statusCode: 400,
      });
      expect(mockRepo.addSeats).not.toHaveBeenCalled();
    });

    it("should reject adding seats to a missing event with 404", async () => {
      const mockRepo = createMockEventRepository({
        findById: vi.fn().mockResolvedValue(null),
      });
      const service = new EventService(mockRepo);

      await expect(service.addSeats("missing-id", 10)).rejects.toMatchObject({
        statusCode: 404,
      });
    });
  });
});

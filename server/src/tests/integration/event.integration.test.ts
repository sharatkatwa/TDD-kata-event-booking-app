import request from "supertest";
import { describe, it, expect, vi, type Mock } from "vitest";
import { createApp } from "../../app.js";
import type { EventRepository } from "../../modules/events/event.repository.js";
import { EventService } from "../../modules/events/event.service.js";
import { signAccessToken } from "../../utils/jwt.js";
import {
  adminUser,
  createEventInput,
  futureEventDate,
  storedEvent,
  user,
} from "../unit/constants.js";

type MockEventRepository = {
  [K in keyof EventRepository]: Mock<EventRepository[K]>;
};

const createTestEventApp = (
  overrides: Partial<MockEventRepository> = {},
) => {
  const mockRepo: MockEventRepository = {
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
  };

  const eventService = new EventService(mockRepo);
  const app = createApp({ eventService });
  const userToken = signAccessToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });
  const adminToken = signAccessToken({
    userId: adminUser.id,
    email: adminUser.email,
    role: adminUser.role,
  });

  return { app, mockRepo, userToken, adminToken };
};

describe("Events API integration", () => {
  describe("POST /api/events", () => {
    it("should reject unauthenticated requests with 401", async () => {
      const { app } = createTestEventApp();

      const response = await request(app)
        .post("/api/events")
        .send(createEventInput);

      expect(response.status).toBe(401);
    });

    it("should reject non-admin users with 403", async () => {
      const { app, userToken } = createTestEventApp();

      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${userToken}`)
        .send(createEventInput);

      expect(response.status).toBe(403);
    });

    it("should allow admin to create an event and return 201", async () => {
      const { app, adminToken } = createTestEventApp();

      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(createEventInput);

      expect(response.status).toBe(201);
      expect(response.body.message).toBe("Event created successfully");
      expect(response.body.event).toMatchObject({
        id: storedEvent.id,
        eventCode: storedEvent.eventCode,
        name: storedEvent.name,
        ticketPrice: 1500,
        availableSeats: 100,
      });
    });

    it("should return 409 when eventCode already exists", async () => {
      const { app, adminToken } = createTestEventApp({
        findByEventCode: vi
          .fn<EventRepository["findByEventCode"]>()
          .mockResolvedValue(storedEvent),
      });

      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send(createEventInput);

      expect(response.status).toBe(409);
      expect(response.body).toEqual({ error: "Event code already exists" });
    });
  });

  describe("GET /api/events", () => {
    it("should reject unauthenticated requests with 401", async () => {
      const { app } = createTestEventApp();

      const response = await request(app).get("/api/events");

      expect(response.status).toBe(401);
    });

    it("should return upcoming events for authenticated users", async () => {
      const { app, userToken } = createTestEventApp();

      const response = await request(app)
        .get("/api/events")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.events).toHaveLength(1);
      expect(response.body.events[0]).toMatchObject({
        id: storedEvent.id,
        eventCode: storedEvent.eventCode,
        ticketPrice: 1500,
      });
    });
  });

  describe("GET /api/events/search", () => {
    it("should reject unauthenticated requests with 401", async () => {
      const { app } = createTestEventApp();

      const response = await request(app).get("/api/events/search?name=Rock");

      expect(response.status).toBe(401);
    });

    it("should search and filter events by query params", async () => {
      const { app, mockRepo, userToken } = createTestEventApp();
      const startDate = new Date(
        futureEventDate.getTime() - 3600_000,
      ).toISOString();
      const endDate = new Date(
        futureEventDate.getTime() + 3600_000,
      ).toISOString();

      const response = await request(app)
        .get("/api/events/search")
        .query({
          name: "Rock",
          venue: "Mumbai",
          category: "concert",
          startDate,
          endDate,
          minPrice: "500",
          maxPrice: "2000",
        })
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.events).toHaveLength(1);
      expect(mockRepo.search).toHaveBeenCalledWith({
        name: "Rock",
        venue: "Mumbai",
        category: "concert",
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        minPrice: 500,
        maxPrice: 2000,
      });
    });

    it("should return 400 when search price range is invalid", async () => {
      const { app, userToken } = createTestEventApp();

      const response = await request(app)
        .get("/api/events/search")
        .query({ minPrice: "2000", maxPrice: "500" })
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(400);
    });
  });

  describe("PUT /api/events/:id", () => {
    it("should reject non-admin users with 403", async () => {
      const { app, userToken } = createTestEventApp();

      const response = await request(app)
        .put(`/api/events/${storedEvent.id}`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ name: "Updated Concert" });

      expect(response.status).toBe(403);
    });

    it("should allow admin to update an event", async () => {
      const { app, adminToken } = createTestEventApp({
        update: vi.fn<EventRepository["update"]>().mockResolvedValue({
          ...storedEvent,
          name: "Updated Concert",
        }),
      });

      const response = await request(app)
        .put(`/api/events/${storedEvent.id}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ name: "Updated Concert" });

      expect(response.status).toBe(200);
      expect(response.body.message).toBe("Event updated successfully");
      expect(response.body.event.name).toBe("Updated Concert");
    });

    it("should return 404 when updating a non-existent event", async () => {
      const { app, adminToken } = createTestEventApp({
        findById: vi
          .fn<EventRepository["findById"]>()
          .mockResolvedValue(null),
      });

      const response = await request(app)
        .put("/api/events/missing-id")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ name: "Updated Concert" });

      expect(response.status).toBe(404);
    });

    it("should persist imageUrl when creating or updating an event", async () => {
      const imageUrl = "https://ik.imagekit.io/demo/gala-cover.webp";
      const { app, mockRepo, adminToken } = createTestEventApp({
        create: vi.fn<EventRepository["create"]>().mockResolvedValue({
          ...storedEvent,
          imageUrl,
        }),
      });

      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ ...createEventInput, imageUrl });

      expect(response.status).toBe(201);
      expect(mockRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ imageUrl }),
      );
      expect(response.body.event.imageUrl).toBe(imageUrl);
    });
  });

  describe("DELETE /api/events/:id", () => {
    it("should reject non-admin users with 403", async () => {
      const { app, userToken } = createTestEventApp();

      const response = await request(app)
        .delete(`/api/events/${storedEvent.id}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(403);
    });

    it("should allow admin to delete an event", async () => {
      const { app, mockRepo, adminToken } = createTestEventApp();

      const response = await request(app)
        .delete(`/api/events/${storedEvent.id}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: "Event deleted successfully" });
      expect(mockRepo.softDelete).toHaveBeenCalledWith(storedEvent.id);
    });
  });

  describe("POST /api/events/:id/add-seats", () => {
    it("should reject non-admin users with 403", async () => {
      const { app, userToken } = createTestEventApp();

      const response = await request(app)
        .post(`/api/events/${storedEvent.id}/add-seats`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ seats: 50 });

      expect(response.status).toBe(403);
    });

    it("should allow admin to add seats and return updated event", async () => {
      const { app, adminToken } = createTestEventApp();

      const response = await request(app)
        .post(`/api/events/${storedEvent.id}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(response.status).toBe(200);
      expect(response.body.message).toBe("Seats added successfully");
      expect(response.body.event.availableSeats).toBe(150);
    });

    it("should return 400 when seats count is invalid", async () => {
      const { app, adminToken } = createTestEventApp();

      const response = await request(app)
        .post(`/api/events/${storedEvent.id}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 0 });

      expect(response.status).toBe(400);
    });
  });
});

import request from "supertest";
import { describe, it, expect, vi, type Mock } from "vitest";
import { createApp } from "../../app.js";
import type { BookingRepository } from "../../modules/bookings/booking.repository.js";
import { BookingService } from "../../modules/bookings/booking.service.js";
import { signAccessToken } from "../../utils/jwt.js";
import {
  cancelledBooking,
  pastStoredEvent,
  storedBooking,
  storedEvent,
  user,
} from "../unit/constants.js";

type MockBookingRepository = {
  [K in keyof BookingRepository]: Mock<BookingRepository[K]>;
};

const createTestBookingApp = (
  overrides: Partial<MockBookingRepository> = {},
) => {
  const mockRepo: MockBookingRepository = {
    findEventById: vi
      .fn<BookingRepository["findEventById"]>()
      .mockResolvedValue(storedEvent),
    createBookingWithSeatDecrement: vi
      .fn<BookingRepository["createBookingWithSeatDecrement"]>()
      .mockResolvedValue(storedBooking),
    findBookingsByUserId: vi
      .fn<BookingRepository["findBookingsByUserId"]>()
      .mockResolvedValue([storedBooking]),
    findBookingById: vi
      .fn<BookingRepository["findBookingById"]>()
      .mockResolvedValue(storedBooking),
    cancelBookingAndRestoreSeats: vi
      .fn<BookingRepository["cancelBookingAndRestoreSeats"]>()
      .mockResolvedValue(cancelledBooking),
    ...overrides,
  };

  const bookingService = new BookingService(mockRepo);
  const app = createApp({ bookingService } as Record<string, unknown>);
  const userToken = signAccessToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });
  const otherUserToken = signAccessToken({
    userId: "other-user-456",
    email: "other@example.com",
    role: "USER",
  });

  return { app, mockRepo, userToken, otherUserToken };
};

describe("Bookings API integration", () => {
  describe("POST /api/events/:id/book", () => {
    it("should reject unauthenticated booking requests with 401", async () => {
      const { app } = createTestBookingApp();

      const response = await request(app)
        .post(`/api/events/${storedEvent.id}/book`)
        .send({ tickets: 2 });

      expect(response.status).toBe(401);
    });

    it("should book tickets for authenticated user and return 201", async () => {
      const { app, mockRepo, userToken } = createTestBookingApp();

      const response = await request(app)
        .post(`/api/events/${storedEvent.id}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 2 });

      expect(response.status).toBe(201);
      expect(response.body.message).toBe("Tickets booked successfully");
      expect(response.body.booking).toMatchObject({
        id: storedBooking.id,
        userId: user.id,
        eventId: storedEvent.id,
        tickets: 2,
        ticketPriceAtBooking: 1500,
        totalPrice: 3000,
        status: "CONFIRMED",
      });
      expect(mockRepo.createBookingWithSeatDecrement).toHaveBeenCalledWith({
        userId: user.id,
        eventId: storedEvent.id,
        tickets: 2,
        ticketPriceAtBooking: 1500,
        totalPrice: 3000,
      });
    });

    it("should return 400 when ticket count is invalid or exceeds available seats", async () => {
      const { app, userToken } = createTestBookingApp({
        findEventById: vi
          .fn<BookingRepository["findEventById"]>()
          .mockResolvedValue({ ...storedEvent, availableSeats: 2 }),
      });

      const zeroRes = await request(app)
        .post(`/api/events/${storedEvent.id}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 0 });
      expect(zeroRes.status).toBe(400);

      const overCapacityRes = await request(app)
        .post(`/api/events/${storedEvent.id}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 5 });
      expect(overCapacityRes.status).toBe(400);
      expect(overCapacityRes.body).toEqual({
        error: "Not enough seats available",
      });
    });

    it("should return 400 when trying to book a past event", async () => {
      const { app, userToken } = createTestBookingApp({
        findEventById: vi
          .fn<BookingRepository["findEventById"]>()
          .mockResolvedValue(pastStoredEvent),
      });

      const response = await request(app)
        .post(`/api/events/${pastStoredEvent.id}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 1 });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: "Cannot book tickets for a past event",
      });
    });
  });

  describe("GET /api/bookings/me", () => {
    it("should reject unauthenticated requests with 401", async () => {
      const { app } = createTestBookingApp();

      const response = await request(app).get("/api/bookings/me");

      expect(response.status).toBe(401);
    });

    it("should return logged-in user bookings with 200", async () => {
      const { app, mockRepo, userToken } = createTestBookingApp();

      const response = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(mockRepo.findBookingsByUserId).toHaveBeenCalledWith(user.id);
      expect(response.body.bookings).toHaveLength(1);
      expect(response.body.bookings[0]).toMatchObject({
        id: storedBooking.id,
        tickets: 2,
        totalPrice: 3000,
        status: "CONFIRMED",
      });
    });
  });

  describe("POST /api/bookings/:id/cancel", () => {
    it("should reject unauthenticated requests with 401", async () => {
      const { app } = createTestBookingApp();

      const response = await request(app).post(
        `/api/bookings/${storedBooking.id}/cancel`,
      );

      expect(response.status).toBe(401);
    });

    it("should cancel booking owned by user and return 200", async () => {
      const { app, mockRepo, userToken } = createTestBookingApp();

      const response = await request(app)
        .post(`/api/bookings/${storedBooking.id}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.message).toBe("Booking cancelled successfully");
      expect(response.body.booking.status).toBe("CANCELLED");
      expect(mockRepo.cancelBookingAndRestoreSeats).toHaveBeenCalledWith(
        storedBooking.id,
        expect.any(Date),
      );
    });

    it("should return 403 when another user attempts to cancel a booking", async () => {
      const { app, otherUserToken } = createTestBookingApp();

      const response = await request(app)
        .post(`/api/bookings/${storedBooking.id}/cancel`)
        .set("Authorization", `Bearer ${otherUserToken}`);

      expect(response.status).toBe(403);
      expect(response.body).toEqual({
        error: "You can only cancel your own bookings",
      });
    });

    it("should return 400 when attempting to cancel an already cancelled booking", async () => {
      const { app, userToken } = createTestBookingApp({
        findBookingById: vi
          .fn<BookingRepository["findBookingById"]>()
          .mockResolvedValue(cancelledBooking),
      });

      const response = await request(app)
        .post(`/api/bookings/${cancelledBooking.id}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: "Booking is already cancelled",
      });
    });

    it("should return 400 when cancelling after the event has started", async () => {
      const { app, userToken } = createTestBookingApp({
        findBookingById: vi
          .fn<BookingRepository["findBookingById"]>()
          .mockResolvedValue({
            ...storedBooking,
            event: pastStoredEvent,
          }),
      });

      const response = await request(app)
        .post(`/api/bookings/${storedBooking.id}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: "Cannot cancel booking after event has started",
      });
    });
  });
});

import { describe, it, expect, vi, type Mock } from "vitest";
import type { BookingRepository } from "../../modules/bookings/booking.repository.js";
import { BookingService } from "../../modules/bookings/booking.service.js";
import {
  cancelledBooking,
  pastStoredEvent,
  storedBooking,
  storedEvent,
  user,
} from "./constants.js";

type MockBookingRepository = {
  [K in keyof BookingRepository]: Mock<BookingRepository[K]>;
};

const createMockBookingRepository = (
  overrides: Partial<MockBookingRepository> = {},
): MockBookingRepository => ({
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
});

describe("BookingService", () => {
  describe("bookTickets", () => {
    it("should book tickets for an upcoming event and calculate totalPrice", async () => {
      const mockRepo = createMockBookingRepository();
      const service = new BookingService(mockRepo);

      const booking = await service.bookTickets(user.id, storedEvent.id, 2);

      expect(mockRepo.createBookingWithSeatDecrement).toHaveBeenCalledWith({
        userId: user.id,
        eventId: storedEvent.id,
        tickets: 2,
        ticketPriceAtBooking: 1500,
        totalPrice: 3000,
      });
      expect(booking).toMatchObject({
        id: storedBooking.id,
        userId: user.id,
        eventId: storedEvent.id,
        tickets: 2,
        ticketPriceAtBooking: 1500,
        totalPrice: 3000,
        status: "CONFIRMED",
      });
    });

    it("should reject invalid ticket counts (zero, negative, decimal, missing)", async () => {
      const mockRepo = createMockBookingRepository();
      const service = new BookingService(mockRepo);

      await expect(
        service.bookTickets(user.id, storedEvent.id, 0),
      ).rejects.toMatchObject({ statusCode: 400 });

      await expect(
        service.bookTickets(user.id, storedEvent.id, -3),
      ).rejects.toMatchObject({ statusCode: 400 });

      await expect(
        service.bookTickets(user.id, storedEvent.id, 1.5),
      ).rejects.toMatchObject({ statusCode: 400 });

      await expect(
        service.bookTickets(user.id, storedEvent.id, undefined),
      ).rejects.toMatchObject({ statusCode: 400 });

      expect(mockRepo.createBookingWithSeatDecrement).not.toHaveBeenCalled();
    });

    it("should reject booking when requested tickets exceed availableSeats", async () => {
      const mockRepo = createMockBookingRepository({
        findEventById: vi
          .fn<BookingRepository["findEventById"]>()
          .mockResolvedValue({ ...storedEvent, availableSeats: 3 }),
      });
      const service = new BookingService(mockRepo);

      await expect(
        service.bookTickets(user.id, storedEvent.id, 5),
      ).rejects.toMatchObject({
        statusCode: 400,
        message: "Not enough seats available",
      });

      expect(mockRepo.createBookingWithSeatDecrement).not.toHaveBeenCalled();
    });

    it("should reject booking for a past event", async () => {
      const mockRepo = createMockBookingRepository({
        findEventById: vi
          .fn<BookingRepository["findEventById"]>()
          .mockResolvedValue(pastStoredEvent),
      });
      const service = new BookingService(mockRepo);

      await expect(
        service.bookTickets(user.id, pastStoredEvent.id, 1),
      ).rejects.toMatchObject({
        statusCode: 400,
        message: "Cannot book tickets for a past event",
      });

      expect(mockRepo.createBookingWithSeatDecrement).not.toHaveBeenCalled();
    });

    it("should reject booking with 404 when event is not found", async () => {
      const mockRepo = createMockBookingRepository({
        findEventById: vi
          .fn<BookingRepository["findEventById"]>()
          .mockResolvedValue(null),
      });
      const service = new BookingService(mockRepo);

      await expect(
        service.bookTickets(user.id, "missing-event", 1),
      ).rejects.toMatchObject({ statusCode: 404 });
    });

    it("should reject booking with 400 if concurrent seat decrement fails", async () => {
      const mockRepo = createMockBookingRepository({
        createBookingWithSeatDecrement: vi
          .fn<BookingRepository["createBookingWithSeatDecrement"]>()
          .mockResolvedValue(null),
      });
      const service = new BookingService(mockRepo);

      await expect(
        service.bookTickets(user.id, storedEvent.id, 2),
      ).rejects.toMatchObject({
        statusCode: 400,
        message: "Not enough seats available",
      });
    });
  });

  describe("getMyBookings", () => {
    it("should return formatted bookings for the logged-in user", async () => {
      const mockRepo = createMockBookingRepository();
      const service = new BookingService(mockRepo);

      const bookings = await service.getMyBookings(user.id);

      expect(mockRepo.findBookingsByUserId).toHaveBeenCalledWith(user.id);
      expect(bookings).toHaveLength(1);
      expect(bookings[0]).toMatchObject({
        id: storedBooking.id,
        tickets: 2,
        ticketPriceAtBooking: 1500,
        totalPrice: 3000,
        status: "CONFIRMED",
      });
      expect(bookings[0].event).toMatchObject({
        id: storedEvent.id,
        eventCode: storedEvent.eventCode,
        ticketPrice: 1500,
      });
    });
  });

  describe("cancelBooking", () => {
    it("should cancel a confirmed booking owned by the user before event starts", async () => {
      const mockRepo = createMockBookingRepository();
      const service = new BookingService(mockRepo);

      const result = await service.cancelBooking(user.id, storedBooking.id);

      expect(mockRepo.cancelBookingAndRestoreSeats).toHaveBeenCalledWith(
        storedBooking.id,
        expect.any(Date),
      );
      expect(result.status).toBe("CANCELLED");
      expect(result.cancelledAt).toBeInstanceOf(Date);
    });

    it("should reject cancellation with 404 when booking is not found", async () => {
      const mockRepo = createMockBookingRepository({
        findBookingById: vi
          .fn<BookingRepository["findBookingById"]>()
          .mockResolvedValue(null),
      });
      const service = new BookingService(mockRepo);

      await expect(
        service.cancelBooking(user.id, "missing-booking"),
      ).rejects.toMatchObject({ statusCode: 404 });

      expect(mockRepo.cancelBookingAndRestoreSeats).not.toHaveBeenCalled();
    });

    it("should reject cancellation with 403 when another user tries to cancel", async () => {
      const mockRepo = createMockBookingRepository();
      const service = new BookingService(mockRepo);

      await expect(
        service.cancelBooking("other-user-id", storedBooking.id),
      ).rejects.toMatchObject({
        statusCode: 403,
        message: "You can only cancel your own bookings",
      });

      expect(mockRepo.cancelBookingAndRestoreSeats).not.toHaveBeenCalled();
    });

    it("should reject duplicate cancellation of an already cancelled booking", async () => {
      const mockRepo = createMockBookingRepository({
        findBookingById: vi
          .fn<BookingRepository["findBookingById"]>()
          .mockResolvedValue(cancelledBooking),
      });
      const service = new BookingService(mockRepo);

      await expect(
        service.cancelBooking(user.id, cancelledBooking.id),
      ).rejects.toMatchObject({
        statusCode: 400,
        message: "Booking is already cancelled",
      });

      expect(mockRepo.cancelBookingAndRestoreSeats).not.toHaveBeenCalled();
    });

    it("should reject cancellation when the event has already started", async () => {
      const mockRepo = createMockBookingRepository({
        findBookingById: vi
          .fn<BookingRepository["findBookingById"]>()
          .mockResolvedValue({
            ...storedBooking,
            event: pastStoredEvent,
          }),
      });
      const service = new BookingService(mockRepo);

      await expect(
        service.cancelBooking(user.id, storedBooking.id),
      ).rejects.toMatchObject({
        statusCode: 400,
        message: "Cannot cancel booking after event has started",
      });

      expect(mockRepo.cancelBookingAndRestoreSeats).not.toHaveBeenCalled();
    });
  });
});

import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { db } from "../../config/database.js";
import { PrismaAuthRepository } from "../../modules/auth/auth.repository.js";
import { PrismaBookingRepository } from "../../modules/bookings/booking.repository.js";
import { PrismaEventRepository } from "../../modules/events/event.repository.js";

const TEST_USER_PREFIX = "pg-bkg-user-";
const TEST_EVENT_PREFIX = "PG-BKG-EVT-";

async function cleanupBookingFixtures() {
  const testUsers = await db.orm.public.User.where((u) =>
    u.email.like(`${TEST_USER_PREFIX}%`),
  ).all();
  const testEvents = await db.orm.public.Event.where((e) =>
    e.eventCode.like(`${TEST_EVENT_PREFIX}%`),
  ).all();

  const userIds = testUsers.map((u) => u.id);
  const eventIds = testEvents.map((e) => e.id);

  if (userIds.length > 0) {
    await db.orm.public.Booking.where((b) =>
      b.userId.in(userIds),
    ).deleteAll();
  }
  if (eventIds.length > 0) {
    await db.orm.public.Booking.where((b) =>
      b.eventId.in(eventIds),
    ).deleteAll();
  }

  await db.orm.public.Event.where((e) =>
    e.eventCode.like(`${TEST_EVENT_PREFIX}%`),
  ).deleteAll();
  await db.orm.public.User.where((u) =>
    u.email.like(`${TEST_USER_PREFIX}%`),
  ).deleteAll();
}

describe("PrismaBookingRepository (PostgreSQL integration)", () => {
  const authRepo = new PrismaAuthRepository();
  const eventRepo = new PrismaEventRepository();
  const bookingRepo = new PrismaBookingRepository();

  beforeEach(async () => {
    await cleanupBookingFixtures();
  });

  afterAll(async () => {
    await cleanupBookingFixtures();
    await db.close();
  });

  it("should atomically create a booking and decrement availableSeats", async () => {
    const user = await authRepo.createUser({
      name: "Booking User",
      email: `${TEST_USER_PREFIX}book@example.com`,
      passwordHash: "$2b$10$hash",
    });
    const event = await eventRepo.create({
      eventCode: `${TEST_EVENT_PREFIX}1`,
      name: "Symphony Night",
      venue: "Royal Opera",
      category: "concert",
      startsAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      ticketPrice: 500,
      availableSeats: 10,
    });

    const booking = await bookingRepo.createBookingWithSeatDecrement({
      userId: user.id,
      eventId: event.id,
      tickets: 3,
      ticketPriceAtBooking: 500,
      totalPrice: 1500,
    });

    expect(booking).not.toBeNull();
    expect(booking?.status).toBe("CONFIRMED");
    expect(booking?.tickets).toBe(3);
    expect(Number(booking?.totalPrice)).toBe(1500);
    expect(booking?.event.availableSeats).toBe(7);

    const refreshedEvent = await bookingRepo.findEventById(event.id);
    expect(refreshedEvent?.availableSeats).toBe(7);
  });

  it("should return null and preserve seats when requested tickets exceed availability", async () => {
    const user = await authRepo.createUser({
      name: "Overbook User",
      email: `${TEST_USER_PREFIX}over@example.com`,
      passwordHash: "$2b$10$hash",
    });
    const event = await eventRepo.create({
      eventCode: `${TEST_EVENT_PREFIX}2`,
      name: "Small Theater",
      venue: "Studio 1",
      category: "theatre",
      startsAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      ticketPrice: 200,
      availableSeats: 2,
    });

    const result = await bookingRepo.createBookingWithSeatDecrement({
      userId: user.id,
      eventId: event.id,
      tickets: 5,
      ticketPriceAtBooking: 200,
      totalPrice: 1000,
    });

    expect(result).toBeNull();
    const refreshedEvent = await bookingRepo.findEventById(event.id);
    expect(refreshedEvent?.availableSeats).toBe(2);
  });

  it("should list user bookings with event relation included", async () => {
    const user = await authRepo.createUser({
      name: "List User",
      email: `${TEST_USER_PREFIX}list@example.com`,
      passwordHash: "$2b$10$hash",
    });
    const event = await eventRepo.create({
      eventCode: `${TEST_EVENT_PREFIX}3`,
      name: "Championship Final",
      venue: "National Stadium",
      category: "sports",
      startsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      ticketPrice: 750,
      availableSeats: 20,
    });

    const created = await bookingRepo.createBookingWithSeatDecrement({
      userId: user.id,
      eventId: event.id,
      tickets: 2,
      ticketPriceAtBooking: 750,
      totalPrice: 1500,
    });

    const myBookings = await bookingRepo.findBookingsByUserId(user.id);
    expect(myBookings).toHaveLength(1);
    expect(myBookings[0].id).toBe(created?.id);
    expect(myBookings[0].event.eventCode).toBe(event.eventCode);

    const byId = await bookingRepo.findBookingById(created!.id);
    expect(byId?.event.id).toBe(event.id);
  });

  it("should atomically cancel a booking, restore seats, and prevent double cancellation", async () => {
    const user = await authRepo.createUser({
      name: "Cancel User",
      email: `${TEST_USER_PREFIX}cancel@example.com`,
      passwordHash: "$2b$10$hash",
    });
    const event = await eventRepo.create({
      eventCode: `${TEST_EVENT_PREFIX}4`,
      name: "Comedy Gala",
      venue: "City Hall",
      category: "theatre",
      startsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      ticketPrice: 300,
      availableSeats: 10,
    });

    const created = await bookingRepo.createBookingWithSeatDecrement({
      userId: user.id,
      eventId: event.id,
      tickets: 4,
      ticketPriceAtBooking: 300,
      totalPrice: 1200,
    });

    expect((await bookingRepo.findEventById(event.id))?.availableSeats).toBe(6);

    const cancelled = await bookingRepo.cancelBookingAndRestoreSeats(
      created!.id,
      new Date(),
    );

    expect(cancelled).not.toBeNull();
    expect(cancelled?.status).toBe("CANCELLED");
    expect(cancelled?.cancelledAt).toBeInstanceOf(Date);
    expect(cancelled?.event.availableSeats).toBe(10);

    const secondAttempt = await bookingRepo.cancelBookingAndRestoreSeats(
      created!.id,
      new Date(),
    );
    expect(secondAttempt).toBeNull();
    expect((await bookingRepo.findEventById(event.id))?.availableSeats).toBe(
      10,
    );
  });
});

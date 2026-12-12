import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { db } from "../../config/database.js";
import { PrismaEventRepository } from "../../modules/events/event.repository.js";

const TEST_CODE_PREFIX = "PG-EVT-TEST-";
const makeCode = (suffix: string) => `${TEST_CODE_PREFIX}${suffix}`;

const futureDate = (daysAhead: number) =>
  new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
const pastDate = (daysAgo: number) =>
  new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

describe("PrismaEventRepository (PostgreSQL integration)", () => {
  const repository = new PrismaEventRepository();

  beforeEach(async () => {
    await db.orm.public.Event.where((e) =>
      e.eventCode.like(`${TEST_CODE_PREFIX}%`),
    ).deleteAll();
  });

  afterAll(async () => {
    await db.orm.public.Event.where((e) =>
      e.eventCode.like(`${TEST_CODE_PREFIX}%`),
    ).deleteAll();
    await db.close();
  });

  it("should create an event and find it by id and eventCode", async () => {
    const startsAt = futureDate(5);
    const created = await repository.create({
      eventCode: makeCode("CREATE-1"),
      name: "Indie Rock Night",
      venue: "Bangalore Dome",
      category: "concert",
      startsAt,
      ticketPrice: 1250,
      availableSeats: 200,
    });

    expect(created.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
    expect(Number(created.ticketPrice)).toBe(1250);
    expect(created.availableSeats).toBe(200);

    const byId = await repository.findById(created.id);
    const byCode = await repository.findByEventCode(created.eventCode);

    expect(byId?.id).toBe(created.id);
    expect(byCode?.id).toBe(created.id);
  });

  it("should list only upcoming non-deleted events ordered by startsAt asc", async () => {
    const later = await repository.create({
      eventCode: makeCode("UPCOMING-LATER"),
      name: "Tech Summit",
      venue: "Hyderabad Center",
      category: "conference",
      startsAt: futureDate(10),
      ticketPrice: 999,
      availableSeats: 50,
    });
    const sooner = await repository.create({
      eventCode: makeCode("UPCOMING-SOONER"),
      name: "Jazz Evening",
      venue: "Mumbai Hall",
      category: "concert",
      startsAt: futureDate(2),
      ticketPrice: 499,
      availableSeats: 80,
    });
    const past = await repository.create({
      eventCode: makeCode("PAST"),
      name: "Old Show",
      venue: "Delhi Arena",
      category: "theatre",
      startsAt: pastDate(2),
      ticketPrice: 300,
      availableSeats: 20,
    });
    const deleted = await repository.create({
      eventCode: makeCode("DELETED"),
      name: "Cancelled Gala",
      venue: "Pune Club",
      category: "concert",
      startsAt: futureDate(4),
      ticketPrice: 600,
      availableSeats: 30,
    });
    await repository.softDelete(deleted.id);

    const upcoming = await repository.findUpcoming(new Date());
    const testIds = upcoming
      .filter((e) => e.eventCode.startsWith(TEST_CODE_PREFIX))
      .map((e) => e.id);

    expect(testIds).toEqual([sooner.id, later.id]);
    expect(testIds).not.toContain(past.id);
    expect(testIds).not.toContain(deleted.id);
  });

  it("should search events by name, venue, category, date range, and price range", async () => {
    const match = await repository.create({
      eventCode: makeCode("SEARCH-MATCH"),
      name: "Acoustic Sunset Concert",
      venue: "Mumbai Seafront",
      category: "concert",
      startsAt: futureDate(6),
      ticketPrice: 800,
      availableSeats: 60,
    });
    await repository.create({
      eventCode: makeCode("SEARCH-OTHER"),
      name: "AI Developers Expo",
      venue: "Bangalore Tech Park",
      category: "conference",
      startsAt: futureDate(20),
      ticketPrice: 2500,
      availableSeats: 100,
    });

    const results = await repository.search({
      name: "sunset",
      venue: "mumbai",
      category: "CONCERT",
      startDate: futureDate(4),
      endDate: futureDate(8),
      minPrice: 500,
      maxPrice: 1000,
    });

    expect(results.map((e) => e.id)).toEqual([match.id]);
  });

  it("should update event fields and soft-delete an event", async () => {
    const created = await repository.create({
      eventCode: makeCode("UPDATE-1"),
      name: "Original Title",
      venue: "Original Venue",
      category: "sports",
      startsAt: futureDate(3),
      ticketPrice: 400,
      availableSeats: 40,
    });

    const updated = await repository.update(created.id, {
      name: "Updated Title",
      ticketPrice: 550,
    });

    expect(updated?.name).toBe("Updated Title");
    expect(Number(updated?.ticketPrice)).toBe(550);

    const deleted = await repository.softDelete(created.id);
    expect(deleted?.deletedAt).not.toBeNull();

    expect(await repository.findById(created.id)).toBeNull();
    expect(await repository.findByEventCode(created.eventCode)).toBeNull();
  });

  it("should add seats to an active event and return null if missing", async () => {
    const created = await repository.create({
      eventCode: makeCode("SEATS-1"),
      name: "Comedy Special",
      venue: "Chennai Club",
      category: "theatre",
      startsAt: futureDate(3),
      ticketPrice: 350,
      availableSeats: 25,
    });

    const updated = await repository.addSeats(created.id, 50);
    expect(updated?.availableSeats).toBe(75);

    await repository.softDelete(created.id);
    expect(await repository.addSeats(created.id, 10)).toBeNull();
  });
});

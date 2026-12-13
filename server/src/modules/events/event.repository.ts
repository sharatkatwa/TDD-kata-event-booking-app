import { db } from "../../config/database.js";
import type { EventEntity, EventSearchFilters } from "../../types/event.js";

export interface EventCreateData {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  imageUrl?: string | null;
  startsAt: Date;
  ticketPrice: number;
  availableSeats: number;
}

export type EventUpdateData = Partial<EventCreateData>;

export interface EventRepository {
  findById(id: string): Promise<EventEntity | null>;
  findByEventCode(eventCode: string): Promise<EventEntity | null>;
  create(data: EventCreateData): Promise<EventEntity>;
  findUpcoming(now: Date): Promise<EventEntity[]>;
  search(filters: EventSearchFilters): Promise<EventEntity[]>;
  update(id: string, data: EventUpdateData): Promise<EventEntity | null>;
  softDelete(id: string): Promise<EventEntity | null>;
  addSeats(id: string, seats: number): Promise<EventEntity | null>;
}

/**
 * PostgreSQL/Prisma 8 implementation of EventRepository.
 */
export class PrismaEventRepository implements EventRepository {
  async findById(id: string): Promise<EventEntity | null> {
    return db.orm.public.Event.where({ id })
      .where((e) => e.deletedAt.isNull())
      .first();
  }

  async findByEventCode(eventCode: string): Promise<EventEntity | null> {
    return db.orm.public.Event.where({ eventCode })
      .where((e) => e.deletedAt.isNull())
      .first();
  }

  async create(data: EventCreateData): Promise<EventEntity> {
    return db.orm.public.Event.create({
      ...data,
      ticketPrice: data.ticketPrice.toFixed(2),
    });
  }

  async findUpcoming(now: Date): Promise<EventEntity[]> {
    return db.orm.public.Event.where((e) => e.deletedAt.isNull())
      .where((e) => e.startsAt.gt(now))
      .orderBy((e) => e.startsAt.asc())
      .all();
  }

  async search(filters: EventSearchFilters): Promise<EventEntity[]> {
    let query = db.orm.public.Event.where((e) => e.deletedAt.isNull());

    if (filters.name) {
      const pattern = `%${filters.name}%`;
      query = query.where((e) => e.name.ilike(pattern));
    }

    if (filters.venue) {
      const pattern = `%${filters.venue}%`;
      query = query.where((e) => e.venue.ilike(pattern));
    }

    if (filters.category) {
      const pattern = `%${filters.category}%`;
      query = query.where((e) => e.category.ilike(pattern));
    }

    if (filters.startDate) {
      const start = filters.startDate;
      query = query.where((e) => e.startsAt.gte(start));
    }

    if (filters.endDate) {
      const end = filters.endDate;
      query = query.where((e) => e.startsAt.lte(end));
    }

    if (filters.minPrice !== undefined) {
      const min = filters.minPrice.toFixed(2);
      query = query.where((e) => e.ticketPrice.gte(min));
    }

    if (filters.maxPrice !== undefined) {
      const max = filters.maxPrice.toFixed(2);
      query = query.where((e) => e.ticketPrice.lte(max));
    }

    return query.orderBy((e) => e.startsAt.asc()).all();
  }

  async update(id: string, data: EventUpdateData): Promise<EventEntity | null> {
    const { ticketPrice, ...rest } = data;
    const payload = {
      ...rest,
      ...(ticketPrice !== undefined
        ? { ticketPrice: ticketPrice.toFixed(2) }
        : {}),
    };

    return db.orm.public.Event.where({ id })
      .where((e) => e.deletedAt.isNull())
      .update(payload);
  }

  async softDelete(id: string): Promise<EventEntity | null> {
    return db.orm.public.Event.where({ id })
      .where((e) => e.deletedAt.isNull())
      .update({ deletedAt: new Date() });
  }

  async addSeats(id: string, seats: number): Promise<EventEntity | null> {
    const existing = await this.findById(id);
    if (!existing) {
      return null;
    }

    return db.orm.public.Event.where({ id })
      .where((e) => e.deletedAt.isNull())
      .update({ availableSeats: existing.availableSeats + seats });
  }
}

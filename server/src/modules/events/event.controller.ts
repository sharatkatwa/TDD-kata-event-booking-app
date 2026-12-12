import type { Request, Response } from "express";
import type { EventSearchQuery } from "../../types/event.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import type { EventService } from "./event.service.js";

/**
 * HTTP controller handling event management endpoints.
 */
export class EventController {
  constructor(private readonly eventService: EventService) {}

  private getEventId(req: Request): string {
    const rawId = req.params["id"];
    return Array.isArray(rawId) ? (rawId[0] ?? "") : (rawId ?? "");
  }

  create = asyncHandler(async (req: Request, res: Response) => {
    const event = await this.eventService.createEvent(req.body ?? {});
    res.status(201).json({
      message: "Event created successfully",
      event,
    });
  });

  listUpcoming = asyncHandler(async (_req: Request, res: Response) => {
    const events = await this.eventService.listUpcomingEvents();
    res.status(200).json({ events });
  });

  search = asyncHandler(async (req: Request, res: Response) => {
    const query = req.query as unknown as EventSearchQuery;
    const events = await this.eventService.searchEvents(query);
    res.status(200).json({ events });
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const event = await this.eventService.updateEvent(
      this.getEventId(req),
      req.body ?? {},
    );
    res.status(200).json({
      message: "Event updated successfully",
      event,
    });
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    await this.eventService.deleteEvent(this.getEventId(req));
    res.status(200).json({ message: "Event deleted successfully" });
  });

  addSeats = asyncHandler(async (req: Request, res: Response) => {
    const seats = (req.body as { seats?: unknown } | undefined)?.seats;
    const event = await this.eventService.addSeats(this.getEventId(req), seats);
    res.status(200).json({
      message: "Seats added successfully",
      event,
    });
  });
}

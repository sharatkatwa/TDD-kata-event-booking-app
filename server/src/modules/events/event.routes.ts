import { Router } from "express";
import { authenticate, requireAdmin } from "../../middleware/auth.middleware.js";
import type { BookingController } from "../bookings/booking.controller.js";
import type { EventController } from "./event.controller.js";

/**
 * Creates the Express router for `/api/events` endpoints.
 */
export function createEventRouter(
  eventController: EventController,
  bookingController?: BookingController,
): Router {
  const router = Router();

  router.use(authenticate);

  router.get("/search", eventController.search);
  router.get("/", eventController.listUpcoming);
  router.post("/", requireAdmin, eventController.create);
  router.put("/:id", requireAdmin, eventController.update);
  router.delete("/:id", requireAdmin, eventController.delete);
  router.post("/:id/add-seats", requireAdmin, eventController.addSeats);

  if (bookingController) {
    router.post("/:id/book", bookingController.book);
  }

  return router;
}

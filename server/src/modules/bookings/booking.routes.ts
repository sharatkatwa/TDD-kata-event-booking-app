import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import type { BookingController } from "./booking.controller.js";

/**
 * Creates the Express router for `/api/bookings` endpoints.
 */
export function createBookingRouter(
  bookingController: BookingController,
): Router {
  const router = Router();

  router.use(authenticate);

  router.get("/me", bookingController.getMyBookings);
  router.post("/:id/cancel", bookingController.cancel);

  return router;
}

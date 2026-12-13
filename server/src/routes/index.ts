import { Router } from "express";
import { AuthController } from "../modules/auth/auth.controller.js";
import { PrismaAuthRepository } from "../modules/auth/auth.repository.js";
import { createAuthRouter } from "../modules/auth/auth.routes.js";
import { AuthService } from "../modules/auth/auth.service.js";
import { BookingController } from "../modules/bookings/booking.controller.js";
import { PrismaBookingRepository } from "../modules/bookings/booking.repository.js";
import { createBookingRouter } from "../modules/bookings/booking.routes.js";
import { BookingService } from "../modules/bookings/booking.service.js";
import { EventController } from "../modules/events/event.controller.js";
import { PrismaEventRepository } from "../modules/events/event.repository.js";
import { createEventRouter } from "../modules/events/event.routes.js";
import { EventService } from "../modules/events/event.service.js";
import { ImageKitController } from "../modules/imagekit/imagekit.controller.js";
import { createImageKitRouter } from "../modules/imagekit/imagekit.routes.js";
import { ImageKitService } from "../modules/imagekit/imagekit.service.js";

export interface ApiRouterDependencies {
  authService?: AuthService;
  eventService?: EventService;
  bookingService?: BookingService;
  imageKitService?: ImageKitService;
}

/**
 * Aggregates and mounts all API module routers under `/api`.
 */
export function createApiRouter(deps: ApiRouterDependencies = {}): Router {
  const router = Router();

  const authService =
    deps.authService ?? new AuthService(new PrismaAuthRepository());
  const authController = new AuthController(authService);

  const eventService =
    deps.eventService ?? new EventService(new PrismaEventRepository());
  const eventController = new EventController(eventService);

  const bookingService =
    deps.bookingService ?? new BookingService(new PrismaBookingRepository());
  const bookingController = new BookingController(bookingService);

  const imageKitService = deps.imageKitService ?? new ImageKitService();
  const imageKitController = new ImageKitController(imageKitService);

  router.use("/auth", createAuthRouter(authController));
  router.use("/events", createEventRouter(eventController, bookingController));
  router.use("/bookings", createBookingRouter(bookingController));
  router.use("/imagekit-auth", createImageKitRouter(imageKitController));

  return router;
}

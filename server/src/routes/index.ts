import { Router } from "express";
import { AuthController } from "../modules/auth/auth.controller.js";
import { PrismaAuthRepository } from "../modules/auth/auth.repository.js";
import { createAuthRouter } from "../modules/auth/auth.routes.js";
import { AuthService } from "../modules/auth/auth.service.js";
import { EventController } from "../modules/events/event.controller.js";
import { PrismaEventRepository } from "../modules/events/event.repository.js";
import { createEventRouter } from "../modules/events/event.routes.js";
import { EventService } from "../modules/events/event.service.js";

export interface ApiRouterDependencies {
  authService?: AuthService;
  eventService?: EventService;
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

  router.use("/auth", createAuthRouter(authController));
  router.use("/events", createEventRouter(eventController));

  return router;
}

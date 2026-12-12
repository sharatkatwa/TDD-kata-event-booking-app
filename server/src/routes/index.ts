import { Router } from "express";
import { AuthController } from "../modules/auth/auth.controller.js";
import { PrismaAuthRepository } from "../modules/auth/auth.repository.js";
import { createAuthRouter } from "../modules/auth/auth.routes.js";
import { AuthService } from "../modules/auth/auth.service.js";

export interface ApiRouterDependencies {
  authService?: AuthService;
}

/**
 * Aggregates and mounts all API module routers under `/api`.
 */
export function createApiRouter(deps: ApiRouterDependencies = {}): Router {
  const router = Router();

  const authService =
    deps.authService ?? new AuthService(new PrismaAuthRepository());
  const authController = new AuthController(authService);

  router.use("/auth", createAuthRouter(authController));

  return router;
}

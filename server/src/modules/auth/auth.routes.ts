import { Router } from "express";
import type { AuthController } from "./auth.controller.js";

/**
 * Creates the Express router for `/api/auth` endpoints.
 */
export function createAuthRouter(authController: AuthController): Router {
  const router = Router();

  router.post("/register", authController.register);
  router.post("/login", authController.login);

  return router;
}

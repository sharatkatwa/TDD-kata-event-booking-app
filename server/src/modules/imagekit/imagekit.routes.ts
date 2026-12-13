import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import type { ImageKitController } from "./imagekit.controller.js";

/**
 * Creates the Express router for `/api/imagekit-auth`.
 */
export function createImageKitRouter(
  imageKitController: ImageKitController,
): Router {
  const router = Router();

  router.use(authenticate);
  router.get("/", imageKitController.getAuthParameters);

  return router;
}

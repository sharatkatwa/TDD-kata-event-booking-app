import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/apiError.js";

/**
 * Handles unmatched routes with a standardized 404 JSON response.
 */
export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: "Route not found" });
}

/**
 * Global Express error-handling middleware translating ApiError, malformed JSON,
 * and unexpected failures into consistent JSON responses.
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as { status?: number }).status === 400
  ) {
    res.status(400).json({ error: "Invalid JSON payload" });
    return;
  }

  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
}

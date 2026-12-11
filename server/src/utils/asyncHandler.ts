import type { Request, Response, NextFunction } from "express";

/**
 * Wraps an async Express route handler so rejected promises and thrown errors
 * are forwarded consistently to Express error-handling middleware.
 */

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}

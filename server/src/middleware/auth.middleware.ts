import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { UserRole } from "../types/user.js";
import { ApiError } from "../utils/apiError.js";
import { verifyAccessToken } from "../utils/jwt.js";

/**
 * Verifies the Bearer JWT in the Authorization header and attaches
 * the decoded user payload to `req.user`.
 */
export function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    next(new ApiError(401, "Authentication required"));
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    next(new ApiError(401, "Authentication required"));
    return;
  }

  try {
    req.user = verifyAccessToken(token);
    next();
  } catch {
    next(new ApiError(401, "Invalid or expired token"));
  }
}

/**
 * Restricts route access to users matching one of the allowed roles.
 */
export function authorizeRoles(...allowedRoles: UserRole[]): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(401, "Authentication required"));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new ApiError(403, "Forbidden: admin access required"));
      return;
    }

    next();
  };
}

/**
 * Middleware requiring the authenticated user to hold the ADMIN role.
 */
export const requireAdmin: RequestHandler = authorizeRoles("ADMIN");

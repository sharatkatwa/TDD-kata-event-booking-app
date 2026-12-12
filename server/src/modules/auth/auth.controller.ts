import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler.js";
import type { AuthService } from "./auth.service.js";

/**
 * HTTP controller handling authentication endpoints.
 */
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = asyncHandler(async (req: Request, res: Response) => {
    const user = await this.authService.register(req.body ?? {});
    res.status(201).json({
      message: "User registered successfully",
      user,
    });
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.authService.login(req.body ?? {});
    res.status(200).json({
      message: "Login successful",
      ...result,
    });
  });
}

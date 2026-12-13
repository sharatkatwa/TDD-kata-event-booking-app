import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler.js";
import type { ImageKitService } from "./imagekit.service.js";

/**
 * HTTP controller handling ImageKit client-side upload authentication.
 */
export class ImageKitController {
  constructor(private readonly imageKitService: ImageKitService) {}

  getAuthParameters = asyncHandler(async (_req: Request, res: Response) => {
    const authParams = this.imageKitService.getAuthParameters();
    res.status(200).json(authParams);
  });
}

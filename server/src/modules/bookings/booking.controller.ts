import type { Request, Response } from "express";
import { ApiError } from "../../utils/apiError.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import type { BookingService } from "./booking.service.js";

/**
 * HTTP controller handling ticket booking, listing user bookings, and cancellations.
 */
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  private getParamId(req: Request): string {
    const rawId = req.params["id"];
    return Array.isArray(rawId) ? (rawId[0] ?? "") : (rawId ?? "");
  }

  private getUserId(req: Request): string {
    if (!req.user?.userId) {
      throw new ApiError(401, "Authentication required");
    }
    return req.user.userId;
  }

  book = asyncHandler(async (req: Request, res: Response) => {
    const tickets = (req.body as { tickets?: unknown } | undefined)?.tickets;
    const booking = await this.bookingService.bookTickets(
      this.getUserId(req),
      this.getParamId(req),
      tickets,
    );

    res.status(201).json({
      message: "Tickets booked successfully",
      booking,
    });
  });

  getMyBookings = asyncHandler(async (req: Request, res: Response) => {
    const bookings = await this.bookingService.getMyBookings(
      this.getUserId(req),
    );
    res.status(200).json({ bookings });
  });

  cancel = asyncHandler(async (req: Request, res: Response) => {
    const booking = await this.bookingService.cancelBooking(
      this.getUserId(req),
      this.getParamId(req),
    );

    res.status(200).json({
      message: "Booking cancelled successfully",
      booking,
    });
  });
}

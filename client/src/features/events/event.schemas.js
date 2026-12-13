import { z } from "zod";

export const eventFormSchema = z.object({
  name: z.string().trim().min(1, "Event name is required"),
  eventCode: z.string().trim().min(1, "Event code is required"),
  category: z.string().trim().min(1, "Category is required"),
  venue: z.string().trim().min(1, "Venue is required"),
  imageUrl: z
    .string()
    .trim()
    .refine(
      (val) => !val || /^https?:\/\/.+/i.test(val),
      "Event image must be a valid HTTP or HTTPS URL",
    )
    .optional()
    .or(z.literal("")),
  startsAt: z
    .string()
    .min(1, "Date & time is required")
    .refine((val) => !Number.isNaN(new Date(val).getTime()), {
      message: "Enter a valid date and time",
    }),
  ticketPrice: z.coerce
    .number({ error: "Ticket price must be a number" })
    .min(0, "Ticket price cannot be negative"),
  availableSeats: z.coerce
    .number({ error: "Available seats must be a number" })
    .int("Available seats must be a whole number")
    .min(0, "Available seats cannot be negative"),
});

export const addSeatsSchema = z.object({
  seats: z.coerce
    .number({ error: "Enter a valid number of seats" })
    .int("Seats must be a whole number")
    .min(1, "Add at least 1 seat"),
});

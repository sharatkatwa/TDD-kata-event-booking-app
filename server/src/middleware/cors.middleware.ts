import cors from "cors";
import { env } from "../config/env.js";
import { ApiError } from "../utils/apiError.js";

/**
 * Application-level CORS middleware configured from `CORS_ORIGIN`.
 */
export const corsMiddleware = cors({
  origin: (origin, callback) => {
    if (!origin || env.corsOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(new ApiError(403, "Origin not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
});

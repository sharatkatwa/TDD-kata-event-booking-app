import cookieParser from "cookie-parser";
import express, { type Express } from "express";
import { corsMiddleware } from "./cors.middleware.js";

/**
 * Registers application-level middlewares (CORS, body parsers, and cookies).
 */
export function applyAppMiddlewares(app: Express): void {
  app.use(corsMiddleware);
  app.use(express.json({ limit: "10kb" }));
  app.use(express.urlencoded({ extended: true, limit: "10kb" }));
  app.use(cookieParser());
}

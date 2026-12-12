import express, { type Express, type Request, type Response } from "express";
import cookieParser from "cookie-parser";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware.js";
import { createApiRouter, type ApiRouterDependencies } from "./routes/index.js";

export type AppDependencies = ApiRouterDependencies;

/**
 * Builds and configures the Express application with injectable module dependencies.
 */
export function createApp(deps: AppDependencies = {}): Express {
  const app: Express = express();

  // Built-in middlewares
  app.use(express.json({ limit: "10kb" }));
  app.use(express.urlencoded({ extended: true, limit: "10kb" }));
  app.use(cookieParser());

  // Routes
  app.get("/", (_req: Request, res: Response) => {
    res.json({ message: "API is running" });
  });

  app.get("/health", (_req: Request, res: Response) => {
    res.status(200).json({ status: "ok" });
  });

  app.use("/api", createApiRouter(deps));

  // 404 & global error handlers
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app: Express = createApp();

export default app;

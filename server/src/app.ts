import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import cookieParser from "cookie-parser";
import { AuthController } from "./modules/auth/auth.controller.js";
import { PrismaAuthRepository } from "./modules/auth/auth.repository.js";
import { createAuthRouter } from "./modules/auth/auth.routes.js";
import { AuthService } from "./modules/auth/auth.service.js";
import { ApiError } from "./utils/apiError.js";

export interface AppDependencies {
  authService?: AuthService;
}

/**
 * Builds and configures the Express application with injectable module dependencies.
 */
export function createApp(deps: AppDependencies = {}): Express {
  const app: Express = express();

  const authService =
    deps.authService ?? new AuthService(new PrismaAuthRepository());
  const authController = new AuthController(authService);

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

  app.use("/api/auth", createAuthRouter(authController));

  // 404 handler
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: "Route not found" });
  });

  // Global error handler
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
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
  });

  return app;
}

const app: Express = createApp();

export default app;

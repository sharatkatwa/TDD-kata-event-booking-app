import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import jwt from "jsonwebtoken";
import request from "supertest";
import { describe, it, expect, vi } from "vitest";
import { env } from "../../config/env.js";
import { authenticate } from "../../middleware/auth.middleware.js";
import { ApiError } from "../../utils/apiError.js";
import { signAccessToken } from "../../utils/jwt.js";
import { user } from "./constants.js";

const createTestApp = () => {
  const app = express();
  app.get("/protected", authenticate, (req: Request, res: Response) => {
    res.status(200).json({ user: req.user });
  });
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ApiError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: "Internal server error" });
  });
  return app;
};

describe("authenticate middleware", () => {
  it("should reject requests without an authorization token", async () => {
    const app = createTestApp();

    const response = await request(app).get("/protected");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Authentication required" });
  });

  it("should reject requests with a non-Bearer authorization header", async () => {
    const app = createTestApp();

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Basic some-credentials");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Authentication required" });
  });

  it("should reject requests with an invalid token", async () => {
    const app = createTestApp();

    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer invalid.jwt.token");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Invalid or expired token" });
  });

  it("should reject requests with an expired token", async () => {
    const app = createTestApp();
    const expiredToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      env.jwtSecret,
      { expiresIn: -10 },
    );

    const response = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${expiredToken}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Invalid or expired token" });
  });

  it("should attach authenticated user information to req.user", () => {
    const token = signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    const req = {
      headers: { authorization: `Bearer ${token}` },
    } as unknown as Request;
    const res = {} as Response;
    const next = vi.fn();

    authenticate(req, res, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.user).toEqual({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
  });

  it("should allow authenticated requests with a valid JWT token", async () => {
    const app = createTestApp();
    const token = signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const response = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      user: {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
    });
  });
});

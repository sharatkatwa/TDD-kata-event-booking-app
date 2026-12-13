import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { createApp } from "../../app.js";
import { env } from "../../config/env.js";
import { ImageKitService } from "../../modules/imagekit/imagekit.service.js";
import { signAccessToken } from "../../utils/jwt.js";
import { user } from "../unit/constants.js";

const allowedOrigin = env.corsOrigins[0] ?? "http://localhost:5173";

describe("GET /api/imagekit-auth", () => {
  const createTestApp = (
    authParams = {
      token: "fresh-token-1",
      expire: 1735689600,
      signature: "fresh-signature-1",
    },
  ) => {
    const getAuthenticationParameters = vi.fn().mockReturnValue(authParams);
    const imageKitService = new ImageKitService(() => ({
      getAuthenticationParameters,
    }));
    const app = createApp({ imageKitService });
    const token = signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return { app, token, getAuthenticationParameters };
  };

  it("should reject unauthenticated requests with 401", async () => {
    const { app } = createTestApp();

    const response = await request(app).get("/api/imagekit-auth");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Authentication required" });
  });

  it("should return { token, expire, signature } for authenticated users with CORS headers", async () => {
    const { app, token, getAuthenticationParameters } = createTestApp();

    const response = await request(app)
      .get("/api/imagekit-auth")
      .set("Origin", allowedOrigin)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.headers["access-control-allow-origin"]).toBe(
      allowedOrigin,
    );
    expect(getAuthenticationParameters).toHaveBeenCalledTimes(1);
    expect(response.body).toEqual({
      token: "fresh-token-1",
      expire: 1735689600,
      signature: "fresh-signature-1",
    });
  });

  it("should allow preflight OPTIONS request from the frontend origin", async () => {
    const { app } = createTestApp();

    const response = await request(app)
      .options("/api/imagekit-auth")
      .set("Origin", allowedOrigin)
      .set("Access-Control-Request-Method", "GET")
      .set("Access-Control-Request-Headers", "Authorization, Content-Type");

    expect(response.status).toBe(204);
    expect(response.headers["access-control-allow-origin"]).toBe(
      allowedOrigin,
    );
    expect(response.headers["access-control-allow-headers"]).toContain(
      "Authorization",
    );
  });
});

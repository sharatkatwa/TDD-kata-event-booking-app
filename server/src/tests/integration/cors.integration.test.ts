import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../app.js";

describe("CORS configuration", () => {
  it("should include CORS headers for allowed frontend origin", async () => {
    const app = createApp();

    const response = await request(app)
      .get("/health")
      .set("Origin", "http://localhost:5173");

    expect(response.status).toBe(200);
    expect(response.headers["access-control-allow-origin"]).toBe(
      "http://localhost:5173",
    );
    expect(response.headers["access-control-allow-credentials"]).toBe("true");
  });

  it("should handle preflight OPTIONS requests with Authorization header", async () => {
    const app = createApp();

    const response = await request(app)
      .options("/api/events")
      .set("Origin", "http://localhost:5173")
      .set("Access-Control-Request-Method", "POST")
      .set("Access-Control-Request-Headers", "Authorization, Content-Type");

    expect(response.status).toBe(204);
    expect(response.headers["access-control-allow-origin"]).toBe(
      "http://localhost:5173",
    );
    expect(response.headers["access-control-allow-headers"]).toContain(
      "Authorization",
    );
  });

  it("should reject requests from disallowed origins with 403", async () => {
    const app = createApp();

    const response = await request(app)
      .get("/health")
      .set("Origin", "https://malicious.example.com");

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ error: "Origin not allowed by CORS" });
  });
});

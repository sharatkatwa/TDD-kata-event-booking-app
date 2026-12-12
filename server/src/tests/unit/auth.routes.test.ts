import request from "supertest";
import { describe, it, expect, vi } from "vitest";
import { createApp } from "../../app.js";
import { AuthService } from "../../modules/auth/auth.service.js";
import { verifyAccessToken } from "../../utils/jwt.js";
import {
  loginInput,
  registrationInput,
  storedUser,
  user,
} from "./constants.js";

const createMockAuthService = (
  existingUser: typeof storedUser | null = null,
) => {
  const mockRepo = {
    findUserByEmail: vi.fn().mockResolvedValue(existingUser),
    createUser: vi.fn().mockResolvedValue(user),
  };

  return {
    mockRepo,
    authService: new AuthService(mockRepo),
  };
};

describe("Auth HTTP routes", () => {
  describe("POST /api/auth/register", () => {
    it("should register a new user and return 201 without passwordHash", async () => {
      const { authService } = createMockAuthService(null);
      const app = createApp({ authService });

      const response = await request(app)
        .post("/api/auth/register")
        .send(registrationInput);

      expect(response.status).toBe(201);
      expect(response.body).toEqual({
        message: "User registered successfully",
        user,
      });
      expect(response.body.user).not.toHaveProperty("password");
      expect(response.body.user).not.toHaveProperty("passwordHash");
    });

    it("should return 409 when registering with an already registered email", async () => {
      const { authService } = createMockAuthService(storedUser);
      const app = createApp({ authService });

      const response = await request(app)
        .post("/api/auth/register")
        .send(registrationInput);

      expect(response.status).toBe(409);
      expect(response.body).toEqual({ error: "Email already registered" });
    });

    it("should return 400 for invalid email or missing required fields", async () => {
      const { authService } = createMockAuthService(null);
      const app = createApp({ authService });

      const missingRes = await request(app)
        .post("/api/auth/register")
        .send({ email: registrationInput.email });

      expect(missingRes.status).toBe(400);
      expect(missingRes.body).toEqual({
        error: "Name, email, and password are required",
      });

      const invalidEmailRes = await request(app)
        .post("/api/auth/register")
        .send({ ...registrationInput, email: "bad-email" });

      expect(invalidEmailRes.status).toBe(400);
      expect(invalidEmailRes.body).toEqual({ error: "Invalid email address" });
    });
  });

  describe("POST /api/auth/login", () => {
    it("should login with valid credentials and return 200 with accessToken and user", async () => {
      const { authService } = createMockAuthService(storedUser);
      const app = createApp({ authService });

      const response = await request(app)
        .post("/api/auth/login")
        .send(loginInput);

      expect(response.status).toBe(200);
      expect(response.body.message).toBe("Login successful");
      expect(typeof response.body.accessToken).toBe("string");
      expect(verifyAccessToken(response.body.accessToken)).toEqual({
        userId: storedUser.id,
        email: storedUser.email,
        role: storedUser.role,
      });
      expect(response.body.user).toEqual(user);
      expect(response.body.user).not.toHaveProperty("password");
      expect(response.body.user).not.toHaveProperty("passwordHash");
    });

    it("should return 401 when credentials are invalid", async () => {
      const { authService } = createMockAuthService(storedUser);
      const app = createApp({ authService });

      const response = await request(app)
        .post("/api/auth/login")
        .send({ email: loginInput.email, password: "WrongPassword@123" });

      expect(response.status).toBe(401);
      expect(response.body).toEqual({ error: "Invalid email or password" });
    });
  });
});

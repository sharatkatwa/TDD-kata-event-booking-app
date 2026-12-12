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
} from "../unit/constants.js";

const createTestAuthApp = (
  existingUser: typeof storedUser | null = null,
) => {
  const mockRepo = {
    findUserByEmail: vi.fn().mockResolvedValue(existingUser),
    createUser: vi.fn().mockResolvedValue(user),
  };
  const authService = new AuthService(mockRepo);
  return {
    app: createApp({ authService }),
    mockRepo,
  };
};

describe("Authentication API integration", () => {
  describe("POST /api/auth/register", () => {
    it("should register a user and return 201 with sanitized user body", async () => {
      const { app, mockRepo } = createTestAuthApp(null);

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
      expect(mockRepo.createUser).toHaveBeenCalledTimes(1);
    });

    it("should ignore role=ADMIN in registration payload and register as USER", async () => {
      const { app, mockRepo } = createTestAuthApp(null);

      const response = await request(app)
        .post("/api/auth/register")
        .send({ ...registrationInput, role: "ADMIN" });

      expect(response.status).toBe(201);
      expect(response.body.user.role).toBe("USER");
      expect(mockRepo.createUser.mock.calls[0][0]).not.toHaveProperty("role");
    });

    it("should return 400 when required fields are missing", async () => {
      const { app } = createTestAuthApp(null);

      const response = await request(app)
        .post("/api/auth/register")
        .send({ email: registrationInput.email });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: "Name, email, and password are required",
      });
    });

    it("should return 400 when email format is invalid", async () => {
      const { app } = createTestAuthApp(null);

      const response = await request(app)
        .post("/api/auth/register")
        .send({ ...registrationInput, email: "not-an-email" });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: "Invalid email address" });
    });

    it("should return 400 for malformed JSON payload", async () => {
      const { app } = createTestAuthApp(null);

      const response = await request(app)
        .post("/api/auth/register")
        .set("Content-Type", "application/json")
        .send('{"name": "Sharat",');

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: "Invalid JSON payload" });
    });

    it("should return 409 when email is already registered", async () => {
      const { app } = createTestAuthApp(storedUser);

      const response = await request(app)
        .post("/api/auth/register")
        .send(registrationInput);

      expect(response.status).toBe(409);
      expect(response.body).toEqual({ error: "Email already registered" });
    });
  });

  describe("POST /api/auth/login", () => {
    it("should authenticate user and return 200 with JWT accessToken and user", async () => {
      const { app } = createTestAuthApp(storedUser);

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

    it("should return 400 when email or password is missing", async () => {
      const { app } = createTestAuthApp(storedUser);

      const response = await request(app)
        .post("/api/auth/login")
        .send({ email: loginInput.email });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: "Email and password are required",
      });
    });

    it("should return 401 when email does not exist", async () => {
      const { app } = createTestAuthApp(null);

      const response = await request(app)
        .post("/api/auth/login")
        .send(loginInput);

      expect(response.status).toBe(401);
      expect(response.body).toEqual({ error: "Invalid email or password" });
    });

    it("should return 401 when password is incorrect", async () => {
      const { app } = createTestAuthApp(storedUser);

      const response = await request(app)
        .post("/api/auth/login")
        .send({ email: loginInput.email, password: "WrongPassword@123" });

      expect(response.status).toBe(401);
      expect(response.body).toEqual({ error: "Invalid email or password" });
    });
  });
});

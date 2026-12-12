import { describe, it, expect, vi } from "vitest";
import { AuthService } from "../../modules/auth/auth.service.js";

describe("AuthService", () => {
  describe("register", () => {
    it("should register a user with valid details", async () => {
      const mockRepository = {
        findUserByEmail: vi.fn().mockResolvedValue(null),
        createUser: vi.fn().mockResolvedValue({
          id: "user-123",
          name: "Sharat",
          email: "sharat@example.com",
          role: "USER",
        }),
      };

      const authService = new AuthService(mockRepository);

      // Act
      await authService.register({
        name: "Sharat",
        email: "sharat@example.com",
        password: "Password@123",
      });

      // Assert
      expect(mockRepository.createUser).toHaveBeenCalled();
    });

    it("should reject registration if email already exists", async () => {
      const mockRepository = {
        findUserByEmail: vi.fn().mockResolvedValue({
          id: "user-123",
          name: "Existing User",
          email: "sharat@example.com",
          passwordHash: "hashed-password",
          role: "USER",
        }),
        createUser: vi.fn(),
      };

      const authService = new AuthService(mockRepository);

      await expect(
        authService.register({
          name: "Sharat",
          email: "sharat@example.com",
          password: "Password@123",
        }),
      ).rejects.toThrow("Email already registered");

      expect(mockRepository.createUser).not.toHaveBeenCalled();
    });

    it("should hash the password before storing the user", async () => {
      const mockRepository = {
        findUserByEmail: vi.fn().mockResolvedValue(null),
        createUser: vi.fn().mockResolvedValue({
          id: "user-123",
          name: "Sharat",
          email: "sharat@example.com",
          role: "USER",
        }),
      };

      const authService = new AuthService(mockRepository);

      await authService.register({
        name: "Sharat",
        email: "sharat@example.com",
        password: "Password@123",
      });

      const savedUser = mockRepository.createUser.mock.calls[0][0];

      expect(savedUser.passwordHash).not.toBe("Password@123");
      expect(savedUser.passwordHash).toBeTruthy();
    });

    it("should not expose password or passwordHash in the response", async () => {
      const mockRepository = {
        findUserByEmail: vi.fn().mockResolvedValue(null),
        createUser: vi.fn().mockResolvedValue({
          id: "user-123",
          name: "Sharat",
          email: "sharat@example.com",
          passwordHash: "$2b$12$somehash",
          role: "USER",
        }),
      };

      const authService = new AuthService(mockRepository);

      const result = await authService.register({
        name: "Sharat",
        email: "sharat@example.com",
        password: "Password@123",
      });

      expect(result).not.toHaveProperty("password");
      expect(result).not.toHaveProperty("passwordHash");
    });
  });
});

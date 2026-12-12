import { describe, it, expect, vi } from "vitest";
import { AuthService } from "../../modules/auth/auth.service.js";

const user = {
  id: "user-123",
  name: "Sharat",
  email: "sharat@example.com",
  role: "USER",
};

const registrationInput = {
  name: user.name,
  email: user.email,
  password: "Password@123",
};

const createMockRepository = (existingUser = null, createdUser = user) => ({
  findUserByEmail: vi.fn().mockResolvedValue(existingUser),
  createUser: vi.fn().mockResolvedValue(createdUser),
});

describe("AuthService", () => {
  describe("register", () => {
    it("should register a user with valid details", async () => {
      const mockRepository = createMockRepository();
      const authService = new AuthService(mockRepository);

      await authService.register(registrationInput);

      expect(mockRepository.createUser).toHaveBeenCalled();
    });

    it("should reject registration if email already exists", async () => {
      const mockRepository = createMockRepository(user);
      const authService = new AuthService(mockRepository);

      await expect(authService.register(registrationInput)).rejects.toThrow(
        "Email already registered",
      );

      expect(mockRepository.createUser).not.toHaveBeenCalled();
    });

    it("should hash the password before storing the user", async () => {
      const mockRepository = createMockRepository();
      const authService = new AuthService(mockRepository);

      await authService.register(registrationInput);

      const savedUser = mockRepository.createUser.mock.calls[0][0];

      expect(savedUser.passwordHash).not.toBe(registrationInput.password);
      expect(savedUser.passwordHash).toBeTruthy();
    });

    it("should not expose password or passwordHash in the response", async () => {
      const mockRepository = createMockRepository(null, {
        ...user,
        passwordHash: "$2b$12$somehash",
      });

      const authService = new AuthService(mockRepository);

      const result = await authService.register(registrationInput);

      expect(result).not.toHaveProperty("password");
      expect(result).not.toHaveProperty("passwordHash");
    });
  });
});

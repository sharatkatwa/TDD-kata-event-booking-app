import { describe, it, expect, vi } from "vitest";
import { AuthService } from "../../modules/auth/auth.service.js";

describe("AuthService", () => {
  describe("register", () => {
    it("should register a user with valid details", async () => {
      const mockRepository = {
        findUserByEmail: vi.fn().mockResolvedValue(null),
        createUser: vi.fn(),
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
  });
});
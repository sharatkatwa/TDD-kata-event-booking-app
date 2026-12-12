import bcrypt from "bcrypt";
import { describe, it, expect, vi } from "vitest";
import { AuthService } from "../../modules/auth/auth.service.js";
import { verifyAccessToken } from "../../utils/jwt.js";
import {
  user,
  registrationInput,
  storedUser,
  loginInput,
} from "./constants.js";

const createMockRepository = (
  existingUser: any = null,
  createdUser: {
    id: string;
    name: string;
    email: string;
    role: "USER" | "ADMIN";
    passwordHash?: string;
  } = user,
) => ({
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
      await expect(
        bcrypt.compare(registrationInput.password, savedUser.passwordHash),
      ).resolves.toBe(true);
    });

    it("should reject registration with an invalid email", async () => {
      const mockRepository = createMockRepository();
      const authService = new AuthService(mockRepository);

      await expect(
        authService.register({
          ...registrationInput,
          email: "invalid-email",
        }),
      ).rejects.toThrow("Invalid email address");

      expect(mockRepository.createUser).not.toHaveBeenCalled();
    });

    it("should reject registration when required fields are missing", async () => {
      const mockRepository = createMockRepository();
      const authService = new AuthService(mockRepository);

      await expect(
        authService.register({
          name: "",
          email: registrationInput.email,
          password: registrationInput.password,
        }),
      ).rejects.toThrow("Name, email, and password are required");

      await expect(
        authService.register({
          name: registrationInput.name,
          email: "",
          password: registrationInput.password,
        }),
      ).rejects.toThrow("Name, email, and password are required");

      await expect(
        authService.register({
          name: registrationInput.name,
          email: registrationInput.email,
          password: "",
        }),
      ).rejects.toThrow("Name, email, and password are required");

      expect(mockRepository.createUser).not.toHaveBeenCalled();
    });

    it("should not allow users to register themselves as ADMIN", async () => {
      const mockRepository = createMockRepository();
      const authService = new AuthService(mockRepository);

      const result = await authService.register({
        ...registrationInput,
        role: "ADMIN",
      } as typeof registrationInput);

      const savedUser = mockRepository.createUser.mock.calls[0][0] as Record<
        string,
        unknown
      >;

      expect(savedUser.role).not.toBe("ADMIN");
      expect(result.role).toBe("USER");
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

  describe("login", () => {
    it("should login a user with valid credentials and return an access token", async () => {
      const mockRepository = createMockRepository(storedUser);
      const authService = new AuthService(mockRepository);

      const result = await authService.login(loginInput);

      expect(mockRepository.findUserByEmail).toHaveBeenCalledWith(
        loginInput.email,
      );
      expect(typeof result.accessToken).toBe("string");
      expect(result.accessToken.length).toBeGreaterThan(0);

      const payload = verifyAccessToken(result.accessToken);
      expect(payload).toEqual({
        userId: storedUser.id,
        email: storedUser.email,
        role: storedUser.role,
      });

      expect(result.user).toEqual({
        id: storedUser.id,
        name: storedUser.name,
        email: storedUser.email,
        role: storedUser.role,
      });
    });

    it("should reject login if user with email does not exist", async () => {
      const mockRepository = createMockRepository(null);
      const authService = new AuthService(mockRepository);

      await expect(authService.login(loginInput)).rejects.toThrow(
        "Invalid email or password",
      );
    });

    it("should reject login if password is incorrect", async () => {
      const mockRepository = createMockRepository(storedUser);
      const authService = new AuthService(mockRepository);

      await expect(
        authService.login({
          email: loginInput.email,
          password: "WrongPassword@123",
        }),
      ).rejects.toThrow("Invalid email or password");
    });

    it("should not expose password or passwordHash in the login user response", async () => {
      const mockRepository = createMockRepository(storedUser);
      const authService = new AuthService(mockRepository);

      const result = await authService.login(loginInput);

      expect(result.user).not.toHaveProperty("password");
      expect(result.user).not.toHaveProperty("passwordHash");
    });
  });
});

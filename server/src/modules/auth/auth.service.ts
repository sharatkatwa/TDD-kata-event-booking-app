import bcrypt from "bcrypt";
import { ApiError } from "../../utils/apiError.js";
import { signAccessToken } from "../../utils/jwt.js";
import type { LoginUserRequest, RegisterUserRequest } from "../../types/user.js";
import type { AuthRepository } from "./auth.repository.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class AuthService {
  constructor(private readonly authRepository: AuthRepository) {}

  private toPublicUser(user: {
    id: string;
    name: string;
    email: string;
    role: "USER" | "ADMIN";
  }) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  }

  async register(input: RegisterUserRequest) {
    const name = typeof input.name === "string" ? input.name.trim() : "";
    const email =
      typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
    const password = typeof input.password === "string" ? input.password : "";

    if (!name || !email || !password.trim()) {
      throw new ApiError(400, "Name, email, and password are required");
    }

    if (!EMAIL_REGEX.test(email)) {
      throw new ApiError(400, "Invalid email address");
    }

    const existingUser = await this.authRepository.findUserByEmail(email);

    if (existingUser) {
      throw new ApiError(409, "Email already registered");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await this.authRepository.createUser({
      name,
      email,
      passwordHash,
    });

    return this.toPublicUser(user);
  }

  async login(input: LoginUserRequest) {
    const email =
      typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
    const password = typeof input.password === "string" ? input.password : "";

    if (!email || !password.trim()) {
      throw new ApiError(400, "Email and password are required");
    }

    const user = await this.authRepository.findUserByEmail(email);

    if (!user) {
      throw new ApiError(401, "Invalid email or password");
    }

    const isPasswordValid = await bcrypt.compare(
      input.password,
      user.passwordHash,
    );

    if (!isPasswordValid) {
      throw new ApiError(401, "Invalid email or password");
    }

    const accessToken = signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      user: this.toPublicUser(user),
    };
  }
}

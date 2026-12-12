import bcrypt from "bcrypt";
import { ApiError } from "../../utils/apiError.js";
import { signAccessToken } from "../../utils/jwt.js";
import type { LoginUserRequest, RegisterUserRequest } from "../../types/user.js";
import type { AuthRepository } from "./auth.repository.js";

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
    const existingUser = await this.authRepository.findUserByEmail(input.email);

    if (existingUser) {
      throw new ApiError(409, "Email already registered");
    }

    const passwordHash = await bcrypt.hash(input.password, 10);

    const user = await this.authRepository.createUser({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    return this.toPublicUser(user);
  }

  async login(input: LoginUserRequest) {
    const user = await this.authRepository.findUserByEmail(input.email);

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

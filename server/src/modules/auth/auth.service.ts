import bcrypt from "bcrypt";
import type { AuthRepository } from "./auth.repository.ts";

export class AuthService {
  constructor(private readonly authRepository: AuthRepository) {}

  async register(input: { name: string; email: string; password: string }) {
    const existingUser = await this.authRepository.findUserByEmail(input.email);

    if (existingUser) {
      throw new Error("Email already registered");
    }

    const passwordHash = await bcrypt.hash(input.password, 10);

    const user = await this.authRepository.createUser({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  }
  async login(){}
}

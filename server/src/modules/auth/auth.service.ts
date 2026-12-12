import type { AuthRepository } from "./auth.repository.ts";

export class AuthService {
  constructor(private readonly authRepository: AuthRepository) {}

  async register(input: { name: string; email: string; password: string }) {
    const existingUser = await this.authRepository.findUserByEmail(input.email);

    if (existingUser) {
      throw new Error("Email already registered");
    }

    return await this.authRepository.createUser({
      name: input.name,
      email: input.email,
      passwordHash: input.password, // Temporary; hashing comes next
    });
  }
}

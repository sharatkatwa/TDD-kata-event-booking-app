import { db } from "../../config/database.js";

export interface AuthRepository {
  findUserByEmail(email: string): Promise<{
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    role: "USER" | "ADMIN";
  } | null>;

  createUser(data: {
    name: string;
    email: string;
    passwordHash: string;
  }): Promise<{
    id: string;
    name: string;
    email: string;
    role: "USER" | "ADMIN";
  }>;
}

/**
 * PostgreSQL/Prisma 8 implementation of AuthRepository.
 */
export class PrismaAuthRepository implements AuthRepository {
  async findUserByEmail(email: string) {
    return db.orm.public.User.where({ email }).first();
  }

  async createUser(data: {
    name: string;
    email: string;
    passwordHash: string;
  }) {
    return db.orm.public.User.create(data);
  }
}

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

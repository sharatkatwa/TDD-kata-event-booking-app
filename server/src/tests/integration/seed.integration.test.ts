import bcrypt from "bcrypt";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { db } from "../../config/database.js";
import { PrismaAuthRepository } from "../../modules/auth/auth.repository.js";
import { seedAdmin } from "../../prisma/seed.js";

const TEST_ADMIN_PREFIX = "pg-seed-admin-";

describe("seedAdmin (PostgreSQL integration)", () => {
  const authRepo = new PrismaAuthRepository();

  beforeEach(async () => {
    await db.orm.public.User.where((u) =>
      u.email.like(`${TEST_ADMIN_PREFIX}%`),
    ).deleteAll();
  });

  afterAll(async () => {
    await db.orm.public.User.where((u) =>
      u.email.like(`${TEST_ADMIN_PREFIX}%`),
    ).deleteAll();
    await db.close();
  });

  it("should create a new ADMIN user with hashed password and be idempotent", async () => {
    const email = `${TEST_ADMIN_PREFIX}1@example.com`;

    const firstRun = await seedAdmin({
      name: "System Admin",
      email,
      password: "AdminPassword@123",
    });

    expect(firstRun.status).toBe("created");
    expect(firstRun.user.role).toBe("ADMIN");
    expect(firstRun.user.email).toBe(email);

    const stored = await authRepo.findUserByEmail(email);
    expect(stored?.role).toBe("ADMIN");
    await expect(
      bcrypt.compare("AdminPassword@123", stored!.passwordHash),
    ).resolves.toBe(true);

    const secondRun = await seedAdmin({
      name: "System Admin",
      email,
      password: "AdminPassword@123",
    });

    expect(secondRun.status).toBe("exists");
    expect(secondRun.user.id).toBe(firstRun.user.id);
  });

  it("should promote an existing USER account to ADMIN", async () => {
    const email = `${TEST_ADMIN_PREFIX}promote@example.com`;
    await authRepo.createUser({
      name: "Regular User",
      email,
      passwordHash: "$2b$10$hash",
    });

    const result = await seedAdmin({
      name: "Regular User",
      email,
      password: "AdminPassword@123",
    });

    expect(result.status).toBe("promoted");
    expect(result.user.role).toBe("ADMIN");

    const stored = await authRepo.findUserByEmail(email);
    expect(stored?.role).toBe("ADMIN");
  });
});

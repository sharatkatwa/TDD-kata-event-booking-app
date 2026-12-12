import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { db } from "../../config/database.js";
import { PrismaAuthRepository } from "../../modules/auth/auth.repository.js";

const TEST_EMAIL_PREFIX = "pg-auth-test-";
const makeTestEmail = (suffix: string) =>
  `${TEST_EMAIL_PREFIX}${suffix}@example.com`;

describe("PrismaAuthRepository (PostgreSQL integration)", () => {
  const repository = new PrismaAuthRepository();

  beforeEach(async () => {
    await db.orm.public.User.where((u) =>
      u.email.like(`${TEST_EMAIL_PREFIX}%`),
    ).deleteAll();
  });

  afterAll(async () => {
    await db.orm.public.User.where((u) =>
      u.email.like(`${TEST_EMAIL_PREFIX}%`),
    ).deleteAll();
    await db.close();
  });

  it("should create a user in PostgreSQL with generated UUID and default USER role", async () => {
    const email = makeTestEmail("create");

    const created = await repository.createUser({
      name: "Postgres Test User",
      email,
      passwordHash: "$2b$10$hashedpasswordplaceholder",
    });

    expect(created.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
    expect(created.name).toBe("Postgres Test User");
    expect(created.email).toBe(email);
    expect(created.role).toBe("USER");
  });

  it("should find an existing user by email from PostgreSQL", async () => {
    const email = makeTestEmail("find");
    const created = await repository.createUser({
      name: "Lookup User",
      email,
      passwordHash: "$2b$10$lookuphashplaceholder",
    });

    const found = await repository.findUserByEmail(email);

    expect(found).not.toBeNull();
    expect(found).toMatchObject({
      id: created.id,
      name: "Lookup User",
      email,
      passwordHash: "$2b$10$lookuphashplaceholder",
      role: "USER",
    });
  });

  it("should return null when no user exists for the given email", async () => {
    const found = await repository.findUserByEmail(
      makeTestEmail("nonexistent"),
    );

    expect(found).toBeNull();
  });

  it("should reject duplicate email creation via PostgreSQL unique constraint", async () => {
    const email = makeTestEmail("duplicate");

    await repository.createUser({
      name: "First User",
      email,
      passwordHash: "$2b$10$firsthash",
    });

    await expect(
      repository.createUser({
        name: "Second User",
        email,
        passwordHash: "$2b$10$secondhash",
      }),
    ).rejects.toThrow();
  });
});

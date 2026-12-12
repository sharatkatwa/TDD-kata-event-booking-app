import { pathToFileURL } from "node:url";
import bcrypt from "bcrypt";
import { db } from "../config/database.js";
import { isProduction } from "../config/env.js";

export interface SeedAdminInput {
  name?: string;
  email?: string;
  password?: string;
}

export interface SeedAdminResult {
  status: "created" | "promoted" | "exists";
  user: {
    id: string;
    name: string;
    email: string;
    role: "USER" | "ADMIN";
  };
}

/**
 * Idempotently ensures an initial ADMIN user exists in PostgreSQL.
 */
export async function seedAdmin(
  input: SeedAdminInput = {},
): Promise<SeedAdminResult> {
  const name = (input.name ?? process.env["ADMIN_NAME"] ?? "Admin").trim();
  const email = (
    input.email ??
    process.env["ADMIN_EMAIL"] ??
    "admin@example.com"
  )
    .trim()
    .toLowerCase();
  const password =
    input.password ??
    process.env["ADMIN_PASSWORD"] ??
    (isProduction ? "" : "Admin@123");

  if (!name || !email || !password) {
    throw new Error(
      "ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be non-empty",
    );
  }

  const existing = await db.orm.public.User.where({ email }).first();

  if (!existing) {
    const passwordHash = await bcrypt.hash(password, 10);
    const created = await db.orm.public.User.create({
      name,
      email,
      passwordHash,
      role: "ADMIN",
    });

    return {
      status: "created",
      user: {
        id: created.id,
        name: created.name,
        email: created.email,
        role: created.role,
      },
    };
  }

  if (existing.role !== "ADMIN") {
    const promoted = await db.orm.public.User.where({ id: existing.id }).update(
      { role: "ADMIN" },
    );

    const user = promoted ?? { ...existing, role: "ADMIN" as const };
    return {
      status: "promoted",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  return {
    status: "exists",
    user: {
      id: existing.id,
      name: existing.name,
      email: existing.email,
      role: existing.role,
    },
  };
}

async function main(): Promise<void> {
  try {
    const result = await seedAdmin();
    console.log(
      `Admin seed ${result.status}: ${result.user.email} (${result.user.role})`,
    );
  } finally {
    await db.close();
  }
}

const isEntryPoint =
  typeof process.argv[1] === "string" &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isEntryPoint) {
  main().catch((error: unknown) => {
    console.error("Failed to seed admin user:", error);
    process.exit(1);
  });
}

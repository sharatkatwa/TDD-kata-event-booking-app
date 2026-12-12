import bcrypt from "bcrypt";

export const user = {
  id: "user-123",
  name: "Sharat",
  email: "sharat@example.com",
  role: "USER" as const,
};

export const registrationInput = {
  name: user.name,
  email: user.email,
  password: "Password@123",
};

export const storedUser = {
  ...user,
  passwordHash: bcrypt.hashSync(registrationInput.password, 4),
};

export const loginInput = {
  email: user.email,
  password: registrationInput.password,
};

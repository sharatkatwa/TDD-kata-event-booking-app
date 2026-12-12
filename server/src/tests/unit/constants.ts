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

export const adminUser = {
  id: "admin-123",
  name: "Admin User",
  email: "admin@example.com",
  role: "ADMIN" as const,
};

export const futureEventDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
export const pastEventDate = new Date(Date.now() - 24 * 60 * 60 * 1000);

export const createEventInput = {
  eventCode: "EVT-101",
  name: "Rock Concert",
  venue: "Mumbai Arena",
  category: "concert",
  startsAt: futureEventDate.toISOString(),
  ticketPrice: 1500,
  availableSeats: 100,
};

export const storedEvent = {
  id: "event-123",
  eventCode: createEventInput.eventCode,
  name: createEventInput.name,
  venue: createEventInput.venue,
  category: createEventInput.category,
  startsAt: futureEventDate,
  ticketPrice: "1500.00",
  availableSeats: createEventInput.availableSeats,
  createdAt: new Date(),
  updatedAt: new Date(),
  deletedAt: null,
};

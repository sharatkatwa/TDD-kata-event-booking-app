import type { Models } from '../prisma/contract.d.js';

export type UserRole = Models.public_User['role'];

export type UserEntity = Omit<Models.public_User, 'bookings'>;

export type UserResponse = Omit<UserEntity, 'passwordHash'>;

export type RegisterUserRequest = {
  name: string;
  email: string;
  password: string;
};

export type LoginUserRequest = {
  email: string;
  password: string;
};

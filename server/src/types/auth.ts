import type { UserResponse, UserRole } from './user.js';

export type AccessTokenPayload = {
  userId: string;
  email: string;
  role: UserRole;
};

export type AuthSuccessResponse = {
  message: string;
  accessToken: string;
  user: UserResponse;
};

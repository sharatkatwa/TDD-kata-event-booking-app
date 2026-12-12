import { apiClient } from "../../lib/axios.js";

/**
 * Registers a new user account (`POST /api/auth/register`).
 */
export async function registerUser({ name, email, password }) {
  const response = await apiClient.post("/auth/register", {
    name,
    email,
    password,
  });
  return response.data;
}

/**
 * Authenticates a user and returns `{ message, accessToken, user }` (`POST /api/auth/login`).
 */
export async function loginUser({ email, password }) {
  const response = await apiClient.post("/auth/login", {
    email,
    password,
  });
  return response.data;
}

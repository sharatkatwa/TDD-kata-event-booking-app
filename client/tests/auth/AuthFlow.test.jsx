import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../../src/context/AuthContext.jsx";
import {
  apiClient,
  AUTH_TOKEN_KEY,
  AUTH_USER_KEY,
} from "../../src/lib/axios.js";
import { routes } from "../../src/routes/router.jsx";

function renderWithRouter(initialPath = "/login") {
  const testQueryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  const memoryRouter = createMemoryRouter(routes, {
    initialEntries: [initialPath],
  });

  return render(
    <QueryClientProvider client={testQueryClient}>
      <AuthProvider>
        <RouterProvider router={memoryRouter} />
      </AuthProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("Auth routing, Login, and Register", () => {
  it("redirects unauthenticated users from protected and admin routes to /login", async () => {
    renderWithRouter("/events");
    expect(
      await screen.findByRole("heading", { name: "Welcome back" }),
    ).toBeInTheDocument();

    cleanup();
    renderWithRouter("/admin/events");
    expect(
      await screen.findByRole("heading", { name: "Welcome back" }),
    ).toBeInTheDocument();
  });

  it("blocks regular USER from admin routes and redirects to /events", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({ data: { events: [] } });
    localStorage.setItem(AUTH_TOKEN_KEY, "user-jwt");
    localStorage.setItem(
      AUTH_USER_KEY,
      JSON.stringify({
        id: "user-1",
        name: "Maya Lin",
        email: "maya@studio.co",
        role: "USER",
      }),
    );

    renderWithRouter("/admin/events");

    expect(
      await screen.findByRole("heading", { name: "Discover Upcoming Events" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Manage Events")).not.toBeInTheDocument();
  });

  it("allows ADMIN users to access admin routes", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({ data: { events: [] } });
    localStorage.setItem(AUTH_TOKEN_KEY, "admin-jwt");
    localStorage.setItem(
      AUTH_USER_KEY,
      JSON.stringify({
        id: "admin-1",
        name: "Admin User",
        email: "admin@eventra.co",
        role: "ADMIN",
      }),
    );

    renderWithRouter("/admin");

    expect(
      await screen.findByRole("heading", { name: "Admin Dashboard" }),
    ).toBeInTheDocument();
  });

  it("validates login form, calls POST /auth/login, stores JWT, and redirects", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({ data: { events: [] } });
    const postSpy = vi.spyOn(apiClient, "post").mockResolvedValueOnce({
      data: {
        message: "Login successful",
        accessToken: "jwt-access-token",
        user: {
          id: "user-1",
          name: "Maya Lin",
          email: "maya@studio.co",
          role: "USER",
        },
      },
    });

    renderWithRouter("/login");

    await userEvent.type(
      screen.getByLabelText("Email address"),
      "maya@studio.co",
    );
    await userEvent.type(screen.getByLabelText("Password"), "Password@123");
    await userEvent.click(screen.getByRole("button", { name: "Sign In" }));

    await waitFor(() => {
      expect(postSpy).toHaveBeenCalledWith("/auth/login", {
        email: "maya@studio.co",
        password: "Password@123",
      });
    });

    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBe("jwt-access-token");
    expect(
      await screen.findByRole("heading", { name: "Discover Upcoming Events" }),
    ).toBeInTheDocument();
  });

  it("displays backend error message when login fails", async () => {
    vi.spyOn(apiClient, "post").mockRejectedValueOnce({
      isAxiosError: true,
      response: {
        status: 401,
        data: { error: "Invalid email or password" },
      },
    });

    renderWithRouter("/login");

    await userEvent.type(
      screen.getByLabelText("Email address"),
      "maya@studio.co",
    );
    await userEvent.type(screen.getByLabelText("Password"), "WrongPass");
    await userEvent.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email or password",
    );
  });

  it("validates registration, calls POST /auth/register, and navigates to /login", async () => {
    const postSpy = vi.spyOn(apiClient, "post").mockResolvedValueOnce({
      data: {
        message: "User registered successfully",
        user: {
          id: "user-2",
          name: "Maya Lin",
          email: "maya@studio.co",
          role: "USER",
        },
      },
    });

    renderWithRouter("/register");

    await userEvent.type(screen.getByLabelText("Full name"), "Maya Lin");
    await userEvent.type(
      screen.getByLabelText("Email address"),
      "maya@studio.co",
    );
    await userEvent.type(screen.getByLabelText("Password"), "Password@123");
    await userEvent.type(
      screen.getByLabelText("Confirm password"),
      "Password@123",
    );
    await userEvent.click(screen.getByRole("checkbox"));
    await userEvent.click(
      screen.getByRole("button", { name: "Create Account" }),
    );

    await waitFor(() => {
      expect(postSpy).toHaveBeenCalledWith("/auth/register", {
        name: "Maya Lin",
        email: "maya@studio.co",
        password: "Password@123",
      });
    });

    expect(
      await screen.findByRole("heading", { name: "Welcome back" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Account created! Sign in with your credentials.",
    );
  });

  it("shows validation error when registration passwords do not match", async () => {
    const postSpy = vi.spyOn(apiClient, "post");

    renderWithRouter("/register");

    await userEvent.type(screen.getByLabelText("Full name"), "Maya Lin");
    await userEvent.type(
      screen.getByLabelText("Email address"),
      "maya@studio.co",
    );
    await userEvent.type(screen.getByLabelText("Password"), "Password@123");
    await userEvent.type(
      screen.getByLabelText("Confirm password"),
      "Different@123",
    );
    await userEvent.click(screen.getByRole("checkbox"));
    await userEvent.click(
      screen.getByRole("button", { name: "Create Account" }),
    );

    expect(
      await screen.findByText("Passwords do not match"),
    ).toBeInTheDocument();
    expect(postSpy).not.toHaveBeenCalled();
  });
});

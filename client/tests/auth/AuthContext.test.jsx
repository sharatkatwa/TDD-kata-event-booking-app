import "@testing-library/jest-dom/vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AuthProvider } from "../../src/context/AuthContext.jsx";
import { useAuth } from "../../src/hooks/useAuth.js";
import {
  AUTH_TOKEN_KEY,
  AUTH_UNAUTHORIZED_EVENT,
  AUTH_USER_KEY,
} from "../../src/lib/axios.js";

function makeJwtWithExp(expSeconds) {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = btoa(JSON.stringify({ userId: "u1", exp: expSeconds }));
  return `${header}.${payload}.sig`;
}

function AuthConsumer() {
  const { user, token, isAuthenticated, isAdmin, setAuthSession, logout } =
    useAuth();

  return (
    <div>
      <span data-testid="auth-status">
        {isAuthenticated ? "authenticated" : "guest"}
      </span>
      <span data-testid="admin-status">{isAdmin ? "admin" : "non-admin"}</span>
      <span data-testid="user-email">{user?.email ?? "none"}</span>
      <span data-testid="token">{token ?? "none"}</span>
      <button
        type="button"
        onClick={() =>
          setAuthSession("fresh-jwt", {
            id: "admin-1",
            name: "Admin",
            email: "admin@eventra.co",
            role: "ADMIN",
          })
        }
      >
        Set Admin
      </button>
      <button type="button" onClick={logout}>
        Sign Out
      </button>
    </div>
  );
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("AuthContext", () => {
  it("persists session on setAuthSession and clears on logout", () => {
    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    );

    expect(screen.getByTestId("auth-status")).toHaveTextContent("guest");

    act(() => {
      screen.getByRole("button", { name: "Set Admin" }).click();
    });

    expect(screen.getByTestId("auth-status")).toHaveTextContent(
      "authenticated",
    );
    expect(screen.getByTestId("admin-status")).toHaveTextContent("admin");
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBe("fresh-jwt");

    act(() => {
      screen.getByRole("button", { name: "Sign Out" }).click();
    });

    expect(screen.getByTestId("auth-status")).toHaveTextContent("guest");
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
    expect(localStorage.getItem(AUTH_USER_KEY)).toBeNull();
  });

  it("clears expired stored JWT on initialization", () => {
    const expiredJwt = makeJwtWithExp(Math.floor(Date.now() / 1000) - 60);
    localStorage.setItem(AUTH_TOKEN_KEY, expiredJwt);
    localStorage.setItem(
      AUTH_USER_KEY,
      JSON.stringify({ id: "u1", name: "User", email: "u@e.com", role: "USER" }),
    );

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    );

    expect(screen.getByTestId("auth-status")).toHaveTextContent("guest");
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
  });

  it("clears auth session when unauthorized event is dispatched", () => {
    const validJwt = makeJwtWithExp(Math.floor(Date.now() / 1000) + 3600);
    localStorage.setItem(AUTH_TOKEN_KEY, validJwt);
    localStorage.setItem(
      AUTH_USER_KEY,
      JSON.stringify({ id: "u1", name: "User", email: "u@e.com", role: "USER" }),
    );

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    );

    expect(screen.getByTestId("auth-status")).toHaveTextContent(
      "authenticated",
    );

    act(() => {
      window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT));
    });

    expect(screen.getByTestId("auth-status")).toHaveTextContent("guest");
  });
});

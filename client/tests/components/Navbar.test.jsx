import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import Navbar from "../../src/components/layout/Navbar.jsx";
import { AuthContext } from "../../src/context/AuthContext.jsx";

afterEach(() => {
  cleanup();
});

function renderNavbar({
  user = null,
  isAuthenticated = false,
  isAdmin = false,
  logout = vi.fn(),
  initialRoute = "/bookings",
} = {}) {
  return render(
    <AuthContext.Provider
      value={{
        user,
        token: isAuthenticated ? "jwt-token" : null,
        isAuthenticated,
        isAdmin,
        setAuthSession: vi.fn(),
        logout,
      }}
    >
      <MemoryRouter initialEntries={[initialRoute]}>
        <Navbar />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe("Navbar", () => {
  it("renders Eventra brand, nav links, user info, and Logout when authenticated", async () => {
    const logout = vi.fn();
    renderNavbar({
      isAuthenticated: true,
      user: {
        id: "user-1",
        name: "Maya Lin",
        email: "maya.lin@studio.co",
        role: "USER",
      },
      logout,
    });

    expect(screen.getByText("Eventra")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explore Events" })).toBeInTheDocument();

    const myBookingsLink = screen.getByRole("link", { name: "My Bookings" });
    expect(myBookingsLink).toHaveClass("bg-surface-container-low");
    expect(myBookingsLink).toHaveClass("text-primary-container");

    expect(screen.getByText("Maya Lin")).toBeInTheDocument();
    expect(screen.getByText("maya.lin@studio.co")).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /Manage Events/i }),
    ).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /Logout/i }));
    expect(logout).toHaveBeenCalledTimes(1);
  });

  it("shows Manage Events link only for ADMIN users", () => {
    renderNavbar({
      isAuthenticated: true,
      isAdmin: true,
      user: {
        id: "admin-1",
        name: "Admin User",
        email: "admin@eventra.co",
        role: "ADMIN",
      },
    });

    expect(
      screen.getByRole("link", { name: /Manage Events/i }),
    ).toBeInTheDocument();
  });

  it("shows Login and Register links when unauthenticated", () => {
    renderNavbar({ isAuthenticated: false, user: null });

    expect(screen.getByRole("link", { name: "Login" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Register" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Logout/i }),
    ).not.toBeInTheDocument();
  });
});

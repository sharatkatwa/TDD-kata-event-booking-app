import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../src/context/AuthContext.jsx";
import { apiClient } from "../../src/lib/axios.js";
import MyBookings from "../../src/pages/bookings/MyBookings.jsx";

const FUTURE_DATE = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const PAST_DATE = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

const MOCK_BOOKINGS = [
  {
    id: "bk-1",
    userId: "user-1",
    eventId: "evt-1",
    tickets: 2,
    ticketPriceAtBooking: 85,
    totalPrice: 170,
    status: "CONFIRMED",
    bookedAt: FUTURE_DATE,
    cancelledAt: null,
    event: {
      id: "evt-1",
      eventCode: "EVT-101",
      name: "Midnight Symphony Live",
      venue: "Walt Disney Concert Hall, LA",
      category: "concert",
      startsAt: FUTURE_DATE,
      ticketPrice: 85,
    },
  },
  {
    id: "bk-2",
    userId: "user-1",
    eventId: "evt-2",
    tickets: 1,
    ticketPriceAtBooking: 50,
    totalPrice: 50,
    status: "CONFIRMED",
    bookedAt: PAST_DATE,
    cancelledAt: null,
    event: {
      id: "evt-2",
      eventCode: "EVT-102",
      name: "Past Jazz Session",
      venue: "Blue Note, NYC",
      category: "concert",
      startsAt: PAST_DATE,
      ticketPrice: 50,
    },
  },
  {
    id: "bk-3",
    userId: "user-1",
    eventId: "evt-3",
    tickets: 3,
    ticketPriceAtBooking: 95,
    totalPrice: 285,
    status: "CANCELLED",
    bookedAt: PAST_DATE,
    cancelledAt: FUTURE_DATE,
    event: {
      id: "evt-3",
      eventCode: "EVT-103",
      name: "The Glass Horizon",
      venue: "Lyceum Theatre, NY",
      category: "theatre",
      startsAt: FUTURE_DATE,
      ticketPrice: 95,
    },
  },
];

function renderMyBookings() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  const router = createMemoryRouter(
    [
      { path: "/bookings", element: <MyBookings /> },
      { path: "/events", element: <div>Explore Events Page</div> },
    ],
    { initialEntries: ["/bookings"] },
  );

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider
        value={{
          user: {
            id: "user-1",
            name: "Maya Lin",
            email: "maya@studio.co",
            role: "USER",
          },
          token: "jwt-token",
          isAuthenticated: true,
          isAdmin: false,
          setAuthSession: vi.fn(),
          logout: vi.fn(),
        }}
      >
        <RouterProvider router={router} />
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.restoreAllMocks();
});

afterEach(() => {
  cleanup();
});

describe("MyBookings", () => {
  it("renders booking summary stats, statuses, and only shows Cancel button on cancellable bookings", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValueOnce({
      data: { bookings: MOCK_BOOKINGS },
    });

    renderMyBookings();

    expect(
      await screen.findByText("Midnight Symphony Live"),
    ).toBeInTheDocument();
    expect(screen.getByText("Past Jazz Session")).toBeInTheDocument();
    expect(screen.getByText("The Glass Horizon")).toBeInTheDocument();

    expect(screen.getByTestId("stat-total")).toHaveTextContent("3");
    expect(screen.getByTestId("stat-confirmed")).toHaveTextContent("2");
    expect(screen.getByTestId("stat-cancelled")).toHaveTextContent("1");

    const cancelButtons = screen.getAllByRole("button", {
      name: "Cancel Booking",
    });
    expect(cancelButtons).toHaveLength(1);
    expect(screen.getByText("Event Started")).toBeInTheDocument();
    expect(screen.getByText("Refunded")).toBeInTheDocument();
  });

  it("cancels a confirmed booking via confirmation modal and updates state", async () => {
    const getSpy = vi
      .spyOn(apiClient, "get")
      .mockResolvedValueOnce({ data: { bookings: MOCK_BOOKINGS } })
      .mockResolvedValueOnce({
        data: {
          bookings: MOCK_BOOKINGS.map((b) =>
            b.id === "bk-1"
              ? { ...b, status: "CANCELLED", cancelledAt: FUTURE_DATE }
              : b,
          ),
        },
      });

    const postSpy = vi.spyOn(apiClient, "post").mockResolvedValueOnce({
      data: {
        message: "Booking cancelled successfully",
        booking: {
          ...MOCK_BOOKINGS[0],
          status: "CANCELLED",
          cancelledAt: FUTURE_DATE,
        },
      },
    });

    renderMyBookings();

    const cancelButton = await screen.findByRole("button", {
      name: "Cancel Booking",
    });
    await userEvent.click(cancelButton);

    expect(await screen.findByText("Cancel Booking?")).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: "Confirm Cancellation" }),
    );

    await waitFor(() => {
      expect(postSpy).toHaveBeenCalledWith("/bookings/bk-1/cancel");
    });

    await waitFor(() => {
      expect(getSpy).toHaveBeenCalledTimes(2);
    });

    await waitFor(() => {
      expect(screen.getByTestId("stat-cancelled")).toHaveTextContent("2");
    });
  });

  it("renders empty state when user has no bookings", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValueOnce({
      data: { bookings: [] },
    });

    renderMyBookings();

    expect(await screen.findByText("No bookings yet")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Explore Events" }),
    ).toBeInTheDocument();
  });
});

import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthContext } from "../../src/context/AuthContext.jsx";
import { apiClient } from "../../src/lib/axios.js";
import Events from "../../src/pages/events/Events.jsx";

const FUTURE_DATE = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const PAST_DATE = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

const MOCK_EVENTS = [
  {
    id: "evt-1",
    eventCode: "EVT-101",
    name: "Midnight Symphony Live",
    venue: "Walt Disney Concert Hall, LA",
    category: "concert",
    startsAt: FUTURE_DATE,
    ticketPrice: 85,
    availableSeats: 42,
    createdAt: FUTURE_DATE,
    updatedAt: FUTURE_DATE,
  },
  {
    id: "evt-2",
    eventCode: "EVT-102",
    name: "Global Product Summit",
    venue: "Moscone West, San Francisco",
    category: "conference",
    startsAt: FUTURE_DATE,
    ticketPrice: 240,
    availableSeats: 0,
    createdAt: FUTURE_DATE,
    updatedAt: FUTURE_DATE,
  },
  {
    id: "evt-3",
    eventCode: "EVT-103",
    name: "Past Jazz Session",
    venue: "Blue Note, NYC",
    category: "concert",
    startsAt: PAST_DATE,
    ticketPrice: 50,
    availableSeats: 15,
    createdAt: PAST_DATE,
    updatedAt: PAST_DATE,
  },
];

function renderEventsPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  const memoryRouter = createMemoryRouter(
    [
      { path: "/events", element: <Events /> },
      { path: "/events/:id", element: <div>Event Details Page</div> },
      { path: "/bookings", element: <div>My Bookings Page</div> },
    ],
    { initialEntries: ["/events"] },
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
        <RouterProvider router={memoryRouter} />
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

describe("Events Dashboard", () => {
  it("renders upcoming events and disables Book buttons for sold-out and started events", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValueOnce({
      data: { events: MOCK_EVENTS },
    });

    renderEventsPage();

    expect(
      await screen.findByText("Global Product Summit"),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Midnight Symphony Live").length).toBeGreaterThan(
      0,
    );
    expect(screen.getByText("Past Jazz Session")).toBeInTheDocument();

    const soldOutBtn = screen.getByRole("button", { name: "Sold Out" });
    expect(soldOutBtn).toBeDisabled();

    const startedBtn = screen.getByRole("button", { name: "Event Started" });
    expect(startedBtn).toBeDisabled();
  });

  it("filters events by search query and triggers /events/search on category or price filter", async () => {
    const getSpy = vi.spyOn(apiClient, "get").mockImplementation((url) => {
      if (url === "/events/search") {
        return Promise.resolve({ data: { events: [MOCK_EVENTS[0]] } });
      }
      return Promise.resolve({ data: { events: MOCK_EVENTS } });
    });

    renderEventsPage();

    await screen.findByText("Global Product Summit");

    await userEvent.type(screen.getByLabelText("Search events"), "Moscone");
    expect(screen.getByText("Showing 1 event")).toBeInTheDocument();
    expect(screen.getByText("Global Product Summit")).toBeInTheDocument();
    expect(screen.queryByText("Past Jazz Session")).not.toBeInTheDocument();

    await userEvent.clear(screen.getByLabelText("Search events"));
    await userEvent.click(screen.getByRole("tab", { name: "Concerts" }));

    await waitFor(() => {
      expect(getSpy).toHaveBeenCalledWith("/events/search", {
        params: { category: "concert" },
      });
    });

    await userEvent.selectOptions(
      screen.getByLabelText("Price range"),
      "under100",
    );

    await waitFor(() => {
      expect(getSpy).toHaveBeenCalledWith("/events/search", {
        params: { category: "concert", maxPrice: "99.99" },
      });
    });
  });

  it("opens Event Details modal and allows booking tickets via BookTicketsModal", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({
      data: { events: MOCK_EVENTS },
    });
    const postSpy = vi.spyOn(apiClient, "post").mockResolvedValueOnce({
      data: {
        message: "Tickets booked successfully",
        booking: {
          id: "booking-999",
          userId: "user-1",
          eventId: "evt-1",
          tickets: 2,
          ticketPriceAtBooking: 85,
          totalPrice: 170,
          status: "CONFIRMED",
        },
      },
    });

    renderEventsPage();

    await screen.findByText("Global Product Summit");

    const viewDetailsButtons = screen.getAllByRole("button", {
      name: "View Details",
    });
    await userEvent.click(viewDetailsButtons[0]);

    expect(
      await screen.findByText("Event Code: EVT-101"),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Close" }));

    const bookButtons = screen.getAllByRole("button", {
      name: "Book Tickets",
    });
    await userEvent.click(bookButtons[0]);

    expect(screen.getByTestId("booking-ticket-qty")).toHaveTextContent("1");
    expect(screen.getByTestId("booking-total-price")).toHaveTextContent(
      "$85.00",
    );

    await userEvent.click(
      screen.getByRole("button", { name: "Increase ticket quantity" }),
    );
    expect(screen.getByTestId("booking-ticket-qty")).toHaveTextContent("2");
    expect(screen.getByTestId("booking-total-price")).toHaveTextContent(
      "$170.00",
    );

    await userEvent.click(
      screen.getByRole("button", { name: "Confirm Booking" }),
    );

    await waitFor(() => {
      expect(postSpy).toHaveBeenCalledWith("/events/evt-1/book", {
        tickets: 2,
      });
    });

    expect(await screen.findByText("Booking confirmed!")).toBeInTheDocument();
    expect(screen.getByText("booking-999")).toBeInTheDocument();
  });
});

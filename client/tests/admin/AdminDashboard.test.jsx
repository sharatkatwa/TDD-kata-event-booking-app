import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AdminLayout from "../../src/components/layout/AdminLayout.jsx";
import { AuthContext } from "../../src/context/AuthContext.jsx";
import { apiClient } from "../../src/lib/axios.js";
import { imageKitUploadClient } from "../../src/lib/imagekit.js";
import Dashboard from "../../src/pages/admin/Dashboard.jsx";
import ManageEvents from "../../src/pages/admin/ManageEvents.jsx";

const FUTURE_DATE = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

const MOCK_EVENTS = [
  {
    id: "evt-1",
    eventCode: "EVT-2041",
    name: "Midnight Symphony Live",
    venue: "Walt Disney Concert Hall",
    category: "concert",
    startsAt: FUTURE_DATE,
    ticketPrice: 85,
    availableSeats: 42,
    createdAt: FUTURE_DATE,
    updatedAt: FUTURE_DATE,
  },
  {
    id: "evt-2",
    eventCode: "EVT-2104",
    name: "Championship Finals: Game 4",
    venue: "Chase Center, SF",
    category: "sports",
    startsAt: FUTURE_DATE,
    ticketPrice: 145,
    availableSeats: 9,
    createdAt: FUTURE_DATE,
    updatedAt: FUTURE_DATE,
  },
];

function renderAdminRoute(initialPath = "/admin/events") {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  const router = createMemoryRouter(
    [
      {
        element: <AdminLayout />,
        children: [
          { path: "/admin", element: <Dashboard /> },
          { path: "/admin/events", element: <ManageEvents /> },
        ],
      },
      { path: "/events", element: <div>User Events</div> },
      { path: "/login", element: <div>Login Page</div> },
    ],
    { initialEntries: [initialPath] },
  );

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider
        value={{
          user: {
            id: "admin-1",
            name: "Admin User",
            email: "admin@eventra.co",
            role: "ADMIN",
          },
          token: "admin-jwt",
          isAuthenticated: true,
          isAdmin: true,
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

describe("Admin Dashboard & ManageEvents", () => {
  it("renders Admin Dashboard overview metrics and schedule", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValueOnce({
      data: { events: MOCK_EVENTS },
    });

    renderAdminRoute("/admin");

    expect(
      await screen.findByRole("heading", { name: "Admin Dashboard" }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText("Midnight Symphony Live"),
    ).toBeInTheDocument();
    expect(screen.getByText("51")).toBeInTheDocument();
  });

  it("renders ManageEvents table, summary cards, and creates a new event", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({
      data: { events: MOCK_EVENTS },
    });
    const postSpy = vi.spyOn(apiClient, "post").mockResolvedValueOnce({
      data: {
        message: "Event created successfully",
        event: {
          ...MOCK_EVENTS[0],
          id: "evt-3",
          name: "Autumn Jazz Gala",
          eventCode: "EVT-2201",
        },
      },
    });

    renderAdminRoute("/admin/events");

    expect(
      await screen.findByText("Midnight Symphony Live"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("admin-total-events")).toHaveTextContent("2");
    expect(screen.getByTestId("admin-total-seats")).toHaveTextContent("51");

    await userEvent.click(
      screen.getByRole("button", { name: "Create Event" }),
    );

    await userEvent.type(
      screen.getByLabelText("Event name"),
      "Autumn Jazz Gala",
    );
    await userEvent.type(screen.getByLabelText("Event code"), "EVT-2201");
    await userEvent.type(
      screen.getByLabelText("Venue"),
      "Symphony Hall, Boston",
    );
    await userEvent.type(screen.getByLabelText("Ticket price ($)"), "95");
    await userEvent.type(screen.getByLabelText("Available seats"), "120");

    await userEvent.click(screen.getByRole("button", { name: "Save Event" }));

    await waitFor(() => {
      expect(postSpy).toHaveBeenCalledWith(
        "/events",
        expect.objectContaining({
          name: "Autumn Jazz Gala",
          eventCode: "EVT-2201",
          category: "concert",
          venue: "Symphony Hall, Boston",
          ticketPrice: 95,
          availableSeats: 120,
        }),
      );
    });
  });

  it("edits an existing event, adds seats, and deletes an event", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({
      data: { events: MOCK_EVENTS },
    });
    const putSpy = vi.spyOn(apiClient, "put").mockResolvedValueOnce({
      data: {
        message: "Event updated successfully",
        event: { ...MOCK_EVENTS[0], name: "Midnight Symphony Encore" },
      },
    });
    const postSpy = vi.spyOn(apiClient, "post").mockResolvedValueOnce({
      data: {
        message: "Seats added successfully",
        event: { ...MOCK_EVENTS[0], availableSeats: 67 },
      },
    });
    const deleteSpy = vi.spyOn(apiClient, "delete").mockResolvedValueOnce({
      data: { message: "Event deleted successfully" },
    });

    renderAdminRoute("/admin/events");

    await screen.findByText("Midnight Symphony Live");

    // Edit flow
    await userEvent.click(
      screen.getByRole("button", { name: "Edit Midnight Symphony Live" }),
    );
    const nameInput = screen.getByLabelText("Event name");
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, "Midnight Symphony Encore");
    await userEvent.click(screen.getByRole("button", { name: "Save Event" }));

    await waitFor(() => {
      expect(putSpy).toHaveBeenCalledWith(
        "/events/evt-1",
        expect.objectContaining({ name: "Midnight Symphony Encore" }),
      );
    });

    // Add seats flow
    const addSeatsBtns = screen.getAllByRole("button", { name: "Add Seats" });
    await userEvent.click(addSeatsBtns[0]);
    const seatsInput = screen.getByLabelText("Number of additional seats");
    await userEvent.clear(seatsInput);
    await userEvent.type(seatsInput, "25");
    await userEvent.click(screen.getByRole("button", { name: "Confirm" }));

    await waitFor(() => {
      expect(postSpy).toHaveBeenCalledWith("/events/evt-1/add-seats", {
        seats: 25,
      });
    });

    // Delete flow
    await userEvent.click(
      screen.getByRole("button", { name: "Delete Midnight Symphony Live" }),
    );
    expect(await screen.findByText("Delete Event?")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Delete Event" }));

    await waitFor(() => {
      expect(deleteSpy).toHaveBeenCalledWith("/events/evt-1");
    });
  });

  it("displays backend error when creating an event with duplicate eventCode", async () => {
    vi.spyOn(apiClient, "get").mockResolvedValue({
      data: { events: MOCK_EVENTS },
    });
    vi.spyOn(apiClient, "post").mockRejectedValueOnce({
      isAxiosError: true,
      response: {
        status: 409,
        data: { error: "Event code already exists" },
      },
    });

    renderAdminRoute("/admin/events");

    await screen.findByText("Midnight Symphony Live");
    await userEvent.click(
      screen.getByRole("button", { name: "Create Event" }),
    );

    await userEvent.type(screen.getByLabelText("Event name"), "Duplicate");
    await userEvent.type(screen.getByLabelText("Event code"), "EVT-2041");
    await userEvent.type(screen.getByLabelText("Venue"), "Some Hall");
    await userEvent.type(screen.getByLabelText("Ticket price ($)"), "50");
    await userEvent.type(screen.getByLabelText("Available seats"), "10");

    await userEvent.click(screen.getByRole("button", { name: "Save Event" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Event code already exists",
    );
  });

  it("uploads an event image to ImageKit and includes imageUrl when creating an event", async () => {
    if (!URL.createObjectURL) {
      URL.createObjectURL = vi.fn(() => "blob:event-preview");
    } else {
      vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:event-preview");
    }
    if (!URL.revokeObjectURL) {
      URL.revokeObjectURL = vi.fn();
    } else {
      vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    }

    vi.spyOn(apiClient, "get").mockImplementation(async (url) => {
      if (url === "/imagekit-auth") {
        return {
          data: { token: "ik-tok", expire: 1735689600, signature: "ik-sig" },
        };
      }
      return { data: { events: MOCK_EVENTS } };
    });

    vi.spyOn(imageKitUploadClient, "post").mockResolvedValueOnce({
      data: {
        url: "https://ik.imagekit.io/demo/autumn-gala.png",
        fileId: "ik_file_gala",
        name: "autumn-gala.png",
      },
    });

    const postSpy = vi.spyOn(apiClient, "post").mockResolvedValueOnce({
      data: {
        message: "Event created successfully",
        event: {
          ...MOCK_EVENTS[0],
          id: "evt-img-1",
          name: "Autumn Jazz Gala",
          eventCode: "EVT-2201",
          imageUrl: "https://ik.imagekit.io/demo/autumn-gala.png",
        },
      },
    });

    renderAdminRoute("/admin/events");

    await screen.findByText("Midnight Symphony Live");
    await userEvent.click(
      screen.getByRole("button", { name: "Create Event" }),
    );

    const imageInput = screen.getByLabelText("Event image");
    const file = new File(["img-bytes"], "autumn-gala.png", {
      type: "image/png",
    });
    await userEvent.upload(imageInput, file);

    expect(await screen.findByText("Uploaded")).toBeInTheDocument();

    await userEvent.type(
      screen.getByLabelText("Event name"),
      "Autumn Jazz Gala",
    );
    await userEvent.type(screen.getByLabelText("Event code"), "EVT-2201");
    await userEvent.type(
      screen.getByLabelText("Venue"),
      "Symphony Hall, Boston",
    );
    await userEvent.type(screen.getByLabelText("Ticket price ($)"), "95");
    await userEvent.type(screen.getByLabelText("Available seats"), "120");

    await userEvent.click(screen.getByRole("button", { name: "Save Event" }));

    await waitFor(() => {
      expect(postSpy).toHaveBeenCalledWith(
        "/events",
        expect.objectContaining({
          name: "Autumn Jazz Gala",
          eventCode: "EVT-2201",
          imageUrl: "https://ik.imagekit.io/demo/autumn-gala.png",
        }),
      );
    });
  });
});

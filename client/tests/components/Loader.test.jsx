import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import Loader from "../../src/components/ui/Loader.jsx";

afterEach(() => {
  cleanup();
});

describe("Loader", () => {
  it("renders an accessible loading status indicator", () => {
    render(<Loader label="Loading events..." />);

    const status = screen.getByRole("status", { name: "Loading events..." });
    expect(status).toBeInTheDocument();
    expect(screen.getByText("Loading events...")).toBeInTheDocument();
  });

  it("renders centered and fullscreen variants without errors", () => {
    const { rerender } = render(<Loader variant="centered" />);
    expect(screen.getByRole("status")).toBeInTheDocument();

    rerender(<Loader variant="fullscreen" label="Securing your tickets..." />);
    expect(screen.getByText("Securing your tickets...")).toBeInTheDocument();
  });
});

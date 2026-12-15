// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EmptyState, ErrorState, Pagination } from "./ui.jsx";

afterEach(cleanup);

describe("UI states", () => {
  it("shows an error and retries on click", () => {
    const retry = vi.fn();
    render(<ErrorState message="Network down" onRetry={retry} />);
    expect(screen.getByRole("alert").textContent).toContain("Network down");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("renders the empty state text", () => {
    render(<EmptyState title="No funds" text="Try another name." />);
    expect(screen.getByText("No funds")).toBeTruthy();
  });

  it("disables Previous on the first page", () => {
    render(<Pagination page={1} totalPages={3} onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Previous" }).disabled).toBe(true);
  });
});

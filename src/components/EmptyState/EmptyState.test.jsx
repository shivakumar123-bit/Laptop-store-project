
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

import EmptyState from "./EmptyState";

describe("EmptyState Component", () => {
  // Test 1: Render component successfully
  it("should render the EmptyState component successfully", () => {
    render(
      <MemoryRouter>
        <EmptyState />
      </MemoryRouter>
    );

    expect(screen.getByText("Nothing here yet")).toBeInTheDocument();
  });

  // Test 2: Display default title
  it("should display the default title", () => {
    render(
      <MemoryRouter>
        <EmptyState />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: "Nothing here yet" })
    ).toBeInTheDocument();
  });

  // Test 3: Display default description
  it("should display the default description", () => {
    render(
      <MemoryRouter>
        <EmptyState />
      </MemoryRouter>
    );

    expect(
      screen.getByText("There is no content to display right now.")
    ).toBeInTheDocument();
  });

  // Test 4: Display custom title
  it("should display a custom title", () => {
    render(
      <MemoryRouter>
        <EmptyState title="Your Wishlist Is Empty" />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", {
        name: "Your Wishlist Is Empty",
      })
    ).toBeInTheDocument();
  });

  // Test 5: Display custom description
  it("should display a custom description", () => {
    render(
      <MemoryRouter>
        <EmptyState description="Add products to your wishlist." />
      </MemoryRouter>
    );

    expect(
      screen.getByText("Add products to your wishlist.")
    ).toBeInTheDocument();
  });

  // Test 6: Apply default icon
  it("should display the default inbox icon", () => {
    const { container } = render(
      <MemoryRouter>
        <EmptyState />
      </MemoryRouter>
    );

    expect(
      container.querySelector(".bi-inbox")
    ).toBeInTheDocument();
  });

  // Test 7: Apply custom icon
  it("should display a custom icon", () => {
    const { container } = render(
      <MemoryRouter>
        <EmptyState icon="bi-cart-x" />
      </MemoryRouter>
    );

    expect(
      container.querySelector(".bi-cart-x")
    ).toBeInTheDocument();
  });

  // Test 8: Apply main container class
  it("should apply the empty state container class", () => {
    const { container } = render(
      <MemoryRouter>
        <EmptyState />
      </MemoryRouter>
    );

    expect(
      container.querySelector(".lh-empty-state")
    ).toBeInTheDocument();
  });

  // Test 9: Apply aria-live attribute
  it("should have aria-live set to polite", () => {
    const { container } = render(
      <MemoryRouter>
        <EmptyState />
      </MemoryRouter>
    );

    expect(
      container.querySelector(".lh-empty-state")
    ).toHaveAttribute("aria-live", "polite");
  });

  // Test 10: Hide decorative icon from screen readers
  it("should hide the icon from screen readers", () => {
    const { container } = render(
      <MemoryRouter>
        <EmptyState />
      </MemoryRouter>
    );

    expect(
      container.querySelector(".lh-empty-state-icon")
    ).toHaveAttribute("aria-hidden", "true");
  });

  // Test 11: Render navigation action
  it("should render a navigation link when actionLabel and actionTo are provided", () => {
    render(
      <MemoryRouter>
        <EmptyState
          actionLabel="Browse Products"
          actionTo="/products"
        />
      </MemoryRouter>
    );

    const link = screen.getByRole("link", {
      name: /Browse Products/i,
    });

    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute("href", "/products");
  });

  // Test 12: Render button action
  it("should render a button when actionLabel and onAction are provided without actionTo", () => {
    const handleAction = vi.fn();

    render(
      <MemoryRouter>
        <EmptyState
          actionLabel="Continue Shopping"
          onAction={handleAction}
        />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("button", {
        name: /Continue Shopping/i,
      })
    ).toBeInTheDocument();
  });

  // Test 13: Call onAction when button is clicked
  it("should call onAction when the action button is clicked", () => {
    const handleAction = vi.fn();

    render(
      <MemoryRouter>
        <EmptyState
          actionLabel="Try Again"
          onAction={handleAction}
        />
      </MemoryRouter>
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Try Again/i })
    );

    expect(handleAction).toHaveBeenCalledTimes(1);
  });

  // Test 14: Do not render action when actionLabel is missing
  it("should not render an action when actionLabel is empty", () => {
    render(
      <MemoryRouter>
        <EmptyState actionTo="/products" />
      </MemoryRouter>
    );

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  // Test 15: Do not render link when actionTo is missing
  it("should not render a navigation link when actionTo is empty", () => {
    render(
      <MemoryRouter>
        <EmptyState actionLabel="Browse Products" />
      </MemoryRouter>
    );

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  // Test 16: Do not render button without onAction
  it("should not render a button when onAction is missing", () => {
    render(
      <MemoryRouter>
        <EmptyState actionLabel="Try Again" />
      </MemoryRouter>
    );

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  // Test 17: Prefer navigation link when actionTo and onAction are both provided
  it("should render a link instead of a button when both actionTo and onAction are provided", () => {
    const handleAction = vi.fn();

    render(
      <MemoryRouter>
        <EmptyState
          actionLabel="View Products"
          actionTo="/products"
          onAction={handleAction}
        />
      </MemoryRouter>
    );

    expect(screen.getByRole("link")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  // Test 18: Render action arrow icon
  it("should display the arrow icon in the action", () => {
    const { container } = render(
      <MemoryRouter>
        <EmptyState
          actionLabel="Browse"
          actionTo="/products"
        />
      </MemoryRouter>
    );

    expect(
      container.querySelector(".bi-arrow-right")
    ).toBeInTheDocument();
  });

  // Test 19: Apply action CSS class to navigation links
  it("should apply the action CSS class to navigation links", () => {
    render(
      <MemoryRouter>
        <EmptyState
          actionLabel="Browse"
          actionTo="/products"
        />
      </MemoryRouter>
    );

    expect(screen.getByRole("link")).toHaveClass(
      "lh-empty-state-action"
    );
  });

  // Test 20: Apply action CSS class to buttons
  it("should apply the action CSS class to buttons", () => {
    render(
      <MemoryRouter>
        <EmptyState
          actionLabel="Retry"
          onAction={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(screen.getByRole("button")).toHaveClass(
      "lh-empty-state-action"
    );
  });
});

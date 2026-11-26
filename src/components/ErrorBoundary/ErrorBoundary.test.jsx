
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

import ErrorBoundary from "./ErrorBoundary";

// Component that intentionally throws an error
function BrokenComponent() {
  throw new Error("Test application error");
}

describe("ErrorBoundary Component", () => {
  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  // Test 1: Render children successfully
  it("should render children successfully when there is no error", () => {
    render(
      <ErrorBoundary>
        <h2>Dashboard Content</h2>
      </ErrorBoundary>
    );

    expect(
      screen.getByRole("heading", { name: "Dashboard Content" })
    ).toBeInTheDocument();
  });

  // Test 2: Render multiple children
  it("should render multiple children correctly", () => {
    render(
      <ErrorBoundary>
        <h2>Product List</h2>
        <p>Available Products</p>
      </ErrorBoundary>
    );

    expect(screen.getByText("Product List")).toBeInTheDocument();
    expect(screen.getByText("Available Products")).toBeInTheDocument();
  });

  // Test 3: Do not display fallback UI initially
  it("should not display fallback UI when there is no error", () => {
    render(
      <ErrorBoundary>
        <p>Normal Content</p>
      </ErrorBoundary>
    );

    expect(
      screen.queryByText("SOMETHING WENT WRONG")
    ).not.toBeInTheDocument();
  });

  // Test 4: Catch errors from child components
  it("should catch errors thrown by child components", () => {
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    expect(
      screen.getByText("SOMETHING WENT WRONG")
    ).toBeInTheDocument();
  });

  // Test 5: Display fallback heading
  it("should display the fallback heading after an error", () => {
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    expect(
      screen.getByRole("heading", {
        name: "We hit an unexpected problem",
      })
    ).toBeInTheDocument();
  });

  // Test 6: Display fallback description
  it("should display the fallback description after an error", () => {
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    expect(
      screen.getByText(
        /This page couldn't be displayed properly/
      )
    ).toBeInTheDocument();
  });

  // Test 7: Apply main fallback container class
  it("should apply the main error boundary CSS class", () => {
    const { container } = render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    expect(
      container.querySelector(".lh-error-boundary")
    ).toBeInTheDocument();
  });

  // Test 8: Apply error card class
  it("should apply the error card CSS class", () => {
    const { container } = render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    expect(
      container.querySelector(".lh-error-card")
    ).toBeInTheDocument();
  });

  // Test 9: Display error icon
  it("should display the warning icon", () => {
    const { container } = render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    expect(
      container.querySelector(".bi-exclamation-triangle")
    ).toBeInTheDocument();
  });

  // Test 10: Hide decorative icon from screen readers
  it("should hide the decorative icon from screen readers", () => {
    const { container } = render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    expect(
      container.querySelector(".lh-error-icon")
    ).toHaveAttribute("aria-hidden", "true");
  });

  // Test 11: Display retry button
  it("should display the Try Again button", () => {
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    expect(
      screen.getByRole("button", { name: /Try Again/i })
    ).toBeInTheDocument();
  });

  // Test 12: Display homepage button
  it("should display the Go to Home button", () => {
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    expect(
      screen.getByRole("button", { name: /Go to Home/i })
    ).toBeInTheDocument();
  });

  // Test 13: Retry button should reset error state
  it("should reset the error state when Try Again is clicked", () => {
    const { rerender } = render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    expect(
      screen.getByText("SOMETHING WENT WRONG")
    ).toBeInTheDocument();

    // Replace the broken child with a working child.
    rerender(
      <ErrorBoundary>
        <p>Recovered Content</p>
      </ErrorBoundary>
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Try Again/i })
    );

    expect(
      screen.getByText("Recovered Content")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("SOMETHING WENT WRONG")
    ).not.toBeInTheDocument();
  });

  // Test 14: Navigate to homepage
  it("should navigate to the homepage when Go to Home is clicked", () => {
    const originalLocation = window.location;

    const locationMock = {
      ...originalLocation,
      assign: vi.fn(),
    };

    vi.stubGlobal("location", locationMock);

    try {
      render(
        <ErrorBoundary>
          <BrokenComponent />
        </ErrorBoundary>
      );

      fireEvent.click(
        screen.getByRole("button", { name: /Go to Home/i })
      );

      expect(window.location.assign).toHaveBeenCalledWith("/");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  // Test 15: Display support link
  it("should display the contact support link", () => {
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    const supportLink = screen.getByRole("link", {
      name: /contact our support team/i,
    });

    expect(supportLink).toBeInTheDocument();
    expect(supportLink).toHaveAttribute("href", "/contact");
  });

  // Test 16: Log application error
  it("should log the application error to the console", () => {
    const error = new Error("Test application error");

    function CustomBrokenComponent() {
      throw error;
    }

    render(
      <ErrorBoundary>
        <CustomBrokenComponent />
      </ErrorBoundary>
    );

    expect(consoleErrorSpy).toHaveBeenCalledWith(
      "LaptopHub application error:",
      error
    );
  });

  // Test 17: Log component error details
  it("should log component error details to the console", () => {
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    expect(consoleErrorSpy).toHaveBeenCalledWith(
      "Component error details:",
      expect.objectContaining({
        componentStack: expect.any(String),
      })
    );
  });

  // Test 18: Do not expose technical error message
  it("should not expose the technical error message in the fallback UI", () => {
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    expect(
      screen.queryByText("Test application error")
    ).not.toBeInTheDocument();
  });

  // Test 19: Display error code
  it("should display the error code text", () => {
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    expect(
      screen.getByText("SOMETHING WENT WRONG")
    ).toBeInTheDocument();
  });

  // Test 20: Apply error actions container class
  it("should apply the error actions CSS class", () => {
    const { container } = render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    expect(
      container.querySelector(".lh-error-actions")
    ).toBeInTheDocument();
  });

  // Test 21: Apply retry button CSS class
  it("should apply the retry button CSS class", () => {
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    expect(
      screen.getByRole("button", { name: /Try Again/i })
    ).toHaveClass("lh-error-retry");
  });

  // Test 22: Apply homepage button CSS class
  it("should apply the homepage button CSS class", () => {
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    expect(
      screen.getByRole("button", { name: /Go to Home/i })
    ).toHaveClass("lh-error-home");
  });

  // Test 23: Apply support text CSS class
  it("should apply the support text CSS class", () => {
    const { container } = render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    );

    expect(
      container.querySelector(".lh-error-support")
    ).toBeInTheDocument();
  });
});

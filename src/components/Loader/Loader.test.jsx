
import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Loader from "./Loader";

describe("Loader Component", () => {
  // 1. Render the loader component
  it("should render the loader component", () => {
    const { container } = render(<Loader />);

    expect(container.querySelector(".loader-container")).toBeInTheDocument();
  });

  // 2. Display the default loading message
  it("should display the default loading message", () => {
    render(<Loader />);

    expect(screen.getByText("Loading laptops...")).toBeInTheDocument();
  });

  // 3. Display a custom loading message
  it("should display a custom loading message", () => {
    render(<Loader message="Fetching products..." />);

    expect(screen.getByText("Fetching products...")).toBeInTheDocument();
  });

  // 4. Render the spinner
  it("should render the spinner", () => {
    const { container } = render(<Loader />);

    expect(
      container.querySelector(".spinner-border")
    ).toBeInTheDocument();
  });

  // 5. Apply Bootstrap spinner classes
  it("should apply the correct Bootstrap spinner classes", () => {
    const { container } = render(<Loader />);

    const spinner = container.querySelector(".spinner-border");

    expect(spinner).toHaveClass("spinner-border");
    expect(spinner).toHaveClass("text-primary");
  });

  // 6. Set the spinner role to status
  it("should have the status role for the spinner", () => {
    render(<Loader />);

    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  // 7. Set the accessible label using the default message
  it("should use the default message as the spinner accessible label", () => {
    render(<Loader />);

    expect(screen.getByRole("status")).toHaveAttribute(
      "aria-label",
      "Loading laptops..."
    );
  });

  // 8. Set the accessible label using a custom message
  it("should use the custom message as the spinner accessible label", () => {
    render(<Loader message="Please wait..." />);

    expect(screen.getByRole("status")).toHaveAttribute(
      "aria-label",
      "Please wait..."
    );
  });

  // 9. Render the visually hidden loading text
  it("should render the visually hidden loading text", () => {
    render(<Loader />);

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  // 10. Apply the visually hidden class
  it("should apply the visually hidden class to the spinner text", () => {
    render(<Loader />);

    expect(screen.getByText("Loading...")).toHaveClass("visually-hidden");
  });

  // 11. Not apply full-page class by default
  it("should not apply the full-page class by default", () => {
    const { container } = render(<Loader />);

    expect(container.querySelector(".loader-container")).not.toHaveClass(
      "loader-full-page"
    );
  });

  // 12. Apply full-page class when fullPage is true
  it("should apply the full-page class when fullPage is true", () => {
    const { container } = render(<Loader fullPage />);

    expect(container.querySelector(".loader-container")).toHaveClass(
      "loader-full-page"
    );
  });

  // 13. Not apply full-page class when fullPage is false
  it("should not apply the full-page class when fullPage is false", () => {
    const { container } = render(<Loader fullPage={false} />);

    expect(container.querySelector(".loader-container")).not.toHaveClass(
      "loader-full-page"
    );
  });

  // 14. Apply small size class
  it("should apply the small size class when size is small", () => {
    const { container } = render(<Loader size="small" />);

    expect(container.querySelector(".loader-container")).toHaveClass(
      "loader-small"
    );
  });

  // 15. Not apply small size class by default
  it("should not apply the small size class by default", () => {
    const { container } = render(<Loader />);

    expect(container.querySelector(".loader-container")).not.toHaveClass(
      "loader-small"
    );
  });

  // 16. Not apply small size class for normal size
  it("should not apply the small size class for normal size", () => {
    const { container } = render(<Loader size="normal" />);

    expect(container.querySelector(".loader-container")).not.toHaveClass(
      "loader-small"
    );
  });

  // 17. Apply full-page and small classes together
  it("should apply full-page and small classes together", () => {
    const { container } = render(
      <Loader fullPage size="small" />
    );

    const loader = container.querySelector(".loader-container");

    expect(loader).toHaveClass("loader-full-page");
    expect(loader).toHaveClass("loader-small");
  });

  // 18. Render the message inside a paragraph
  it("should render the loading message inside a paragraph", () => {
    render(<Loader message="Loading details..." />);

    const message = screen.getByText("Loading details...");

    expect(message.tagName).toBe("P");
  });

  // 19. Keep the spinner and message inside the loader container
  it("should render the spinner and message inside the loader container", () => {
    const { container } = render(<Loader message="Loading..." />);

    const loader = container.querySelector(".loader-container");

    expect(loader.querySelector(".spinner-border")).toBeInTheDocument();
    expect(loader.querySelector("p")).toHaveTextContent("Loading...");
  });

  // 20. Update the message when props change
  it("should update the loading message when props change", () => {
    const { rerender } = render(<Loader message="Loading products..." />);

    expect(screen.getByText("Loading products...")).toBeInTheDocument();

    rerender(<Loader message="Loading categories..." />);

    expect(screen.getByText("Loading categories...")).toBeInTheDocument();
    expect(screen.queryByText("Loading products...")).not.toBeInTheDocument();
  });

  // 21. Update full-page class when props change
  it("should update the full-page class when props change", () => {
    const { container, rerender } = render(<Loader fullPage={false} />);

    const loader = container.querySelector(".loader-container");

    expect(loader).not.toHaveClass("loader-full-page");

    rerender(<Loader fullPage />);

    expect(loader).toHaveClass("loader-full-page");
  });

  // 22. Update size class when props change
  it("should update the size class when props change", () => {
    const { container, rerender } = render(<Loader size="normal" />);

    const loader = container.querySelector(".loader-container");

    expect(loader).not.toHaveClass("loader-small");

    rerender(<Loader size="small" />);

    expect(loader).toHaveClass("loader-small");
  });

  // 23. Render multiple loader instances independently
  it("should render multiple loader instances independently", () => {
    const { container } = render(
      <>
        <Loader message="Loading products..." />
        <Loader message="Loading orders..." size="small" />
      </>
    );

    expect(screen.getByText("Loading products...")).toBeInTheDocument();
    expect(screen.getByText("Loading orders...")).toBeInTheDocument();

    expect(container.querySelectorAll(".loader-container")).toHaveLength(2);
  });

  // 24. Keep the default container class for every size
  it("should always retain the loader-container class", () => {
    const { container } = render(
      <Loader fullPage size="small" />
    );

    expect(container.querySelector(".loader-container")).toBeInTheDocument();
  });
});

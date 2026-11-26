
import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";

import Card from "./Card";

describe("Card Component", () => {
  // Test 1: Render card successfully
  it("should render the card successfully", () => {
    render(<Card>Card Content</Card>);

    expect(screen.getByText("Card Content")).toBeInTheDocument();
  });

  // Test 2: Render children correctly
  it("should display the children passed to it", () => {
    render(<Card>Hello LaptopHub</Card>);

    expect(screen.getByText("Hello LaptopHub")).toBeInTheDocument();
  });

  // Test 3: Apply base CSS class
  it("should apply the app-card class", () => {
    const { container } = render(<Card>Content</Card>);

    expect(container.firstChild).toHaveClass("app-card");
  });

  // Test 4: Apply padded class by default
  it("should apply the padded class by default", () => {
    const { container } = render(<Card>Content</Card>);

    expect(container.firstChild).toHaveClass("app-card--padded");
  });

  // Test 5: Remove padded class when padding is false
  it("should not apply the padded class when padding is false", () => {
    const { container } = render(
      <Card padding={false}>Content</Card>
    );

    expect(container.firstChild).not.toHaveClass("app-card--padded");
  });

  // Test 6: Apply padded class when padding is true
  it("should apply the padded class when padding is true", () => {
    const { container } = render(
      <Card padding={true}>Content</Card>
    );

    expect(container.firstChild).toHaveClass("app-card--padded");
  });

  // Test 7: Apply custom className
  it("should apply the custom className", () => {
    const { container } = render(
      <Card className="custom-card">Content</Card>
    );

    expect(container.firstChild).toHaveClass("custom-card");
  });

  // Test 8: Apply multiple CSS classes
  it("should apply base, padded, and custom CSS classes together", () => {
    const { container } = render(
      <Card className="featured-card">Content</Card>
    );

    expect(container.firstChild).toHaveClass("app-card");
    expect(container.firstChild).toHaveClass("app-card--padded");
    expect(container.firstChild).toHaveClass("featured-card");
  });

  // Test 9: Do not apply unnecessary padded class
  it("should not apply padded class when padding is disabled", () => {
    const { container } = render(
      <Card padding={false} className="custom-card">
        Content
      </Card>
    );

    expect(container.firstChild).not.toHaveClass("app-card--padded");
    expect(container.firstChild).toHaveClass("custom-card");
  });

  // Test 10: Trim unnecessary spaces from className
  it("should not contain unnecessary spaces in className", () => {
    const { container } = render(
      <Card className="  custom-card  ">Content</Card>
    );

    expect(container.firstChild.className).not.toMatch(/^\s|\s$/);
  });

  // Test 11: Render multiple children
  it("should render multiple children correctly", () => {
    render(
      <Card>
        <h2>Product Title</h2>
        <p>Product Description</p>
      </Card>
    );

    expect(screen.getByText("Product Title")).toBeInTheDocument();
    expect(screen.getByText("Product Description")).toBeInTheDocument();
  });

  // Test 12: Render empty card
  it("should render without children", () => {
    const { container } = render(<Card />);

    expect(container.firstChild).toBeInTheDocument();
    expect(container.firstChild).toHaveClass("app-card");
  });

  // Test 13: Render nested elements
  it("should render nested elements correctly", () => {
    render(
      <Card>
        <div>
          <span>Nested Content</span>
        </div>
      </Card>
    );

    expect(screen.getByText("Nested Content")).toBeInTheDocument();
  });

  // Test 14: Render card without custom className
  it("should render correctly when className is not provided", () => {
    const { container } = render(<Card>Default Card</Card>);

    expect(container.firstChild).toHaveClass("app-card");
    expect(container.firstChild).toHaveClass("app-card--padded");
  });
});

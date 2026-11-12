
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

import Card from "./Card";

describe("Card Component Testing", () => {

  // Test 1: Check whether Card renders
  it("should render the Card component correctly", () => {
    render(<Card>Hello LaptopHub</Card>);

    expect(screen.getByText("Hello LaptopHub"))
      .toBeInTheDocument();
  });

  // Test 2: Check default app-card class
  it("should apply the default app-card class", () => {
    const { container } = render(<Card>Card Content</Card>);

    expect(container.firstChild).toHaveClass("app-card");
  });

  // Test 3: Check default padding
  it("should apply padding by default", () => {
    const { container } = render(<Card>Card Content</Card>);

    expect(container.firstChild).toHaveClass(
      "app-card--padded"
    );
  });

  // Test 4: Check padding disabled
  it("should not apply padding when padding is false", () => {
    const { container } = render(
      <Card padding={false}>Card Content</Card>
    );

    expect(container.firstChild).not.toHaveClass(
      "app-card--padded"
    );
  });

  // Test 5: Check custom className
  it("should apply custom className", () => {
    const { container } = render(
      <Card className="custom-card">Card Content</Card>
    );

    expect(container.firstChild).toHaveClass("custom-card");
  });

  // Test 6: Check multiple classes
  it("should apply all classes correctly", () => {
    const { container } = render(
      <Card className="product-card" padding={true}>
        LaptopHub Product
      </Card>
    );

    expect(container.firstChild).toHaveClass(
      "app-card",
      "app-card--padded",
      "product-card"
    );
  });

  // Test 7: Check nested elements
  it("should render nested elements correctly", () => {
    render(
      <Card>
        <h2>LaptopHub</h2>
        <p>Featured Products</p>
      </Card>
    );

    expect(
      screen.getByRole("heading", { name: "LaptopHub" })
    ).toBeInTheDocument();

    expect(
      screen.getByText("Featured Products")
    ).toBeInTheDocument();
  });

  // Test 8: Check empty Card rendering
  it("should render an empty Card without errors", () => {
    const { container } = render(<Card />);

    expect(container.firstChild).toBeInTheDocument();
    expect(container.firstChild).toBeEmptyDOMElement();
  });

});


import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";

import Button from "./Button";

describe("Button Component", () => {
  // Test 1: Render button successfully
  it("should render the button successfully", () => {
    render(<Button>Click Me</Button>);

    expect(
      screen.getByRole("button", { name: "Click Me" })
    ).toBeInTheDocument();
  });

  // Test 2: Render children correctly
  it("should display the children passed to it", () => {
    render(<Button>Submit Form</Button>);

    expect(screen.getByText("Submit Form")).toBeInTheDocument();
  });

  // Test 3: Apply default variant
  it("should apply the primary variant by default", () => {
    render(<Button>Primary Button</Button>);

    expect(screen.getByRole("button")).toHaveClass(
      "app-button--primary"
    );
  });

  // Test 4: Apply custom variant
  it("should apply the custom variant class", () => {
    render(<Button variant="secondary">Cancel</Button>);

    expect(screen.getByRole("button")).toHaveClass(
      "app-button--secondary"
    );
  });

  // Test 5: Apply custom className
  it("should apply the custom className", () => {
    render(
      <Button className="custom-button">Custom</Button>
    );

    expect(screen.getByRole("button")).toHaveClass(
      "custom-button"
    );
  });

  // Test 6: Default button type
  it("should have button type by default", () => {
    render(<Button>Click</Button>);

    expect(screen.getByRole("button")).toHaveAttribute(
      "type",
      "button"
    );
  });

  // Test 7: Apply submit type
  it("should support submit button type", () => {
    render(<Button type="submit">Submit</Button>);

    expect(screen.getByRole("button")).toHaveAttribute(
      "type",
      "submit"
    );
  });

  // Test 8: Button should be enabled by default
  it("should be enabled by default", () => {
    render(<Button>Enabled</Button>);

    expect(screen.getByRole("button")).toBeEnabled();
  });

  // Test 9: Disable button
  it("should disable the button when disabled is true", () => {
    render(<Button disabled>Disabled</Button>);

    expect(screen.getByRole("button")).toBeDisabled();
  });

  // Test 10: Button should not be disabled when disabled is false
  it("should remain enabled when disabled is false", () => {
    render(<Button disabled={false}>Enabled</Button>);

    expect(screen.getByRole("button")).toBeEnabled();
  });

  // Test 11: Handle click event
  it("should call onClick when clicked", () => {
    const handleClick = vi.fn();

    render(<Button onClick={handleClick}>Click Me</Button>);

    fireEvent.click(screen.getByRole("button"));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  // Test 12: Do not call onClick when disabled
  it("should not call onClick when the button is disabled", () => {
    const handleClick = vi.fn();

    render(
      <Button disabled onClick={handleClick}>
        Disabled
      </Button>
    );

    fireEvent.click(screen.getByRole("button"));

    expect(handleClick).not.toHaveBeenCalled();
  });

  // Test 13: Preserve multiple CSS classes
  it("should apply both default and custom CSS classes", () => {
    render(
      <Button className="extra-class">Click</Button>
    );

    const button = screen.getByRole("button");

    expect(button).toHaveClass("app-button");
    expect(button).toHaveClass("app-button--primary");
    expect(button).toHaveClass("extra-class");
  });

  // Test 14: Trim extra spaces from className
  it("should not contain unnecessary spaces in className", () => {
    render(
      <Button className="  extra-class  ">Click</Button>
    );

    const button = screen.getByRole("button");

    expect(button.className).not.toMatch(/^\s|\s$/);
  });
});

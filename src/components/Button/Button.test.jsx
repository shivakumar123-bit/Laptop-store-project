
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";

import Button from "./Button";

describe("Button Component Testing", () => {

  // Test 1: Check whether button renders
  it("should render the button correctly", () => {
    render(<Button>Click Me</Button>);

    expect(
      screen.getByRole("button", { name: "Click Me" })
    ).toBeInTheDocument();
  });

  // Test 2: Check default variant
  it("should apply primary variant by default", () => {
    render(<Button>Submit</Button>);

    expect(screen.getByRole("button")).toHaveClass(
      "app-button--primary"
    );
  });

  // Test 3: Check different variant
  it("should apply secondary variant", () => {
    render(
      <Button variant="secondary">Cancel</Button>
    );

    expect(screen.getByRole("button")).toHaveClass(
      "app-button--secondary"
    );
  });

  // Test 4: Check custom className
  it("should apply custom className", () => {
    render(
      <Button className="custom-btn">Save</Button>
    );

    expect(screen.getByRole("button")).toHaveClass(
      "custom-btn"
    );
  });

  // Test 5: Check disabled functionality
  it("should disable the button when disabled is true", () => {
    render(<Button disabled>Submit</Button>);

    expect(screen.getByRole("button")).toBeDisabled();
  });

  // Test 6: Check click event
  it("should call onClick when button is clicked", async () => {
    const user = userEvent.setup();
    let clicked = false;

    render(
      <Button onClick={() => (clicked = true)}>
        Click Me
      </Button>
    );

    await user.click(screen.getByRole("button"));

    expect(clicked).toBe(true);
  });

  // Test 7: Check button type
  it("should apply submit type", () => {
    render(
      <Button type="submit">Submit</Button>
    );

    expect(screen.getByRole("button")).toHaveAttribute(
      "type",
      "submit"
    );
  });

  // Test 8: Disabled button should not trigger click
  it("should not call onClick when button is disabled", async () => {
    const user = userEvent.setup();
    let clicked = false;

    render(
      <Button disabled onClick={() => (clicked = true)}>
        Disabled
      </Button>
    );

    await user.click(screen.getByRole("button"));

    expect(clicked).toBe(false);
  });

});

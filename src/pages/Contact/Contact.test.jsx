
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

import Contact from "./Contact";

describe("Contact Component Tests", () => {
  // Test 1: Check whether the component renders successfully
  it("should render Contact component successfully", () => {
    render(<Contact />);

    expect(screen.getByText("Contact")).toBeInTheDocument();
  });

  // Test 2: Check the heading
  it("should display the Contact heading", () => {
    render(<Contact />);

    expect(
      screen.getByRole("heading", { name: "Contact" })
    ).toBeInTheDocument();
  });

  // Test 3: Check the paragraph
  it("should display the placeholder paragraph", () => {
    render(<Contact />);

    expect(
      screen.getByText("Currently working on it.")
    ).toBeInTheDocument();
  });

  // Test 4: Check heading tag
  it("should use an h1 tag for the heading", () => {
    render(<Contact />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Contact"
    );
  });

  // Test 5: Check paragraph tag
  it("should render the description inside a paragraph", () => {
    render(<Contact />);

    expect(screen.getByText("Currently working on it.").tagName).toBe("P");
  });

  // Test 6: Check container class
  it("should have the Bootstrap container class", () => {
    const { container } = render(<Contact />);

    expect(container.firstChild).toHaveClass("container");
  });

  // Test 7: Check vertical padding class
  it("should have the Bootstrap py-5 class", () => {
    const { container } = render(<Contact />);

    expect(container.firstChild).toHaveClass("py-5");
  });

  // Test 8: Check heading and paragraph structure
  it("should contain heading and paragraph inside the main container", () => {
    const { container } = render(<Contact />);

    const mainContainer = container.firstChild;

    expect(mainContainer.querySelector("h1")).toBeInTheDocument();
    expect(mainContainer.querySelector("p")).toBeInTheDocument();
  });
});

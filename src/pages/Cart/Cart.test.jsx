
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Cart from "./Cart";

describe("Cart Page Tests", () => {

  // 1
  it("should render Cart component successfully", () => {
    const { container } = render(<Cart />);

    expect(container.firstChild).toBeInTheDocument();
  });

  // 2
  it("should display Cart heading", () => {
    render(<Cart />);

    expect(
      screen.getByRole("heading", { name: "Cart" })
    ).toBeInTheDocument();
  });

  // 3
  it("should display the correct page description", () => {
    render(<Cart />);

    expect(
      screen.getByText("Currently working on it.")
    ).toBeInTheDocument();
  });

  // 4
  it("should render heading as an h1 element", () => {
    render(<Cart />);

    expect(
      screen.getByRole("heading", { level: 1 })
    ).toHaveTextContent("Cart");
  });

  // 5
  it("should render description inside a paragraph", () => {
    render(<Cart />);

    const paragraph = screen.getByText("Currently working on it.");

    expect(paragraph.tagName).toBe("P");
  });

  // 6
  it("should apply Bootstrap container class", () => {
    const { container } = render(<Cart />);

    expect(container.firstChild).toHaveClass("container");
  });

  // 7
  it("should apply Bootstrap vertical padding class", () => {
    const { container } = render(<Cart />);

    expect(container.firstChild).toHaveClass("py-5");
  });

  // 8
  it("should contain heading and paragraph inside the main container", () => {
    const { container } = render(<Cart />);

    const mainContainer = container.firstChild;

    expect(mainContainer.querySelector("h1")).toBeInTheDocument();
    expect(mainContainer.querySelector("p")).toBeInTheDocument();
  });

});

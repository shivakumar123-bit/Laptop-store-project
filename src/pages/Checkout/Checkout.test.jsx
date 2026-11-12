
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Checkout from "./Checkout";

describe("Checkout Page Tests", () => {

  // 1
  it("should render Checkout component successfully", () => {
    const { container } = render(<Checkout />);

    expect(container.firstChild).toBeInTheDocument();
  });

  // 2
  it("should display Checkout heading", () => {
    render(<Checkout />);

    expect(
      screen.getByRole("heading", { name: "Checkout" })
    ).toBeInTheDocument();
  });

  // 3
  it("should display the correct page description", () => {
    render(<Checkout />);

    expect(
      screen.getByText("Currently working on it.")
    ).toBeInTheDocument();
  });

  // 4
  it("should render heading as an h1 element", () => {
    render(<Checkout />);

    expect(
      screen.getByRole("heading", { level: 1 })
    ).toHaveTextContent("Checkout");
  });

  // 5
  it("should render description inside a paragraph", () => {
    render(<Checkout />);

    const paragraph = screen.getByText("Currently working on it.");

    expect(paragraph.tagName).toBe("P");
  });

  // 6
  it("should apply Bootstrap container class", () => {
    const { container } = render(<Checkout />);

    expect(container.firstChild).toHaveClass("container");
  });

  // 7
  it("should apply Bootstrap vertical padding class", () => {
    const { container } = render(<Checkout />);

    expect(container.firstChild).toHaveClass("py-5");
  });

  // 8
  it("should contain heading and paragraph inside the main container", () => {
    const { container } = render(<Checkout />);

    const mainContainer = container.firstChild;

    expect(mainContainer.querySelector("h1")).toBeInTheDocument();
    expect(mainContainer.querySelector("p")).toBeInTheDocument();
  });

});

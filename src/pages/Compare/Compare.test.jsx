
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Compare from "./Compare";

describe("Compare Page Tests", () => {

  // 1
  it("should render Compare component successfully", () => {
    const { container } = render(<Compare />);

    expect(container.firstChild).toBeInTheDocument();
  });

  // 2
  it("should display Compare heading", () => {
    render(<Compare />);

    expect(
      screen.getByRole("heading", { name: "Compare" })
    ).toBeInTheDocument();
  });

  // 3
  it("should display the correct page description", () => {
    render(<Compare />);

    expect(
      screen.getByText("Currently working on it.")
    ).toBeInTheDocument();
  });

  // 4
  it("should render heading as an h1 element", () => {
    render(<Compare />);

    expect(
      screen.getByRole("heading", { level: 1 })
    ).toHaveTextContent("Compare");
  });

  // 5
  it("should render description inside a paragraph", () => {
    render(<Compare />);

    const paragraph = screen.getByText("Currently working on it.");

    expect(paragraph.tagName).toBe("P");
  });

  // 6
  it("should apply Bootstrap container class", () => {
    const { container } = render(<Compare />);

    expect(container.firstChild).toHaveClass("container");
  });

  // 7
  it("should apply Bootstrap vertical padding class", () => {
    const { container } = render(<Compare />);

    expect(container.firstChild).toHaveClass("py-5");
  });

  // 8
  it("should contain heading and paragraph inside the main container", () => {
    const { container } = render(<Compare />);

    const mainContainer = container.firstChild;

    expect(mainContainer.querySelector("h1")).toBeInTheDocument();
    expect(mainContainer.querySelector("p")).toBeInTheDocument();
  });

});

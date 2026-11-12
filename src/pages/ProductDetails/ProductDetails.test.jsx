
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import ProductDetails from "./ProductDetails";

describe("ProductDetails Component Tests", () => {
  it("should render ProductDetails component successfully", () => {
    render(<ProductDetails />);
    expect(
      screen.getByRole("heading", { name: "ProductDetails" })
    ).toBeInTheDocument();
  });

  it("should display ProductDetails heading", () => {
    render(<ProductDetails />);
    expect(screen.getByText("ProductDetails")).toBeInTheDocument();
  });

  it("should display the working message", () => {
    render(<ProductDetails />);
    expect(screen.getByText("Currently working on it.")).toBeInTheDocument();
  });

  it("should render the main container", () => {
    const { container } = render(<ProductDetails />);
    expect(container.querySelector(".container")).toBeInTheDocument();
  });

  it("should apply py-5 Bootstrap class", () => {
    const { container } = render(<ProductDetails />);
    expect(container.querySelector(".py-5")).toBeInTheDocument();
  });

  it("should render a level-one heading", () => {
    render(<ProductDetails />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });

  it("should render a paragraph element", () => {
    render(<ProductDetails />);
    expect(
      screen.getByText("Currently working on it.").tagName
    ).toBe("P");
  });

  it("should render only one ProductDetails heading", () => {
    render(<ProductDetails />);
    expect(
      screen.getAllByRole("heading", { name: "ProductDetails" })
    ).toHaveLength(1);
  });
});

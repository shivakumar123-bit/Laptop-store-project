
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Wishlist from "./Wishlist";

describe("Wishlist Component Tests", () => {
  it("should render Wishlist component successfully", () => {
    render(<Wishlist />);
    expect(screen.getByRole("heading", { name: "Wishlist" })).toBeInTheDocument();
  });

  it("should display Wishlist heading", () => {
    render(<Wishlist />);
    expect(screen.getByText("Wishlist")).toBeInTheDocument();
  });

  it("should display the working message", () => {
    render(<Wishlist />);
    expect(screen.getByText("Currently working on it.")).toBeInTheDocument();
  });

  it("should render the main container", () => {
    const { container } = render(<Wishlist />);
    expect(container.querySelector(".container")).toBeInTheDocument();
  });

  it("should apply py-5 Bootstrap class", () => {
    const { container } = render(<Wishlist />);
    expect(container.querySelector(".py-5")).toBeInTheDocument();
  });

  it("should render a level-one heading", () => {
    render(<Wishlist />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });

  it("should render a paragraph element", () => {
    render(<Wishlist />);
    expect(screen.getByText("Currently working on it.").tagName).toBe("P");
  });

  it("should render only one Wishlist heading", () => {
    render(<Wishlist />);
    expect(screen.getAllByRole("heading", { name: "Wishlist" })).toHaveLength(1);
  });
});

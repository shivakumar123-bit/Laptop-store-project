
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Orders from "./Orders";

describe("Orders Component Tests", () => {
  it("should render Orders component successfully", () => {
    render(<Orders />);
    expect(screen.getByRole("heading", { name: "Orders" })).toBeInTheDocument();
  });

  it("should display Orders heading", () => {
    render(<Orders />);
    expect(screen.getByText("Orders")).toBeInTheDocument();
  });

  it("should display the working message", () => {
    render(<Orders />);
    expect(screen.getByText("Currently working on it.")).toBeInTheDocument();
  });

  it("should render the main container", () => {
    const { container } = render(<Orders />);
    expect(container.querySelector(".container")).toBeInTheDocument();
  });

  it("should apply py-5 Bootstrap class", () => {
    const { container } = render(<Orders />);
    expect(container.querySelector(".py-5")).toBeInTheDocument();
  });

  it("should render a level-one heading", () => {
    render(<Orders />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });

  it("should render a paragraph element", () => {
    render(<Orders />);
    expect(screen.getByText("Currently working on it.").tagName).toBe("P");
  });

  it("should render only one Orders heading", () => {
    render(<Orders />);
    expect(screen.getAllByRole("heading", { name: "Orders" })).toHaveLength(1);
  });
});


import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Register from "./Register";

describe("Register Component Tests", () => {
  it("should render Register component successfully", () => {
    render(<Register />);
    expect(screen.getByRole("heading", { name: "Register" })).toBeInTheDocument();
  });

  it("should display Register heading", () => {
    render(<Register />);
    expect(screen.getByText("Register")).toBeInTheDocument();
  });

  it("should display the working message", () => {
    render(<Register />);
    expect(screen.getByText("Currently working on it.")).toBeInTheDocument();
  });

  it("should render the main container", () => {
    const { container } = render(<Register />);
    expect(container.querySelector(".container")).toBeInTheDocument();
  });

  it("should apply py-5 Bootstrap class", () => {
    const { container } = render(<Register />);
    expect(container.querySelector(".py-5")).toBeInTheDocument();
  });

  it("should render a level-one heading", () => {
    render(<Register />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });

  it("should render a paragraph element", () => {
    render(<Register />);
    expect(screen.getByText("Currently working on it.").tagName).toBe("P");
  });

  it("should render only one Register heading", () => {
    render(<Register />);
    expect(screen.getAllByRole("heading", { name: "Register" })).toHaveLength(1);
  });
});

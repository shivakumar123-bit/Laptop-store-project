
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Login from "./Login";

describe("Login Component Tests", () => {
  it("should render Login component successfully", () => {
    render(<Login />);
    expect(screen.getByRole("heading", { name: "Login" })).toBeInTheDocument();
  });

  it("should display Login heading", () => {
    render(<Login />);
    expect(screen.getByText("Login")).toBeInTheDocument();
  });

  it("should display the working message", () => {
    render(<Login />);
    expect(screen.getByText("Currently working on it.")).toBeInTheDocument();
  });

  it("should render the main container", () => {
    const { container } = render(<Login />);
    expect(container.querySelector(".container")).toBeInTheDocument();
  });

  it("should apply py-5 Bootstrap class", () => {
    const { container } = render(<Login />);
    expect(container.querySelector(".py-5")).toBeInTheDocument();
  });

  it("should render a heading element", () => {
    render(<Login />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });

  it("should render a paragraph element", () => {
    render(<Login />);
    expect(screen.getByText("Currently working on it.").tagName).toBe("P");
  });

  it("should render only one Login heading", () => {
    render(<Login />);
    expect(screen.getAllByRole("heading", { name: "Login" })).toHaveLength(1);
  });
});

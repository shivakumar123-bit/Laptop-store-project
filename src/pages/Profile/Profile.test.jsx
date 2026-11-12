
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Profile from "./Profile";

describe("Profile Component Tests", () => {
  it("should render Profile component successfully", () => {
    render(<Profile />);
    expect(screen.getByRole("heading", { name: "Profile" })).toBeInTheDocument();
  });

  it("should display Profile heading", () => {
    render(<Profile />);
    expect(screen.getByText("Profile")).toBeInTheDocument();
  });

  it("should display the working message", () => {
    render(<Profile />);
    expect(screen.getByText("Currently working on it.")).toBeInTheDocument();
  });

  it("should render the main container", () => {
    const { container } = render(<Profile />);
    expect(container.querySelector(".container")).toBeInTheDocument();
  });

  it("should apply py-5 Bootstrap class", () => {
    const { container } = render(<Profile />);
    expect(container.querySelector(".py-5")).toBeInTheDocument();
  });

  it("should render a level-one heading", () => {
    render(<Profile />);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });

  it("should render a paragraph element", () => {
    render(<Profile />);
    expect(screen.getByText("Currently working on it.").tagName).toBe("P");
  });

  it("should render only one Profile heading", () => {
    render(<Profile />);
    expect(screen.getAllByRole("heading", { name: "Profile" })).toHaveLength(1);
  });
});

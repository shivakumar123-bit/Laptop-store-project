
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

import Loader from "./Loader";

describe("Loader Component Testing", () => {

  // Test 1: Check whether Loader renders
  it("should render the Loader component correctly", () => {
    const { container } = render(<Loader />);

    expect(container.querySelector(".loader-container"))
      .toBeInTheDocument();
  });

  // Test 2: Check loading message
  it("should display Loading laptops message", () => {
    render(<Loader />);

    expect(screen.getByText("Loading laptops..."))
      .toBeInTheDocument();
  });

  // Test 3: Check spinner visibility
  it("should display the loading spinner", () => {
    const { container } = render(<Loader />);

    expect(
      container.querySelector(".spinner-border")
    ).toBeInTheDocument();
  });

  // Test 4: Check Bootstrap primary color class
  it("should apply the Bootstrap primary color class", () => {
    const { container } = render(<Loader />);

    expect(
      container.querySelector(".spinner-border")
    ).toHaveClass("text-primary");
  });

  // Test 5: Check spinner accessibility role
  it("should have status role on spinner", () => {
    render(<Loader />);

    expect(screen.getByRole("status"))
      .toBeInTheDocument();
  });

  // Test 6: Check visually hidden text
  it("should contain accessible loading text", () => {
    const { container } = render(<Loader />);

    expect(
      container.querySelector(".visually-hidden")
    ).toHaveTextContent("Loading...");
  });

  // Test 7: Check loader container structure
  it("should contain spinner and loading message", () => {
    const { container } = render(<Loader />);

    const loader = container.querySelector(".loader-container");

    expect(loader.querySelector(".spinner-border"))
      .toBeInTheDocument();

    expect(loader.querySelector("p"))
      .toHaveTextContent("Loading laptops...");
  });

  // Test 8: Check paragraph element
  it("should render loading message inside paragraph", () => {
    const { container } = render(<Loader />);

    expect(
      container.querySelector(".loader-container p")
    ).toBeInTheDocument();
  });

});

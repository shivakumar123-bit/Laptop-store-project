
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";

import Footer from "./Footer";

describe("Footer Component Testing", () => {

  // Test 1: Check Footer rendering
  it("should render the Footer component correctly", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(document.querySelector(".site-footer"))
      .toBeInTheDocument();
  });

  // Test 2: Check LaptopHub logo
  it("should display LaptopHub logo", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: /LaptopHub/i }))
      .toBeInTheDocument();
  });

  // Test 3: Check footer description
  it("should display the footer description", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      screen.getByText(/Find the right laptop for your work/i)
    ).toBeInTheDocument();
  });

  // Test 4: Check Quick Links section
  it("should display Quick Links section", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(screen.getByText("Quick Links"))
      .toBeInTheDocument();
  });

  // Test 5: Check navigation links
  it("should display all main navigation links", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: "Home" }))
      .toHaveAttribute("href", "/");

    expect(screen.getByRole("link", { name: "All Laptops" }))
      .toHaveAttribute("href", "/products");

    expect(screen.getByRole("link", { name: "Compare" }))
      .toHaveAttribute("href", "/compare");

    expect(screen.getByRole("link", { name: "Wishlist" }))
      .toHaveAttribute("href", "/wishlist");
  });

  // Test 6: Check category links
  it("should display laptop category links", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: "Gaming Laptops" }))
      .toHaveAttribute("href", "/products?category=Gaming");

    expect(screen.getByRole("link", { name: "Student Laptops" }))
      .toHaveAttribute("href", "/products?category=Student");

    expect(screen.getByRole("link", { name: "Business Laptops" }))
      .toHaveAttribute("href", "/products?category=Business");

    expect(screen.getByRole("link", { name: "MacBooks" }))
      .toHaveAttribute("href", "/products?category=MacBook");
  });

  // Test 7: Check contact information
  it("should display contact information", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(screen.getByText("support@laptophub.com"))
      .toBeInTheDocument();

    expect(screen.getByText("+91 98765 43210"))
      .toBeInTheDocument();

    expect(screen.getByText("Hyderabad, India"))
      .toBeInTheDocument();
  });

  // Test 8: Check social media links
  it("should display social media links", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: "Instagram" }))
      .toHaveAttribute("href", "https://www.instagram.com/");

    expect(screen.getByRole("link", { name: "Facebook" }))
      .toHaveAttribute("href", "https://www.facebook.com/");

    expect(screen.getByRole("link", { name: "LinkedIn" }))
      .toHaveAttribute("href", "https://www.linkedin.com/");
  });

  // Test 9: Check footer copyright
  it("should display copyright information", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    const currentYear = new Date().getFullYear();

    expect(
      screen.getByText(
        `© ${currentYear} LaptopHub. All rights reserved.`
      )
    ).toBeInTheDocument();
  });

  // Test 10: Check footer headings
  it("should display all footer section headings", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(screen.getByText("Quick Links")).toBeInTheDocument();
    expect(screen.getByText("Categories")).toBeInTheDocument();
    expect(screen.getByText("Contact")).toBeInTheDocument();
  });

});

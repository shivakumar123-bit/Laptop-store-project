
import React from "react";
import { render, screen, within } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { MemoryRouter } from "react-router-dom";

import Footer from "./Footer";

describe("Footer Component", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  // Test 1: Render Footer successfully
  it("should render the Footer component successfully", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  // Test 2: Display LaptopHub logo
  it("should display the LaptopHub logo", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(screen.getByText("LaptopHub")).toBeInTheDocument();
  });

  // Test 3: Display laptop icon
  it("should display the laptop icon", () => {
    const { container } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      container.querySelector(".bi-laptop")
    ).toBeInTheDocument();
  });

  // Test 4: Logo should navigate to homepage
  it("should navigate to homepage when the logo is clicked", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("link", { name: /LaptopHub/i })
    ).toHaveAttribute("href", "/");
  });

  // Test 5: Display about description
  it("should display the LaptopHub description", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      screen.getByText(
        /Find the right laptop for your work, studies, creativity and gaming/
      )
    ).toBeInTheDocument();
  });

  // Test 6: Display Quick Links heading
  it("should display the Quick Links heading", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: "Quick Links" })
    ).toBeInTheDocument();
  });

  // Test 7: Display Categories heading
  it("should display the Categories heading", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: "Categories" })
    ).toBeInTheDocument();
  });

  // Test 8: Display Contact heading
  it("should display the Contact heading", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("heading", { name: "Contact" })
    ).toBeInTheDocument();
  });

  // Test 9: Home navigation link
  it("should have a Home navigation link", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("link", { name: "Home" })
    ).toHaveAttribute("href", "/");
  });

  // Test 10: All Laptops navigation link
  it("should have an All Laptops navigation link", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("link", { name: "All Laptops" })
    ).toHaveAttribute("href", "/products");
  });

  // Test 11: Compare navigation link
  it("should have a Compare navigation link", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("link", { name: "Compare" })
    ).toHaveAttribute("href", "/compare");
  });

  // Test 12: Wishlist navigation link
  it("should have a Wishlist navigation link", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("link", { name: "Wishlist" })
    ).toHaveAttribute("href", "/wishlist");
  });

  // Test 13: Gaming Laptops category link
  it("should have a Gaming Laptops category link", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("link", { name: "Gaming Laptops" })
    ).toHaveAttribute("href", "/products?category=Gaming");
  });

  // Test 14: Student Laptops category link
  it("should have a Student Laptops category link", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("link", { name: "Student Laptops" })
    ).toHaveAttribute("href", "/products?category=Student");
  });

  // Test 15: Business Laptops category link
  it("should have a Business Laptops category link", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("link", { name: "Business Laptops" })
    ).toHaveAttribute("href", "/products?category=Business");
  });

  // Test 16: MacBooks category link
  it("should have a MacBooks category link", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      screen.getByRole("link", { name: "MacBooks" })
    ).toHaveAttribute("href", "/products?category=MacBook");
  });

  // Test 17: Display Instagram social link
  it("should display the Instagram social link", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    const instagram = screen.getByRole("link", {
      name: "Instagram",
    });

    expect(instagram).toHaveAttribute(
      "href",
      "https://www.instagram.com/"
    );
  });

  // Test 18: Display Facebook social link
  it("should display the Facebook social link", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    const facebook = screen.getByRole("link", {
      name: "Facebook",
    });

    expect(facebook).toHaveAttribute(
      "href",
      "https://www.facebook.com/"
    );
  });

  // Test 19: Display LinkedIn social link
  it("should display the LinkedIn social link", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    const linkedin = screen.getByRole("link", {
      name: "LinkedIn",
    });

    expect(linkedin).toHaveAttribute(
      "href",
      "https://www.linkedin.com/"
    );
  });

  // Test 20: Social links should open in a new tab
  it("should open social links in a new tab", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    const socialLinks = [
      screen.getByRole("link", { name: "Instagram" }),
      screen.getByRole("link", { name: "Facebook" }),
      screen.getByRole("link", { name: "LinkedIn" }),
    ];

    socialLinks.forEach((link) => {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noreferrer");
    });
  });

  // Test 21: Display support email
  it("should display the support email address", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      screen.getByText("support@laptophub.com")
    ).toBeInTheDocument();
  });

  // Test 22: Display contact phone number
  it("should display the contact phone number", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      screen.getByText("+91 98765 43210")
    ).toBeInTheDocument();
  });

  // Test 23: Display location
  it("should display the Hyderabad location", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      screen.getByText("Hyderabad, India")
    ).toBeInTheDocument();
  });

  // Test 24: Display email icon
  it("should display the email icon", () => {
    const { container } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      container.querySelector(".bi-envelope")
    ).toBeInTheDocument();
  });

  // Test 25: Display telephone icon
  it("should display the telephone icon", () => {
    const { container } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      container.querySelector(".bi-telephone")
    ).toBeInTheDocument();
  });

  // Test 26: Display location icon
  it("should display the location icon", () => {
    const { container } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      container.querySelector(".bi-geo-alt")
    ).toBeInTheDocument();
  });

  // Test 27: Apply footer CSS class
  it("should apply the site-footer CSS class", () => {
    const { container } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      container.querySelector(".site-footer")
    ).toBeInTheDocument();
  });

  // Test 28: Apply footer content CSS class
  it("should apply the footer-content CSS class", () => {
    const { container } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      container.querySelector(".footer-content")
    ).toBeInTheDocument();
  });

  // Test 29: Apply footer about CSS class
  it("should apply the footer-about CSS class", () => {
    const { container } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      container.querySelector(".footer-about")
    ).toBeInTheDocument();
  });

  // Test 30: Apply footer socials CSS class
  it("should apply the footer-socials CSS class", () => {
    const { container } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      container.querySelector(".footer-socials")
    ).toBeInTheDocument();
  });

  // Test 31: Apply footer column CSS class
  it("should render footer columns", () => {
    const { container } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      container.querySelectorAll(".footer-column")
    ).toHaveLength(3);
  });

  // Test 32: Apply footer contact CSS class
  it("should apply the footer-contact CSS class", () => {
    const { container } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      container.querySelector(".footer-contact")
    ).toBeInTheDocument();
  });

  // Test 33: Display copyright information
  it("should display the copyright information", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      screen.getByText(
        new RegExp(`© ${new Date().getFullYear()} LaptopHub. All rights reserved.`)
      )
    ).toBeInTheDocument();
  });

  // Test 34: Apply footer bottom CSS class
  it("should apply the footer-bottom CSS class", () => {
    const { container } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      container.querySelector(".footer-bottom")
    ).toBeInTheDocument();
  });

  // Test 35: Display all footer sections
  it("should display all footer sections", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "Quick Links" }))
      .toBeInTheDocument();

    expect(screen.getByRole("heading", { name: "Categories" }))
      .toBeInTheDocument();

    expect(screen.getByRole("heading", { name: "Contact" }))
      .toBeInTheDocument();
  });
});

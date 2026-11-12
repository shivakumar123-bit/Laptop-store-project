
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { MemoryRouter, useLocation } from "react-router-dom";

import Navbar from "./Navbar";
import { useStore } from "../../context/StoreContext";

// Mock StoreContext
vi.mock("../../context/StoreContext", () => ({
  useStore: vi.fn(),
}));

// Helper component to check navigation
function LocationDisplay() {
  const location = useLocation();

  return (
    <div data-testid="location">
      {location.pathname + location.search}
    </div>
  );
}

// Helper function to render Navbar
function renderNavbar() {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Navbar />
      <LocationDisplay />
    </MemoryRouter>
  );
}

describe("Navbar Component Testing", () => {

  beforeEach(() => {
    vi.clearAllMocks();

    useStore.mockReturnValue({
      cartCount: 0,
      wishlist: [],
    });
  });

  // Test 1: Check Navbar rendering
  it("should render the Navbar correctly", () => {
    renderNavbar();

    expect(document.querySelector(".site-header"))
      .toBeInTheDocument();
  });

  // Test 2: Check LaptopHub logo
  it("should display LaptopHub logo", () => {
    renderNavbar();

    expect(
      screen.getByRole("link", { name: /LaptopHub/i })
    ).toBeInTheDocument();
  });

  // Test 3: Check navigation links
  it("should display all main navigation links", () => {
    renderNavbar();

    expect(screen.getByRole("link", { name: "Home" }))
      .toBeInTheDocument();

    expect(screen.getByRole("link", { name: "Compare" }))
      .toBeInTheDocument();

    expect(screen.getByRole("link", { name: "Deals" }))
      .toBeInTheDocument();
  });

  // Test 4: Check search input
  it("should display the search input", () => {
    renderNavbar();

    expect(
      screen.getByPlaceholderText(
        "Search laptops, brands, specs..."
      )
    ).toBeInTheDocument();
  });

  // Test 5: Check search functionality
  it("should navigate to products when searching", async () => {
    const user = userEvent.setup();

    renderNavbar();

    const searchInput = screen.getByPlaceholderText(
      "Search laptops, brands, specs..."
    );

    await user.type(searchInput, "HP Laptop");

    await user.click(
      screen.getByRole("button", { name: "Search" })
    );

    expect(screen.getByTestId("location"))
      .toHaveTextContent("/products?search=HP%20Laptop");
  });

  // Test 6: Check empty search
  it("should not navigate when search input is empty", async () => {
    const user = userEvent.setup();

    renderNavbar();

    await user.click(
      screen.getByRole("button", { name: "Search" })
    );

    expect(screen.getByTestId("location"))
      .toHaveTextContent("/");
  });

  // Test 7: Check wishlist navigation
  it("should navigate to wishlist page", () => {
    renderNavbar();

    expect(screen.getByRole("link", { name: /Wishlist/i }))
      .toHaveAttribute("href", "/wishlist");
  });

  // Test 8: Check cart navigation
  it("should navigate to cart page", () => {
    renderNavbar();

    expect(screen.getByRole("link", { name: /Cart/i }))
      .toHaveAttribute("href", "/cart");
  });

  // Test 9: Check login navigation
  it("should display Login link", () => {
    renderNavbar();

    expect(screen.getByRole("link", { name: /Login/i }))
      .toHaveAttribute("href", "/login");
  });

  // Test 10: Check cart count
  it("should display cart count when cart has products", () => {
    useStore.mockReturnValue({
      cartCount: 3,
      wishlist: [],
    });

    renderNavbar();

    expect(
      document.querySelector(".nav-action[href='/cart'] .nav-count")
    ).toHaveTextContent("3");
  });

  // Test 11: Check wishlist count
  it("should display wishlist count when wishlist has products", () => {
    useStore.mockReturnValue({
      cartCount: 0,
      wishlist: [{ id: 1 }, { id: 2 }],
    });

    renderNavbar();

    expect(
      document.querySelector(".nav-action[href='/wishlist'] .nav-count")
    ).toHaveTextContent("2");
  });

  // Test 12: Check category dropdown
  it("should open category dropdown when Laptops is clicked", async () => {
    const user = userEvent.setup();

    renderNavbar();

    await user.click(
      screen.getByRole("button", { name: /Laptops/i })
    );

    expect(screen.getByText("Gaming Laptops"))
      .toBeInTheDocument();

    expect(screen.getByText("Student Laptops"))
      .toBeInTheDocument();

    expect(screen.getByText("Business Laptops"))
      .toBeInTheDocument();

    expect(screen.getByText("MacBook Laptops"))
      .toBeInTheDocument();
  });

  // Test 13: Check category navigation
  it("should navigate to Gaming category", async () => {
    const user = userEvent.setup();

    renderNavbar();

    await user.click(
      screen.getByRole("button", { name: /Laptops/i })
    );

    await user.click(
      screen.getByRole("button", { name: "Gaming Laptops" })
    );

    expect(screen.getByTestId("location"))
      .toHaveTextContent("/products?category=Gaming");
  });

  // Test 14: Check View All Laptops
  it("should navigate to all laptops", async () => {
    const user = userEvent.setup();

    renderNavbar();

    await user.click(
      screen.getByRole("button", { name: /Laptops/i })
    );

    await user.click(
      screen.getByRole("button", { name: "View All Laptops" })
    );

    expect(screen.getByTestId("location"))
      .toHaveTextContent("/products?category=All");
  });

  // Test 15: Check mobile menu button
  it("should display mobile menu button", () => {
    renderNavbar();

    expect(
      screen.getByRole("button", { name: "Toggle navigation" })
    ).toBeInTheDocument();
  });

  // Test 16: Check mobile menu toggle
  it("should open mobile menu when clicked", async () => {
    const user = userEvent.setup();

    renderNavbar();

    const menuButton = screen.getByRole("button", {
      name: "Toggle navigation",
    });

    await user.click(menuButton);

    expect(menuButton).toHaveAttribute("aria-expanded", "true");

    expect(document.querySelector(".navbar-links"))
      .toHaveClass("show-menu");
  });

  // Test 17: Check mobile menu close
  it("should close mobile menu when clicked again", async () => {
    const user = userEvent.setup();

    renderNavbar();

    const menuButton = screen.getByRole("button", {
      name: "Toggle navigation",
    });

    await user.click(menuButton);
    await user.click(menuButton);

    expect(menuButton).toHaveAttribute("aria-expanded", "false");

    expect(document.querySelector(".navbar-links"))
      .not.toHaveClass("show-menu");
  });

  // Test 18: Check Deals navigation
  it("should navigate to deals page", () => {
    renderNavbar();

    expect(screen.getByRole("link", { name: "Deals" }))
      .toHaveAttribute("href", "/products?sort=deals");
  });

});

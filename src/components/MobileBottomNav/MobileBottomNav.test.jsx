
import React from "react";
import {
  render,
  screen,
  act,
  fireEvent,
} from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter, useLocation } from "react-router-dom";
import MobileBottomNav from "./MobileBottomNav";

// Mock StoreContext
const mockUseStore = vi.fn();

vi.mock("../../context/StoreContext", () => ({
  useStore: () => mockUseStore(),
}));

function LocationDisplay() {
  const location = useLocation();

  return (
    <div data-testid="current-location">
      {location.pathname}
    </div>
  );
}

function renderMobileBottomNav({
  route = "/",
  cartCount = 0,
  wishlistCount = 0,
} = {}) {
  mockUseStore.mockReturnValue({
    cartCount,
    wishlistCount,
  });

  return render(
    <MemoryRouter initialEntries={[route]}>
      <MobileBottomNav />
      <LocationDisplay />
    </MemoryRouter>
  );
}

describe("MobileBottomNav Component", () => {
  beforeEach(() => {
    mockUseStore.mockReset();
  });

  // 1. Render navigation
  it("should render the mobile bottom navigation", () => {
    renderMobileBottomNav();

    expect(
      screen.getByRole("navigation", { name: "Mobile navigation" })
    ).toBeInTheDocument();
  });

  // 2. Render Home link
  it("should render the Home navigation link", () => {
    renderMobileBottomNav();

    expect(screen.getByRole("link", { name: /home/i })).toHaveAttribute(
      "href",
      "/"
    );
  });

  // 3. Render Laptops link
  it("should render the Laptops navigation link", () => {
    renderMobileBottomNav();

    expect(screen.getByRole("link", { name: /laptops/i })).toHaveAttribute(
      "href",
      "/products"
    );
  });

  // 4. Render Wishlist link
  it("should render the Wishlist navigation link", () => {
    renderMobileBottomNav();

    expect(screen.getByRole("link", { name: /wishlist/i })).toHaveAttribute(
      "href",
      "/wishlist"
    );
  });

  // 5. Render Cart link
  it("should render the Cart navigation link", () => {
    renderMobileBottomNav();

    expect(screen.getByRole("link", { name: /cart/i })).toHaveAttribute(
      "href",
      "/cart"
    );
  });

  // 6. Render exactly four navigation links
  it("should render exactly four navigation links", () => {
    renderMobileBottomNav();

    expect(screen.getAllByRole("link")).toHaveLength(4);
  });

  // 7. Render navigation icons
  it("should render all four navigation icons", () => {
    const { container } = renderMobileBottomNav();

    expect(container.querySelector(".bi-house-door")).toBeInTheDocument();
    expect(container.querySelector(".bi-laptop")).toBeInTheDocument();
    expect(container.querySelector(".bi-heart")).toBeInTheDocument();
    expect(container.querySelector(".bi-cart3")).toBeInTheDocument();
  });

  // 8. Apply navigation item classes
  it("should apply the mobile navigation item class to every link", () => {
    renderMobileBottomNav();

    screen.getAllByRole("link").forEach((link) => {
      expect(link).toHaveClass("mobile-bottom-nav-item");
    });
  });

  // 9. Mark Home active on the homepage
  it("should mark Home as active on the homepage", () => {
    renderMobileBottomNav({ route: "/" });

    expect(screen.getByRole("link", { name: /home/i })).toHaveClass(
      "active"
    );
  });

  // 10. Mark Laptops active on the products page
  it("should mark Laptops as active on the products page", () => {
    renderMobileBottomNav({ route: "/products" });

    expect(screen.getByRole("link", { name: /laptops/i })).toHaveClass(
      "active"
    );
  });

  // 11. Mark Wishlist active on the wishlist page
  it("should mark Wishlist as active on the wishlist page", () => {
    renderMobileBottomNav({ route: "/wishlist" });

    expect(screen.getByRole("link", { name: /wishlist/i })).toHaveClass(
      "active"
    );
  });

  // 12. Mark Cart active on the cart page
  it("should mark Cart as active on the cart page", () => {
    renderMobileBottomNav({ route: "/cart" });

    expect(screen.getByRole("link", { name: /cart/i })).toHaveClass(
      "active"
    );
  });

  // 13. Do not mark Home active on another route
  it("should not mark Home as active on the products page", () => {
    renderMobileBottomNav({ route: "/products" });

    expect(screen.getByRole("link", { name: /home/i })).not.toHaveClass(
      "active"
    );
  });

  // 14. Do not mark Laptops active on the homepage
  it("should not mark Laptops as active on the homepage", () => {
    renderMobileBottomNav({ route: "/" });

    expect(screen.getByRole("link", { name: /laptops/i })).not.toHaveClass(
      "active"
    );
  });

  // 15. Hide wishlist count when it is zero
  it("should not display a wishlist count when wishlistCount is zero", () => {
    const { container } = renderMobileBottomNav({ wishlistCount: 0 });

    expect(
      container.querySelector(".mobile-bottom-nav-count")
    ).not.toBeInTheDocument();
  });

  // 16. Display wishlist count
  it("should display the wishlist count when it is greater than zero", () => {
    renderMobileBottomNav({ wishlistCount: 3 });

    expect(screen.getByText("3")).toBeInTheDocument();
  });

  // 17. Hide cart count when it is zero
  it("should not display a cart count when cartCount is zero", () => {
    const { container } = renderMobileBottomNav({ cartCount: 0 });

    expect(
      container.querySelector(".mobile-bottom-nav-count")
    ).not.toBeInTheDocument();
  });

  // 18. Display cart count
  it("should display the cart count when it is greater than zero", () => {
    renderMobileBottomNav({ cartCount: 5 });

    expect(screen.getByText("5")).toBeInTheDocument();
  });

  // 19. Display both counts
  it("should display cart and wishlist counts together", () => {
    renderMobileBottomNav({
      cartCount: 4,
      wishlistCount: 2,
    });

    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  // 20. Apply count badge class
  it("should apply the count badge class to displayed counts", () => {
    const { container } = renderMobileBottomNav({
      cartCount: 2,
      wishlistCount: 3,
    });

    expect(
      container.querySelectorAll(".mobile-bottom-nav-count")
    ).toHaveLength(2);
  });

  // 21. Display 99+ for cart counts greater than 99
  it("should display 99+ when cartCount exceeds 99", () => {
    renderMobileBottomNav({ cartCount: 100 });

    expect(screen.getByText("99+")).toBeInTheDocument();
  });

  // 22. Display 99+ for wishlist counts greater than 99
  it("should display 99+ when wishlistCount exceeds 99", () => {
    renderMobileBottomNav({ wishlistCount: 120 });

    expect(screen.getByText("99+")).toBeInTheDocument();
  });

  // 23. Display 99+ for both counts
  it("should display 99+ for both cart and wishlist counts when both exceed 99", () => {
    renderMobileBottomNav({
      cartCount: 150,
      wishlistCount: 120,
    });

    expect(screen.getAllByText("99+")).toHaveLength(2);
  });

  // 24. Display exactly 99 without shortening
  it("should display 99 when the count is exactly 99", () => {
    renderMobileBottomNav({ cartCount: 99 });

    expect(screen.getByText("99")).toBeInTheDocument();
    expect(screen.queryByText("99+")).not.toBeInTheDocument();
  });

  // 25. Navigate to products page
  it("should navigate to the products page when Laptops is clicked", () => {
    renderMobileBottomNav();

    act(() => {
      fireEvent.click(screen.getByRole("link", { name: /laptops/i }));
    });

    expect(screen.getByTestId("current-location")).toHaveTextContent(
      "/products"
    );
  });

  // 26. Navigate to wishlist page
  it("should navigate to the wishlist page when Wishlist is clicked", () => {
    renderMobileBottomNav();

    act(() => {
      fireEvent.click(screen.getByRole("link", { name: /wishlist/i }));
    });

    expect(screen.getByTestId("current-location")).toHaveTextContent(
      "/wishlist"
    );
  });

  // 27. Navigate to cart page
  it("should navigate to cart page when Cart is clicked", () => {
    renderMobileBottomNav();

    act(() => {
      fireEvent.click(screen.getByRole("link", { name: /cart/i }));
    });

    expect(screen.getByTestId("current-location")).toHaveTextContent(
      "/cart"
    );
  });

  // 28. Navigate back to Home
  it("should navigate to Home when the Home link is clicked", () => {
    renderMobileBottomNav({ route: "/products" });

    act(() => {
      fireEvent.click(screen.getByRole("link", { name: /home/i }));
    });

    expect(screen.getByTestId("current-location")).toHaveTextContent("/");
  });

  // 29. Keep navigation labels visible
  it("should display all navigation labels", () => {
    renderMobileBottomNav();

    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(screen.getByText("Laptops")).toBeInTheDocument();
    expect(screen.getByText("Wishlist")).toBeInTheDocument();
    expect(screen.getByText("Cart")).toBeInTheDocument();
  });

  // 30. Keep counts inside their icon containers
  it("should render count badges inside their respective icon containers", () => {
    const { container } = renderMobileBottomNav({
      cartCount: 3,
      wishlistCount: 2,
    });

    const badges = container.querySelectorAll(
      ".mobile-bottom-nav-count"
    );

    expect(badges).toHaveLength(2);

    badges.forEach((badge) => {
      expect(badge.parentElement).toHaveClass(
        "mobile-bottom-nav-icon"
      );
    });
  });
});


import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { MemoryRouter, useLocation } from "react-router-dom";

import ProductCard from "./ProductCard";
import { useStore } from "../../context/StoreContext";

vi.mock("../../context/StoreContext", () => ({
  useStore: vi.fn(),
}));

const mockProduct = {
  id: 1,
  name: "HP Pavilion Gaming Laptop",
  brand: "HP",
  image: "/images/hp-pavilion.jpg",
  badge: "Best Seller",
  specs: "Intel Core i5, 16GB RAM, 512GB SSD",
  price: 80000,
  oldPrice: 100000,
  rating: 4.5,
  reviews: 120,
};

function LocationDisplay() {
  const location = useLocation();

  return (
    <div data-testid="location">
      {location.pathname + location.search}
    </div>
  );
}

function renderProductCard(product = mockProduct) {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <ProductCard product={product} />
      <LocationDisplay />
    </MemoryRouter>
  );
}

describe("ProductCard Component Testing", () => {
  const addToCart = vi.fn();
  const toggleWishlist = vi.fn();
  const isWishlisted = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    isWishlisted.mockReturnValue(false);

    useStore.mockReturnValue({
      addToCart,
      toggleWishlist,
      isWishlisted,
    });
  });

  // Test 1: ProductCard rendering
  it("should render ProductCard correctly", () => {
    renderProductCard();

    expect(document.querySelector(".product-card"))
      .toBeInTheDocument();
  });

  // Test 2: Product name (FIXED)
  it("should display product name", () => {
    renderProductCard();

    expect(
      screen.getByRole("heading", {
        name: "HP Pavilion Gaming Laptop",
      })
    ).toBeInTheDocument();
  });

  // Test 3: Product brand
  it("should display product brand", () => {
    renderProductCard();

    expect(screen.getByText("HP"))
      .toBeInTheDocument();
  });

  // Test 4: Product image
  it("should display product image correctly", () => {
    renderProductCard();

    const image = screen.getByRole("img", {
      name: "HP Pavilion Gaming Laptop",
    });

    expect(image).toHaveAttribute(
      "src",
      "/images/hp-pavilion.jpg"
    );

    expect(image).toHaveAttribute("loading", "lazy");
  });

  // Test 5: Product badge
  it("should display product badge", () => {
    renderProductCard();

    expect(screen.getByText("Best Seller"))
      .toBeInTheDocument();
  });

  // Test 6: Product specifications
  it("should display product specifications", () => {
    renderProductCard();

    expect(
      screen.getByText("Intel Core i5, 16GB RAM, 512GB SSD")
    ).toBeInTheDocument();
  });

  // Test 7: Product rating
  it("should display product rating", () => {
    renderProductCard();

    expect(screen.getByText("4.5"))
      .toBeInTheDocument();
  });

  // Test 8: Product reviews
  it("should display product reviews", () => {
    renderProductCard();

    expect(screen.getByText("(120 reviews)"))
      .toBeInTheDocument();
  });

  // Test 9: Product price
  it("should display formatted product price", () => {
    renderProductCard();

    expect(screen.getByText("₹80,000"))
      .toBeInTheDocument();
  });

  // Test 10: Original price
  it("should display original product price", () => {
    renderProductCard();

    expect(screen.getByText("₹1,00,000"))
      .toBeInTheDocument();
  });

  // Test 11: Discount calculation
  it("should calculate and display discount percentage", () => {
    renderProductCard();

    expect(screen.getByText("20% OFF"))
      .toBeInTheDocument();
  });

  // Test 12: Product detail links
  it("should navigate to product details", () => {
    renderProductCard();

    const productLinks = screen.getAllByRole("link", {
      name: "HP Pavilion Gaming Laptop",
    });

    expect(productLinks).toHaveLength(2);

    productLinks.forEach((link) => {
      expect(link).toHaveAttribute("href", "/products/1");
    });
  });

  // Test 13: Add to Cart button
  it("should display Add to Cart button", () => {
    renderProductCard();

    expect(
      screen.getByRole("button", { name: /Add to Cart/i })
    ).toBeInTheDocument();
  });

  // Test 14: Add to Cart functionality
  it("should call addToCart when button is clicked", async () => {
    const user = userEvent.setup();

    renderProductCard();

    await user.click(
      screen.getByRole("button", { name: /Add to Cart/i })
    );

    expect(addToCart).toHaveBeenCalledTimes(1);
    expect(addToCart).toHaveBeenCalledWith(mockProduct);
  });

  // Test 15: Wishlist button
  it("should display wishlist button", () => {
    renderProductCard();

    expect(
      screen.getByRole("button", { name: "Toggle wishlist" })
    ).toBeInTheDocument();
  });

  // Test 16: Wishlist functionality
  it("should call toggleWishlist when wishlist button is clicked", async () => {
    const user = userEvent.setup();

    renderProductCard();

    await user.click(
      screen.getByRole("button", { name: "Toggle wishlist" })
    );

    expect(toggleWishlist).toHaveBeenCalledTimes(1);
    expect(toggleWishlist).toHaveBeenCalledWith(mockProduct);
  });

  // Test 17: Active wishlist state
  it("should apply active wishlist class when product is wishlisted", () => {
    isWishlisted.mockReturnValue(true);

    renderProductCard();

    const wishlistButton = screen.getByRole("button", {
      name: "Toggle wishlist",
    });

    expect(wishlistButton).toHaveClass("wish-active");

    expect(
      wishlistButton.querySelector(".bi-heart-fill")
    ).toBeInTheDocument();
  });

  // Test 18: Inactive wishlist state
  it("should display regular heart icon when product is not wishlisted", () => {
    isWishlisted.mockReturnValue(false);

    renderProductCard();

    const wishlistButton = screen.getByRole("button", {
      name: "Toggle wishlist",
    });

    expect(wishlistButton).not.toHaveClass("wish-active");

    expect(
      wishlistButton.querySelector(".bi-heart")
    ).toBeInTheDocument();
  });

  // Test 19: Wishlist status checking
  it("should check wishlist status using product ID", () => {
    renderProductCard();

    expect(isWishlisted).toHaveBeenCalledWith(1);
  });

});

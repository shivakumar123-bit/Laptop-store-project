
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ProductCard from "./ProductCard";
import laptopPlaceholder from "../../assets/laptop-placeholder.svg";

const { mockUseStore, mockNavigate } = vi.hoisted(() => ({
  mockUseStore: vi.fn(),
  mockNavigate: vi.fn(),
}));

vi.mock("../../context/StoreContext", () => ({
  useStore: () => mockUseStore(),
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal();

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const mockProduct = {
  id: 1,
  name: "ASUS TUF Gaming F15",
  brand: "ASUS",
  image: "https://example.com/asus-tuf.jpg",
  price: 74999,
  oldPrice: 89999,
  rating: 4.8,
  reviews: 120,
  badge: "Best Seller",
  stockQuantity: 10,
};

const mockStore = {
  addToCart: vi.fn(),
  toggleWishlist: vi.fn(),
  isWishlisted: vi.fn(),
  toggleCompare: vi.fn(),
};

function LocationDisplay() {
  const location = useLocation();

  return (
    <div data-testid="current-location">
      {location.pathname}
      {location.search}
    </div>
  );
}

function renderProductCard(product = mockProduct, storeOverrides = {}) {
  mockUseStore.mockReturnValue({
    ...mockStore,
    ...storeOverrides,
  });

  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <ProductCard product={product} />
              <LocationDisplay />
            </>
          }
        />
        <Route
          path="/checkout"
          element={<h1>Checkout Page</h1>}
        />
        <Route
          path="/products/:id"
          element={<h1>Product Details Page</h1>}
        />
      </Routes>
    </MemoryRouter>
  );
}

describe("ProductCard Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockStore.addToCart.mockReset();
    mockStore.toggleWishlist.mockReset();
    mockStore.isWishlisted.mockReset();
    mockStore.toggleCompare.mockReset();

    mockNavigate.mockReset();

    mockStore.isWishlisted.mockReturnValue(false);
  });

  // Rendering tests

  it("renders the product card", () => {
    const { container } = renderProductCard();

    expect(container.querySelector(".product-card")).toBeInTheDocument();
  });

  it("renders the product name", () => {
    renderProductCard();

    expect(
      screen.getByText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();
  });

  it("renders the product brand", () => {
    renderProductCard();

    expect(screen.getByText("ASUS")).toBeInTheDocument();
  });

  it("renders the product image", () => {
    renderProductCard();

    const image = screen.getByRole("img", {
      name: "ASUS TUF Gaming F15",
    });

    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute(
      "src",
      "https://example.com/asus-tuf.jpg"
    );
  });

  it("uses Laptop as the image alt text when product name is missing", () => {
    renderProductCard({
      ...mockProduct,
      name: "",
    });

    expect(
      screen.getByRole("img", { name: "Laptop" })
    ).toBeInTheDocument();
  });

  it("renders the product badge when available", () => {
    renderProductCard();

    expect(screen.getByText("Best Seller")).toBeInTheDocument();
  });

  it("does not render a badge when it is missing", () => {
    const { container } = renderProductCard({
      ...mockProduct,
      badge: "",
    });

    expect(
      container.querySelector(".product-card-badge")
    ).not.toBeInTheDocument();
  });

  it("renders the product rating", () => {
    renderProductCard();

    expect(screen.getByText("4.8")).toBeInTheDocument();
  });

  it("renders New when the rating is missing", () => {
    renderProductCard({
      ...mockProduct,
      rating: 0,
    });

    expect(screen.getByText("New")).toBeInTheDocument();
  });

  it("renders the number of reviews", () => {
    renderProductCard();

    expect(screen.getByText("(120 reviews)")).toBeInTheDocument();
  });

  it("renders zero reviews when review count is missing", () => {
    renderProductCard({
      ...mockProduct,
      reviews: undefined,
    });

    expect(screen.getByText("(0 reviews)")).toBeInTheDocument();
  });

  it("renders the formatted product price in Indian currency", () => {
    renderProductCard();

    expect(screen.getByText("₹74,999")).toBeInTheDocument();
  });

  it("renders the old price when it is greater than the current price", () => {
    renderProductCard();

    expect(screen.getByText("₹89,999")).toBeInTheDocument();
  });

  it("does not render the old price when it is lower than the current price", () => {
    const { container } = renderProductCard({
      ...mockProduct,
      oldPrice: 69999,
    });

    expect(
      container.querySelector(".product-card-prices del")
    ).not.toBeInTheDocument();
  });

  it("does not render the old price when both prices are equal", () => {
    const { container } = renderProductCard({
      ...mockProduct,
      oldPrice: 74999,
    });

    expect(
      container.querySelector(".product-card-prices del")
    ).not.toBeInTheDocument();
  });

  it("renders zero when the product price is missing", () => {
    renderProductCard({
      ...mockProduct,
      price: undefined,
    });

    expect(screen.getByText("₹0")).toBeInTheDocument();
  });

  it("uses Laptop as the default brand when brand is missing", () => {
    renderProductCard({
      ...mockProduct,
      brand: "",
    });

    expect(screen.getByText("Laptop")).toBeInTheDocument();
  });

  it("returns null when no product is provided", () => {
    const { container } = renderProductCard(null);

    expect(
      container.querySelector(".product-card")
    ).not.toBeInTheDocument();
  });

  // Product navigation tests

  it("links the product image to its details page", () => {
    const { container } = renderProductCard();

    const imageLink = container.querySelector(
      ".product-card-image-link"
    );

    expect(imageLink).toBeInTheDocument();
    expect(imageLink).toHaveAttribute("href", "/products/1");
  });

  it("links the product title to its details page", () => {
    const { container } = renderProductCard();

    const titleLink = container.querySelector(
      ".product-card-title"
    );

    expect(titleLink).toBeInTheDocument();
    expect(titleLink).toHaveAttribute("href", "/products/1");
    expect(titleLink).toHaveTextContent("ASUS TUF Gaming F15");
  });

  it("renders the View Details link", () => {
    renderProductCard();

    expect(
      screen.getByRole("link", { name: /view details/i })
    ).toHaveAttribute("href", "/products/1");
  });

  it("navigates to the product details page when the title is clicked", () => {
    const { container } = renderProductCard();

    fireEvent.click(
      container.querySelector(".product-card-title")
    );

    expect(
      screen.getByRole("heading", {
        name: "Product Details Page",
      })
    ).toBeInTheDocument();
  });

  it("uses the correct product ID in navigation links", () => {
    const { container } = renderProductCard({
      ...mockProduct,
      id: 25,
    });

    expect(
      container.querySelector(".product-card-image-link")
    ).toHaveAttribute("href", "/products/25");

    expect(
      container.querySelector(".product-card-title")
    ).toHaveAttribute("href", "/products/25");
  });

  // Add to cart tests

  it("renders the Add to Cart button", () => {
    renderProductCard();

    expect(
      screen.getByRole("button", { name: /add to cart/i })
    ).toBeInTheDocument();
  });

  it("adds the product to cart when Add to Cart is clicked", () => {
    renderProductCard();

    fireEvent.click(
      screen.getByRole("button", { name: /add to cart/i })
    );

    expect(mockStore.addToCart).toHaveBeenCalledWith(
      mockProduct,
      1
    );
  });

  it("adds the product to cart only once per click", () => {
    renderProductCard();

    fireEvent.click(
      screen.getByRole("button", { name: /add to cart/i })
    );

    expect(mockStore.addToCart).toHaveBeenCalledTimes(1);
  });

  it("does not add an out-of-stock product to cart", () => {
    renderProductCard({
      ...mockProduct,
      stockQuantity: 0,
    });

    const button = screen.getByRole("button", {
      name: /add to cart/i,
    });

    expect(button).toBeDisabled();

    fireEvent.click(button);

    expect(mockStore.addToCart).not.toHaveBeenCalled();
  });

  // Buy Now tests

  it("renders the Buy Now button", () => {
    renderProductCard();

    expect(
      screen.getByRole("button", { name: /buy now/i })
    ).toBeInTheDocument();
  });

  it("adds the product to cart when Buy Now is clicked", () => {
    renderProductCard();

    fireEvent.click(
      screen.getByRole("button", { name: /buy now/i })
    );

    expect(mockStore.addToCart).toHaveBeenCalledWith(
      mockProduct,
      1
    );
  });

  it("navigates to checkout when Buy Now is clicked", () => {
    renderProductCard();

    fireEvent.click(
      screen.getByRole("button", { name: /buy now/i })
    );

    expect(mockNavigate).toHaveBeenCalledWith("/checkout");
  });

  it("does not navigate to checkout for an out-of-stock product", () => {
    renderProductCard({
      ...mockProduct,
      stockQuantity: 0,
    });

    const button = screen.getByRole("button", {
      name: /unavailable/i,
    });

    expect(button).toBeDisabled();

    fireEvent.click(button);

    expect(mockNavigate).not.toHaveBeenCalled();
    expect(mockStore.addToCart).not.toHaveBeenCalled();
  });

  // Wishlist tests

  it("renders the Add to wishlist button when product is not wishlisted", () => {
    mockStore.isWishlisted.mockReturnValue(false);

    renderProductCard();

    const button = screen.getByRole("button", {
      name: "Add to wishlist",
    });

    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute("aria-pressed", "false");
  });

  it("calls toggleWishlist when wishlist button is clicked", () => {
    renderProductCard();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Add to wishlist",
      })
    );

    expect(mockStore.toggleWishlist).toHaveBeenCalledWith(
      mockProduct
    );
  });

  it("shows Remove from wishlist when product is already wishlisted", () => {
    mockStore.isWishlisted.mockReturnValue(true);

    renderProductCard();

    const button = screen.getByRole("button", {
      name: "Remove from wishlist",
    });

    expect(button).toHaveAttribute("aria-pressed", "true");
  });

  it("renders the filled heart icon when product is wishlisted", () => {
    mockStore.isWishlisted.mockReturnValue(true);

    const { container } = renderProductCard();

    expect(
      container.querySelector(".bi-heart-fill")
    ).toBeInTheDocument();
  });

  it("renders the outline heart icon when product is not wishlisted", () => {
    mockStore.isWishlisted.mockReturnValue(false);

    const { container } = renderProductCard();

    expect(
      container.querySelector(".bi-heart")
    ).toBeInTheDocument();
  });

  it("checks wishlist status using the product ID", () => {
    renderProductCard();

    expect(mockStore.isWishlisted).toHaveBeenCalledWith(
      mockProduct.id
    );
  });

  // Compare tests

  it("renders the compare button", () => {
    renderProductCard();

    expect(
      screen.getByRole("button", { name: "Add to compare" })
    ).toBeInTheDocument();
  });

  it("calls toggleCompare when compare button is clicked", () => {
    renderProductCard();

    fireEvent.click(
      screen.getByRole("button", { name: "Add to compare" })
    );

    expect(mockStore.toggleCompare).toHaveBeenCalledWith(
      mockProduct
    );
  });

  // Image behavior tests

  it("uses the placeholder image when product image is missing", () => {
    renderProductCard({
      ...mockProduct,
      image: "",
    });

    expect(
      screen.getByRole("img", {
        name: "ASUS TUF Gaming F15",
      })
    ).toHaveAttribute("src", laptopPlaceholder);
  });

  it("uses the placeholder image when product image is undefined", () => {
    renderProductCard({
      ...mockProduct,
      image: undefined,
    });

    expect(
      screen.getByRole("img", {
        name: "ASUS TUF Gaming F15",
      })
    ).toHaveAttribute("src", laptopPlaceholder);
  });

  it("replaces a failed product image with the placeholder", () => {
    renderProductCard();

    const image = screen.getByRole("img", {
      name: "ASUS TUF Gaming F15",
    });

    fireEvent.error(image);

    expect(image).toHaveAttribute("src", laptopPlaceholder);
    expect(image.onerror).toBeNull();
  });

  // Stock tests

  it("does not display an out-of-stock message when stock is available", () => {
    renderProductCard();

    expect(
      screen.queryByText("Currently Out of Stock")
    ).not.toBeInTheDocument();
  });

  it("displays an out-of-stock message when stock quantity is zero", () => {
    renderProductCard({
      ...mockProduct,
      stockQuantity: 0,
    });

    expect(
      screen.getByText("Currently Out of Stock")
    ).toBeInTheDocument();
  });

  it("displays an out-of-stock message when stock quantity is negative", () => {
    renderProductCard({
      ...mockProduct,
      stockQuantity: -5,
    });

    expect(
      screen.getByText("Currently Out of Stock")
    ).toBeInTheDocument();
  });

  it("disables Add to Cart when stock quantity is zero", () => {
    renderProductCard({
      ...mockProduct,
      stockQuantity: 0,
    });

    expect(
      screen.getByRole("button", { name: /add to cart/i })
    ).toBeDisabled();
  });

  it("disables Buy Now when stock quantity is zero", () => {
    renderProductCard({
      ...mockProduct,
      stockQuantity: 0,
    });

    expect(
      screen.getByRole("button", { name: /unavailable/i })
    ).toBeDisabled();
  });

  it("does not treat missing stock information as out of stock", () => {
    renderProductCard({
      ...mockProduct,
      stockQuantity: undefined,
    });

    expect(
      screen.getByRole("button", { name: /add to cart/i })
    ).toBeEnabled();

    expect(
      screen.queryByText("Currently Out of Stock")
    ).not.toBeInTheDocument();
  });

  it("does not treat an empty stock quantity as out of stock", () => {
    renderProductCard({
      ...mockProduct,
      stockQuantity: "",
    });

    expect(
      screen.getByRole("button", { name: /add to cart/i })
    ).toBeEnabled();
  });

  it("treats string zero stock quantity as out of stock", () => {
    renderProductCard({
      ...mockProduct,
      stockQuantity: "0",
    });

    expect(
      screen.getByText("Currently Out of Stock")
    ).toBeInTheDocument();
  });

  it("allows adding to cart when stock quantity is positive", () => {
    renderProductCard({
      ...mockProduct,
      stockQuantity: 5,
    });

    fireEvent.click(
      screen.getByRole("button", { name: /add to cart/i })
    );

    expect(mockStore.addToCart).toHaveBeenCalledWith(
      expect.objectContaining({ stockQuantity: 5 }),
      1
    );
  });

  // Accessibility and attributes

  it("sets lazy loading on the product image", () => {
    renderProductCard();

    expect(
      screen.getByRole("img", {
        name: "ASUS TUF Gaming F15",
      })
    ).toHaveAttribute("loading", "lazy");
  });

  it("sets asynchronous decoding on the product image", () => {
    renderProductCard();

    expect(
      screen.getByRole("img", {
        name: "ASUS TUF Gaming F15",
      })
    ).toHaveAttribute("decoding", "async");
  });

  it("renders the compare button title", () => {
    renderProductCard();

    expect(
      screen.getByRole("button", { name: "Add to compare" })
    ).toHaveAttribute("title", "Compare");
  });
});

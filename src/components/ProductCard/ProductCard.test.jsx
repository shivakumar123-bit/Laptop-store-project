
import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from "vitest";

import {
  render,
  screen,
  fireEvent,
  cleanup,
  within,
} from "@testing-library/react";

import { MemoryRouter, useLocation } from "react-router-dom";

import ProductCard from "./ProductCard";
import { useStore } from "../../context/StoreContext";

import laptopPlaceholder from "../../assets/laptop-placeholder.svg";

vi.mock("../../context/StoreContext", () => ({
  useStore: vi.fn(),
}));

const mockAddToCart = vi.fn();
const mockToggleWishlist = vi.fn();
const mockIsWishlisted = vi.fn();
const mockToggleCompare = vi.fn();

const mockProduct = {
  id: 1,
  name: "ASUS TUF Gaming F15",
  brand: "ASUS",
  category: "Gaming",
  price: 74999,
  oldPrice: 89999,
  rating: 4.8,
  reviews: 125,
  badge: "Best Seller",
  image: "https://example.com/laptop.jpg",
  description: "A powerful gaming laptop for everyday performance.",
  specs: {
    display: "15.6-inch Full HD",
    ram: "16GB RAM",
    storage: "512GB SSD",
  },
  stockQuantity: 20,
};

function LocationDisplay() {
  const location = useLocation();

  return (
    <div data-testid="current-location">
      {location.pathname}
    </div>
  );
}

function renderProductCard(product = mockProduct) {
  return render(
    <MemoryRouter initialEntries={["/products"]}>
      <ProductCard product={product} />
      <LocationDisplay />
    </MemoryRouter>
  );
}

describe("ProductCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockIsWishlisted.mockReturnValue(false);

    useStore.mockReturnValue({
      addToCart: mockAddToCart,
      toggleWishlist: mockToggleWishlist,
      isWishlisted: mockIsWishlisted,
      toggleCompare: mockToggleCompare,
    });
  });

  afterEach(() => {
    cleanup();
  });

  describe("component rendering", () => {
    it("should render the product card", () => {
      renderProductCard();

      expect(
        document.querySelector(".product-card")
      ).toBeInTheDocument();
    });

    it("should render the product name", () => {
      renderProductCard();

      expect(
        screen.getByText("ASUS TUF Gaming F15")
      ).toBeInTheDocument();
    });

    it("should render the product brand", () => {
      renderProductCard();

      expect(
        screen.getByText("ASUS")
      ).toBeInTheDocument();
    });

    it("should render the product image", () => {
      renderProductCard();

      const image = screen.getByAltText(
        "ASUS TUF Gaming F15"
      );

      expect(image).toBeInTheDocument();
      expect(image).toHaveAttribute(
        "src",
        "https://example.com/laptop.jpg"
      );
    });

    it("should render the product image with lazy loading", () => {
      renderProductCard();

      expect(
        screen.getByAltText("ASUS TUF Gaming F15")
      ).toHaveAttribute("loading", "lazy");
    });

    it("should render the product image with async decoding", () => {
      renderProductCard();

      expect(
        screen.getByAltText("ASUS TUF Gaming F15")
      ).toHaveAttribute("decoding", "async");
    });

    it("should render the product badge", () => {
      renderProductCard();

      expect(
        screen.getByText("Best Seller")
      ).toBeInTheDocument();
    });

    it("should render the product rating", () => {
      renderProductCard();

      expect(
        screen.getByText("4.8")
      ).toBeInTheDocument();
    });

    it("should render the product review count", () => {
      renderProductCard();

      expect(
        screen.getByText("(125 reviews)")
      ).toBeInTheDocument();
    });

    it("should render the rating accessibility label", () => {
      renderProductCard();

      expect(
        screen.getByLabelText("Rated 4.8 out of 5")
      ).toBeInTheDocument();
    });

    it("should return null when product is missing", () => {
      const { container } = renderProductCard(null);

      expect(
        container.querySelector(".product-card")
      ).toBeNull();
    });

    it("should use Laptop when the product brand is missing", () => {
      const product = {
        ...mockProduct,
        brand: "",
      };

      renderProductCard(product);

      expect(
        screen.getByText("Laptop")
      ).toBeInTheDocument();
    });
  });

  describe("product pricing", () => {
    it("should display the formatted product price", () => {
      renderProductCard();

      expect(
        screen.getByText("₹74,999")
      ).toBeInTheDocument();
    });

    it("should display the original price", () => {
      renderProductCard();

      expect(
        screen.getByText("₹89,999")
      ).toBeInTheDocument();
    });

    it("should display the discount percentage", () => {
      renderProductCard();

      expect(
        screen.getByText("-17%")
      ).toBeInTheDocument();
    });

    it("should display the savings label", () => {
      renderProductCard();

      expect(
        screen.getByText("Save 17%")
      ).toBeInTheDocument();
    });

    it("should not display a discount when old price is lower", () => {
      const product = {
        ...mockProduct,
        oldPrice: 69999,
      };

      renderProductCard(product);

      expect(
        screen.queryByText(/save \d+%/i)
      ).not.toBeInTheDocument();

      expect(
        screen.queryByText(/-\d+%/)
      ).not.toBeInTheDocument();
    });

    it("should not display a discount when old price is missing", () => {
      const product = {
        ...mockProduct,
        oldPrice: undefined,
      };

      renderProductCard(product);

      expect(
        screen.queryByText(/save \d+%/i)
      ).not.toBeInTheDocument();
    });

    it("should display zero price when product price is invalid", () => {
      const product = {
        ...mockProduct,
        price: undefined,
        oldPrice: undefined,
      };

      renderProductCard(product);

      expect(
        screen.getByText("₹0")
      ).toBeInTheDocument();
    });
  });

  describe("product specifications", () => {
    it("should display laptop specifications", () => {
      renderProductCard();

      expect(
        screen.getByText("15.6-inch Full HD")
      ).toBeInTheDocument();

      expect(
        screen.getByText("16GB RAM")
      ).toBeInTheDocument();

      expect(
        screen.getByText("512GB SSD")
      ).toBeInTheDocument();
    });

    it("should render the specifications container", () => {
      renderProductCard();

      expect(
        screen.getByLabelText("Laptop specifications")
      ).toBeInTheDocument();
    });

    it("should display only three specifications", () => {
      const product = {
        ...mockProduct,
        specs: {
          display: "15.6-inch Full HD",
          ram: "16GB RAM",
          storage: "512GB SSD",
          graphics: "RTX 4060",
          processor: "Intel Core i7",
        },
      };

      renderProductCard(product);

      const specifications = screen.getByLabelText(
        "Laptop specifications"
      );

      expect(
        specifications.querySelectorAll("span")
      ).toHaveLength(3);
    });

    it("should not render specifications when none are available", () => {
      const product = {
        ...mockProduct,
        specs: {},
      };

      renderProductCard(product);

      expect(
        screen.queryByLabelText("Laptop specifications")
      ).not.toBeInTheDocument();
    });

    it("should support displaySize as a display specification", () => {
      const product = {
        ...mockProduct,
        specs: {
          displaySize: "14-inch Display",
          ram: "8GB RAM",
          storage: "256GB SSD",
        },
      };

      renderProductCard(product);

      expect(
        screen.getByText("14-inch Display")
      ).toBeInTheDocument();
    });
  });

  describe("stock availability", () => {
    it("should display In Stock when stock is greater than five", () => {
      renderProductCard();

      expect(
        screen.getByText("In Stock")
      ).toBeInTheDocument();
    });

    it("should display Only a few left when stock is five or less", () => {
      const product = {
        ...mockProduct,
        stockQuantity: 5,
      };

      renderProductCard(product);

      expect(
        screen.getByText("Only a few left")
      ).toBeInTheDocument();
    });

    it("should display Out of Stock when stock is zero", () => {
      const product = {
        ...mockProduct,
        stockQuantity: 0,
      };

      renderProductCard(product);

      expect(
        screen.getByText("Out of Stock")
      ).toBeInTheDocument();

      expect(
        screen.getByText("Currently Out of Stock")
      ).toBeInTheDocument();
    });

    it("should disable Add to Cart when product is out of stock", () => {
      const product = {
        ...mockProduct,
        stockQuantity: 0,
      };

      renderProductCard(product);

      expect(
        screen.getByRole("button", {
          name: /add to cart/i,
        })
      ).toBeDisabled();
    });

    it("should disable Buy Now when product is out of stock", () => {
      const product = {
        ...mockProduct,
        stockQuantity: 0,
      };

      renderProductCard(product);

      expect(
        screen.getByRole("button", {
          name: /unavailable/i,
        })
      ).toBeDisabled();
    });

    it("should not display stock information when stock quantity is missing", () => {
      const product = {
        ...mockProduct,
        stockQuantity: undefined,
      };

      renderProductCard(product);

      expect(
        screen.queryByText("In Stock")
      ).not.toBeInTheDocument();

      expect(
        screen.queryByText("Out of Stock")
      ).not.toBeInTheDocument();
    });
  });

  describe("cart functionality", () => {
    it("should render the Add to Cart button", () => {
      renderProductCard();

      expect(
        screen.getByRole("button", {
          name: /add to cart/i,
        })
      ).toBeInTheDocument();
    });

    it("should add the product to cart", () => {
      renderProductCard();

      fireEvent.click(
        screen.getByRole("button", {
          name: /add to cart/i,
        })
      );

      expect(mockAddToCart).toHaveBeenCalledWith(
        mockProduct,
        1
      );
    });

    it("should not add an out-of-stock product to cart", () => {
      const product = {
        ...mockProduct,
        stockQuantity: 0,
      };

      renderProductCard(product);

      fireEvent.click(
        screen.getByRole("button", {
          name: /add to cart/i,
        })
      );

      expect(mockAddToCart).not.toHaveBeenCalled();
    });

    it("should render the Buy Now button", () => {
      renderProductCard();

      expect(
        screen.getByRole("button", {
          name: /buy now/i,
        })
      ).toBeInTheDocument();
    });

    it("should add the product to cart when Buy Now is clicked", () => {
      renderProductCard();

      fireEvent.click(
        screen.getByRole("button", {
          name: /buy now/i,
        })
      );

      expect(mockAddToCart).toHaveBeenCalledWith(
        mockProduct,
        1
      );
    });

    it("should navigate to checkout after clicking Buy Now", () => {
      renderProductCard();

      fireEvent.click(
        screen.getByRole("button", {
          name: /buy now/i,
        })
      );

      expect(
        screen.getByTestId("current-location")
      ).toHaveTextContent("/checkout");
    });

    it("should not navigate to checkout when product is out of stock", () => {
      const product = {
        ...mockProduct,
        stockQuantity: 0,
      };

      renderProductCard(product);

      fireEvent.click(
        screen.getByRole("button", {
          name: /unavailable/i,
        })
      );

      expect(
        screen.getByTestId("current-location")
      ).toHaveTextContent("/products");

      expect(mockAddToCart).not.toHaveBeenCalled();
    });
  });

  describe("wishlist functionality", () => {
    it("should render the Add to wishlist button", () => {
      renderProductCard();

      expect(
        screen.getByRole("button", {
          name: "Add to wishlist",
        })
      ).toBeInTheDocument();
    });

    it("should add the product to wishlist", () => {
      renderProductCard();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Add to wishlist",
        })
      );

      expect(mockToggleWishlist).toHaveBeenCalledWith(
        mockProduct
      );
    });

    it("should show Remove from wishlist when product is wishlisted", () => {
      mockIsWishlisted.mockReturnValue(true);

      renderProductCard();

      expect(
        screen.getByRole("button", {
          name: "Remove from wishlist",
        })
      ).toBeInTheDocument();
    });

    it("should set aria-pressed when product is wishlisted", () => {
      mockIsWishlisted.mockReturnValue(true);

      renderProductCard();

      expect(
        screen.getByRole("button", {
          name: "Remove from wishlist",
        })
      ).toHaveAttribute("aria-pressed", "true");
    });

    it("should check wishlist status using the product id", () => {
      renderProductCard();

      expect(mockIsWishlisted).toHaveBeenCalledWith(
        mockProduct.id
      );
    });
  });

  describe("compare functionality", () => {
    it("should render the compare button", () => {
      renderProductCard();

      expect(
        screen.getByRole("button", {
          name: "Add to compare",
        })
      ).toBeInTheDocument();
    });

    it("should add the product to comparison when clicked", () => {
      renderProductCard();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Add to compare",
        })
      );

      expect(mockToggleCompare).toHaveBeenCalledWith(
        mockProduct
      );
    });
  });

  describe("product navigation", () => {
    it("should link the product image to its details page", () => {
      renderProductCard();

      const imageLink = screen
        .getByAltText("ASUS TUF Gaming F15")
        .closest("a");

      expect(imageLink).toHaveAttribute(
        "href",
        "/products/1"
      );
    });

    it("should link the product title to its details page", () => {
      renderProductCard();

      const titleLink = document.querySelector(
        ".product-card-title"
      );

      expect(titleLink).toBeInTheDocument();
      expect(titleLink).toHaveTextContent(
        "ASUS TUF Gaming F15"
      );

      expect(titleLink).toHaveAttribute(
        "href",
        "/products/1"
      );
    });
  });

  describe("quick view functionality", () => {
    it("should render the Quick View button", () => {
      renderProductCard();

      expect(
        screen.getByRole("button", {
          name: /quick view/i,
        })
      ).toBeInTheDocument();
    });

    it("should open the quick view modal", () => {
      renderProductCard();

      fireEvent.click(
        screen.getByRole("button", {
          name: /quick view/i,
        })
      );

      expect(
        screen.getByRole("dialog")
      ).toBeInTheDocument();
    });

    it("should display the product name in quick view", () => {
      renderProductCard();

      fireEvent.click(
        screen.getByRole("button", {
          name: /quick view/i,
        })
      );

      expect(
        screen.getByRole("heading", {
          name: "ASUS TUF Gaming F15",
        })
      ).toBeInTheDocument();
    });

    it("should display the product description in quick view", () => {
      renderProductCard();

      fireEvent.click(
        screen.getByRole("button", {
          name: /quick view/i,
        })
      );

      expect(
        screen.getByText(
          "A powerful gaming laptop for everyday performance."
        )
      ).toBeInTheDocument();
    });

    it("should display product specifications in quick view", () => {
      renderProductCard();

      fireEvent.click(
        screen.getByRole("button", {
          name: /quick view/i,
        })
      );

      const dialog = screen.getByRole("dialog");

      expect(
        within(dialog).getByText("16GB RAM")
      ).toBeInTheDocument();

      expect(
        within(dialog).getByText("512GB SSD")
      ).toBeInTheDocument();
    });

    it("should close quick view when close button is clicked", () => {
      renderProductCard();

      fireEvent.click(
        screen.getByRole("button", {
          name: /quick view/i,
        })
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Close quick view",
        })
      );

      expect(
        screen.queryByRole("dialog")
      ).not.toBeInTheDocument();
    });

    it("should close quick view when backdrop is clicked", () => {
      renderProductCard();

      fireEvent.click(
        screen.getByRole("button", {
          name: /quick view/i,
        })
      );

      const backdrop = document.querySelector(
        ".product-quick-view-backdrop"
      );

      fireEvent.mouseDown(backdrop);

      expect(
        screen.queryByRole("dialog")
      ).not.toBeInTheDocument();
    });

    it("should not close quick view when modal content is clicked", () => {
      renderProductCard();

      fireEvent.click(
        screen.getByRole("button", {
          name: /quick view/i,
        })
      );

      const dialog = screen.getByRole("dialog");

      fireEvent.mouseDown(dialog);

      expect(
        screen.getByRole("dialog")
      ).toBeInTheDocument();
    });

    it("should add the product to cart from quick view", () => {
      renderProductCard();

      fireEvent.click(
        screen.getByRole("button", {
          name: /quick view/i,
        })
      );

      const dialog = screen.getByRole("dialog");

      fireEvent.click(
        within(dialog).getByRole("button", {
          name: /add to cart/i,
        })
      );

      expect(mockAddToCart).toHaveBeenCalledWith(
        mockProduct,
        1
      );
    });

    it("should disable quick view Add to Cart when product is out of stock", () => {
      const product = {
        ...mockProduct,
        stockQuantity: 0,
      };

      renderProductCard(product);

      fireEvent.click(
        screen.getByRole("button", {
          name: /quick view/i,
        })
      );

      const dialog = screen.getByRole("dialog");

      expect(
        within(dialog).getByRole("button", {
          name: /add to cart/i,
        })
      ).toBeDisabled();
    });

    it("should display fallback description when description is missing", () => {
      const product = {
        ...mockProduct,
        description: "",
      };

      renderProductCard(product);

      fireEvent.click(
        screen.getByRole("button", {
          name: /quick view/i,
        })
      );

      expect(
        screen.getByText(
          "Explore the details and specifications of this laptop."
        )
      ).toBeInTheDocument();
    });
  });

  describe("image fallback", () => {
    it("should use the placeholder when product image is missing", () => {
      const product = {
        ...mockProduct,
        image: "",
      };

      renderProductCard(product);

      const image = screen.getByAltText(
        "ASUS TUF Gaming F15"
      );

      expect(image).toHaveAttribute(
        "src",
        laptopPlaceholder
      );
    });

    it("should replace a broken product image with the placeholder", () => {
      renderProductCard();

      const image = screen.getByAltText(
        "ASUS TUF Gaming F15"
      );

      fireEvent.error(image);

      expect(image).toHaveAttribute(
        "src",
        laptopPlaceholder
      );
    });
  });
});

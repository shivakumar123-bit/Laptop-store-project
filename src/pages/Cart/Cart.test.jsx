
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Cart from "./Cart";

const { mockUseStore } = vi.hoisted(() => ({
  mockUseStore: vi.fn(),
}));

vi.mock("../../context/StoreContext", () => ({
  useStore: mockUseStore,
}));

const mockAddToCart = vi.fn();
const mockRemoveFromCart = vi.fn();
const mockUpdateQuantity = vi.fn();
const mockClearCart = vi.fn();
const mockToggleWishlist = vi.fn();
const mockSetMessage = vi.fn();

const sampleProduct = {
  id: 1,
  name: "ASUS TUF Gaming F15",
  brand: "ASUS",
  category: "Gaming",
  price: 74999,
  image: "https://example.com/asus.jpg",
  quantity: 2,
  stockQuantity: 10,
};

const secondProduct = {
  id: 2,
  name: "HP Pavilion 15",
  brand: "HP",
  category: "Student",
  price: 39999,
  image: "https://example.com/hp.jpg",
  quantity: 1,
  stockQuantity: 15,
};

function createStore(overrides = {}) {
  return {
    cart: [],
    wishlist: [],
    addToCart: mockAddToCart,
    removeFromCart: mockRemoveFromCart,
    updateQuantity: mockUpdateQuantity,
    clearCart: mockClearCart,
    toggleWishlist: mockToggleWishlist,
    setMessage: mockSetMessage,
    ...overrides,
  };
}

function renderCart(storeOverrides = {}) {
  mockUseStore.mockReturnValue(createStore(storeOverrides));

  return render(
    <MemoryRouter>
      <Cart />
    </MemoryRouter>
  );
}

function renderCartWithItems(items = [sampleProduct], wishlist = []) {
  return renderCart({
    cart: items,
    wishlist,
  });
}

function getQuantityIncreaseButton(productName) {
  return screen.getByRole("button", {
    name: `Increase quantity of ${productName}`,
  });
}

function getQuantityDecreaseButton(productName) {
  return screen.getByRole("button", {
    name: `Decrease quantity of ${productName}`,
  });
}

beforeEach(() => {
  cleanup();
  vi.clearAllMocks();
  mockUseStore.mockReset();
});

describe("Cart", () => {
  describe("Empty cart rendering", () => {
    it("renders the empty cart page when cart is empty", () => {
      renderCart();

      expect(
        screen.getByRole("heading", {
          name: "Your Cart Is Empty",
        })
      ).toBeInTheDocument();
    });

    it("renders the empty cart description", () => {
      renderCart();

      expect(
        screen.getByText(/you haven't added any laptops/i)
      ).toBeInTheDocument();
    });

    it("renders the Explore Laptops link", () => {
      renderCart();

      expect(
        screen.getByRole("link", {
          name: /explore laptops/i,
        })
      ).toHaveAttribute("href", "/products");
    });

    it("does not render the order summary when cart is empty", () => {
      renderCart();

      expect(
        screen.queryByRole("heading", {
          name: "Order Summary",
        })
      ).not.toBeInTheDocument();
    });

    it("does not render the checkout link when cart is empty", () => {
      renderCart();

      expect(
        screen.queryByRole("link", {
          name: /proceed to checkout/i,
        })
      ).not.toBeInTheDocument();
    });

    it("handles a null cart safely", () => {
      renderCart({ cart: null });

      expect(
        screen.getByRole("heading", {
          name: "Your Cart Is Empty",
        })
      ).toBeInTheDocument();
    });

    it("handles an undefined cart safely", () => {
      renderCart({ cart: undefined });

      expect(
        screen.getByRole("heading", {
          name: "Your Cart Is Empty",
        })
      ).toBeInTheDocument();
    });
  });

  describe("Cart page rendering", () => {
    it("renders the shopping cart heading", () => {
      renderCartWithItems();

      expect(
        screen.getByRole("heading", {
          name: "Shopping Cart",
        })
      ).toBeInTheDocument();
    });

    it("renders the shopping bag eyebrow", () => {
      renderCartWithItems();

      expect(
        screen.getByText("YOUR SHOPPING BAG")
      ).toBeInTheDocument();
    });

    it("renders the cart item count", () => {
      renderCartWithItems();

      expect(
        screen.getByRole("heading", {
          name: "Cart Items (1)",
        })
      ).toBeInTheDocument();
    });

    it("renders the product name", () => {
      renderCartWithItems();

      expect(
        screen.getByText(sampleProduct.name)
      ).toBeInTheDocument();
    });

    it("renders the product brand", () => {
      renderCartWithItems();

      expect(screen.getByText("ASUS")).toBeInTheDocument();
    });

    it("renders the product category", () => {
      renderCartWithItems();

      expect(screen.getByText("Gaming")).toBeInTheDocument();
    });

    it("renders the product price", () => {
      renderCartWithItems();

      expect(
        screen.getByText("₹74,999")
      ).toBeInTheDocument();
    });

    it("renders the product image", () => {
      renderCartWithItems();

      const image = screen.getByRole("img", {
        name: sampleProduct.name,
      });

      expect(image).toHaveAttribute("src", sampleProduct.image);
    });

    it("uses the fallback image when product image is missing", () => {
      const product = {
        ...sampleProduct,
        image: "",
      };

      renderCartWithItems([product]);

      expect(
        screen.getByRole("img", {
          name: product.name,
        })
      ).toHaveAttribute(
        "src",
        "https://placehold.co/300x250?text=Laptop"
      );
    });

    it("renders the product details link", () => {
      renderCartWithItems();

      const links = screen.getAllByRole("link", {
        name: sampleProduct.name,
      });

      expect(links.length).toBeGreaterThan(0);

      links.forEach((link) => {
        expect(link).toHaveAttribute("href", "/products/1");
      });
    });

    it("renders the Continue Shopping links", () => {
      renderCartWithItems();

      const links = screen.getAllByRole("link", {
        name: /continue shopping/i,
      });

      expect(links.length).toBeGreaterThan(0);

      links.forEach((link) => {
        expect(link).toHaveAttribute("href", "/products");
      });
    });

    it("renders the Clear Cart button", () => {
      renderCartWithItems();

      expect(
        screen.getByRole("button", {
          name: /clear cart/i,
        })
      ).toBeInTheDocument();
    });

    it("renders the order summary", () => {
      renderCartWithItems();

      expect(
        screen.getByRole("heading", {
          name: "Order Summary",
        })
      ).toBeInTheDocument();
    });
  });

  describe("Multiple cart items", () => {
    it("renders multiple products", () => {
      renderCartWithItems([sampleProduct, secondProduct]);

      expect(
        screen.getByText(sampleProduct.name)
      ).toBeInTheDocument();

      expect(
        screen.getByText(secondProduct.name)
      ).toBeInTheDocument();
    });

    it("displays the correct number of cart products", () => {
      renderCartWithItems([sampleProduct, secondProduct]);

      expect(
        screen.getByRole("heading", {
          name: "Cart Items (2)",
        })
      ).toBeInTheDocument();
    });

    it("calculates the total number of units", () => {
      renderCartWithItems([sampleProduct, secondProduct]);

      expect(
        screen.getByText("You have 3 items in your cart.")
      ).toBeInTheDocument();
    });

    it("uses singular item text when there is one unit", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          quantity: 1,
        },
      ]);

      expect(
        screen.getByText("You have 1 item in your cart.")
      ).toBeInTheDocument();
    });

    it("renders each product quantity", () => {
      renderCartWithItems([sampleProduct, secondProduct]);

      const productCards = document.querySelectorAll(".cart-item");

      expect(productCards).toHaveLength(2);
      expect(productCards[0]).toHaveTextContent("2");
      expect(productCards[1]).toHaveTextContent("1");
    });
  });

  describe("Stock information", () => {
    it("shows In Stock for products with sufficient stock", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          stockQuantity: 10,
        },
      ]);

      expect(screen.getByText("In Stock")).toBeInTheDocument();
    });

    it("shows low stock information when stock is five", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          stockQuantity: 5,
        },
      ]);

      expect(screen.getByText("Only 5 left")).toBeInTheDocument();
    });

    it("shows low stock information when stock is one", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          stockQuantity: 1,
        },
      ]);

      expect(screen.getByText("Only 1 left")).toBeInTheDocument();
    });

    it("shows Out of Stock when stock is zero", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          stockQuantity: 0,
        },
      ]);

      expect(screen.getByText("Out of Stock")).toBeInTheDocument();
    });

    it("uses the default stock quantity when stock is missing", () => {
      const product = { ...sampleProduct };
      delete product.stockQuantity;

      renderCartWithItems([product]);

      expect(screen.getByText("In Stock")).toBeInTheDocument();
    });

    it("shows a stock alert when a product is out of stock", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          stockQuantity: 0,
        },
      ]);

      expect(screen.getByRole("alert")).toHaveTextContent(
        /review the stock warnings/i
      );
    });

    it("shows a stock alert when cart quantity exceeds available stock", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          quantity: 8,
          stockQuantity: 5,
        },
      ]);

      expect(screen.getByRole("alert")).toBeInTheDocument();
    });

    it("shows a warning for an out-of-stock product", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          stockQuantity: 0,
        },
      ]);

      expect(
        screen.getByText(/this product is unavailable/i)
      ).toBeInTheDocument();
    });

    it("shows a warning when quantity exceeds stock", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          quantity: 7,
          stockQuantity: 5,
        },
      ]);

      expect(
        screen.getByText(/only 5 unit\(s\) are currently available/i)
      ).toBeInTheDocument();
    });

    it("does not show a stock alert when all products have sufficient stock", () => {
      renderCartWithItems([sampleProduct, secondProduct]);

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  describe("Quantity controls", () => {
    it("renders the increase quantity button", () => {
      renderCartWithItems();

      expect(
        getQuantityIncreaseButton(sampleProduct.name)
      ).toBeInTheDocument();
    });

    it("renders the decrease quantity button", () => {
      renderCartWithItems();

      expect(
        getQuantityDecreaseButton(sampleProduct.name)
      ).toBeInTheDocument();
    });

    it("calls updateQuantity when increasing quantity", () => {
      renderCartWithItems();

      fireEvent.click(
        getQuantityIncreaseButton(sampleProduct.name)
      );

      expect(mockUpdateQuantity).toHaveBeenCalledWith(1, 3);
    });

    it("calls updateQuantity when decreasing quantity", () => {
      renderCartWithItems();

      fireEvent.click(
        getQuantityDecreaseButton(sampleProduct.name)
      );

      expect(mockUpdateQuantity).toHaveBeenCalledWith(1, 1);
    });

    it("does not allow decreasing quantity below one", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          quantity: 1,
        },
      ]);

      expect(
        getQuantityDecreaseButton(sampleProduct.name)
      ).toBeDisabled();
    });

    it("disables increasing quantity when maximum stock is reached", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          quantity: 5,
          stockQuantity: 5,
        },
      ]);

      expect(
        getQuantityIncreaseButton(sampleProduct.name)
      ).toBeDisabled();
    });

    it("disables increasing quantity for an out-of-stock product", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          quantity: 1,
          stockQuantity: 0,
        },
      ]);

      expect(
        getQuantityIncreaseButton(sampleProduct.name)
      ).toBeDisabled();
    });

    it("does not allow increasing quantity above ten", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          quantity: 10,
          stockQuantity: 20,
        },
      ]);

      expect(
        getQuantityIncreaseButton(sampleProduct.name)
      ).toBeDisabled();
    });

    it("limits the requested quantity to available stock", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          quantity: 4,
          stockQuantity: 5,
        },
      ]);

      fireEvent.click(
        getQuantityIncreaseButton(sampleProduct.name)
      );

      expect(mockUpdateQuantity).toHaveBeenCalledWith(1, 5);
    });

    it("does not update quantity when the product is out of stock", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          stockQuantity: 0,
        },
      ]);

      fireEvent.click(
        getQuantityDecreaseButton(sampleProduct.name)
      );

      expect(mockUpdateQuantity).not.toHaveBeenCalled();
    });

    it("shows an out-of-stock message when quantity is changed for an unavailable product", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          stockQuantity: 0,
        },
      ]);

      fireEvent.click(
        getQuantityDecreaseButton(sampleProduct.name)
      );

      expect(mockSetMessage).toHaveBeenCalledWith(
        "This laptop is currently out of stock"
      );
    });
  });

  describe("Remove from cart", () => {
    it("renders the Remove button", () => {
      renderCartWithItems();

      expect(
        screen.getByRole("button", {
          name: /remove/i,
        })
      ).toBeInTheDocument();
    });

    it("calls removeFromCart with the correct product ID", () => {
      renderCartWithItems();

      fireEvent.click(
        screen.getByRole("button", {
          name: /remove/i,
        })
      );

      expect(mockRemoveFromCart).toHaveBeenCalledWith(1);
    });

    it("does not call updateQuantity when removing an item", () => {
      renderCartWithItems();

      fireEvent.click(
        screen.getByRole("button", {
          name: /remove/i,
        })
      );

      expect(mockUpdateQuantity).not.toHaveBeenCalled();
    });
  });

  describe("Save for Later", () => {
    it("renders the Save for Later button", () => {
      renderCartWithItems();

      expect(
        screen.getByRole("button", {
          name: /save for later/i,
        })
      ).toBeInTheDocument();
    });

    it("adds the product to wishlist when it is not already saved", () => {
      renderCartWithItems();

      fireEvent.click(
        screen.getByRole("button", {
          name: /save for later/i,
        })
      );

      expect(mockToggleWishlist).toHaveBeenCalledWith(sampleProduct);
    });

    it("removes the product from cart after saving for later", () => {
      renderCartWithItems();

      fireEvent.click(
        screen.getByRole("button", {
          name: /save for later/i,
        })
      );

      expect(mockRemoveFromCart).toHaveBeenCalledWith(1);
    });

    it("shows a saved to wishlist message", () => {
      renderCartWithItems();

      fireEvent.click(
        screen.getByRole("button", {
          name: /save for later/i,
        })
      );

      expect(mockSetMessage).toHaveBeenCalledWith(
        "ASUS TUF Gaming F15 saved to your Wishlist"
      );
    });

    it("does not add the product again if it is already in wishlist", () => {
      renderCartWithItems(
        [sampleProduct],
        [sampleProduct]
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: /save for later/i,
        })
      );

      expect(mockToggleWishlist).not.toHaveBeenCalled();
      expect(mockRemoveFromCart).toHaveBeenCalledWith(1);
    });

    it("handles an empty wishlist", () => {
      renderCartWithItems([sampleProduct], []);

      fireEvent.click(
        screen.getByRole("button", {
          name: /save for later/i,
        })
      );

      expect(mockToggleWishlist).toHaveBeenCalledWith(sampleProduct);
    });
  });

  describe("Clear cart", () => {
    it("calls clearCart when Clear Cart is clicked", () => {
      renderCartWithItems();

      fireEvent.click(
        screen.getByRole("button", {
          name: /clear cart/i,
        })
      );

      expect(mockClearCart).toHaveBeenCalledTimes(1);
    });

    it("shows a cart cleared message", () => {
      renderCartWithItems();

      fireEvent.click(
        screen.getByRole("button", {
          name: /clear cart/i,
        })
      );

      expect(mockSetMessage).toHaveBeenCalledWith(
        "Your cart has been cleared"
      );
    });
  });

  describe("Delivery progress", () => {
    it("renders the delivery progress section", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          price: 10000,
          quantity: 1,
        },
      ]);

      const deliveryMessage = document.querySelector(
        ".cart-delivery-message"
      );

      expect(deliveryMessage).toBeInTheDocument();
      expect(deliveryMessage).toHaveTextContent(
        /₹40,000 more to get free delivery/i
      );
    });

    it("shows the remaining amount for free delivery", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          price: 30000,
          quantity: 1,
        },
      ]);

      const deliveryMessage = document.querySelector(
        ".cart-delivery-message"
      );

      expect(deliveryMessage).toHaveTextContent(/₹20,000/i);
    });

    it("shows free delivery when subtotal reaches 50000", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          price: 50000,
          quantity: 1,
        },
      ]);

      expect(
        screen.getByText(/you unlocked free delivery/i)
      ).toBeInTheDocument();
    });

    it("shows free delivery when subtotal exceeds 50000", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          price: 60000,
          quantity: 1,
        },
      ]);

      expect(
        screen.getByText(/you unlocked free delivery/i)
      ).toBeInTheDocument();
    });

    it("updates the progress bar width", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          price: 25000,
          quantity: 1,
        },
      ]);

      expect(
        document.querySelector(".cart-progress-fill")
      ).toHaveStyle({ width: "50%" });
    });

    it("caps delivery progress at 100 percent", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          price: 75000,
          quantity: 1,
        },
      ]);

      expect(
        document.querySelector(".cart-progress-fill")
      ).toHaveStyle({ width: "100%" });
    });
  });

  describe("Order summary calculations", () => {
    it("calculates subtotal correctly", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          price: 10000,
          quantity: 2,
        },
      ]);

      const summary = document.querySelector(".cart-summary");

      expect(
        within(summary).getByText("₹20,000")
      ).toBeInTheDocument();
    });

    it("calculates subtotal for multiple products", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          price: 10000,
          quantity: 2,
        },
        {
          ...secondProduct,
          price: 5000,
          quantity: 1,
        },
      ]);

      const summary = document.querySelector(".cart-summary");

      expect(
        within(summary).getByText("₹25,000")
      ).toBeInTheDocument();
    });

    it("applies no discount below 50000", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          price: 20000,
          quantity: 1,
        },
      ]);

      const summary = document.querySelector(".cart-summary");

      expect(
        within(summary).getByText("-₹0")
      ).toBeInTheDocument();
    });

    it("applies a five percent discount at 50000", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          price: 50000,
          quantity: 1,
        },
      ]);

      const summary = document.querySelector(".cart-summary");

      expect(
        within(summary).getByText("-₹2,500")
      ).toBeInTheDocument();
    });

    it("calculates delivery charges below 50000", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          price: 20000,
          quantity: 1,
        },
      ]);

      const summary = document.querySelector(".cart-summary");

      expect(
        within(summary).getByText("₹499")
      ).toBeInTheDocument();
    });

    it("provides free delivery at 50000", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          price: 50000,
          quantity: 1,
        },
      ]);

      const summary = document.querySelector(".cart-summary");

      expect(
        within(summary).getByText("FREE")
      ).toBeInTheDocument();
    });

    it("calculates grand total below the free delivery limit", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          price: 20000,
          quantity: 1,
        },
      ]);

      const summary = document.querySelector(".cart-summary");

      expect(
        within(summary).getByText("₹20,499")
      ).toBeInTheDocument();
    });

    it("calculates grand total after discount and free delivery", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          price: 50000,
          quantity: 1,
        },
      ]);

      const summary = document.querySelector(".cart-summary");

      expect(
        within(summary).getByText("₹47,500")
      ).toBeInTheDocument();
    });

    it("shows the discount savings note when discount applies", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          price: 50000,
          quantity: 1,
        },
      ]);

      expect(
        screen.getByText(/you saved ₹2,500 on this order/i)
      ).toBeInTheDocument();
    });

    it("does not show the discount savings note below the limit", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          price: 20000,
          quantity: 1,
        },
      ]);

      expect(
        screen.queryByText(/you saved/i)
      ).not.toBeInTheDocument();
    });

    it("renders the tax note", () => {
      renderCartWithItems();

      expect(
        screen.getByText(/final charges and delivery details/i)
      ).toBeInTheDocument();
    });
  });

  describe("Checkout behavior", () => {
    it("renders the Proceed to Checkout link when stock is valid", () => {
      renderCartWithItems();

      expect(
        screen.getByRole("link", {
          name: /proceed to checkout/i,
        })
      ).toHaveAttribute("href", "/checkout");
    });

    it("does not show the stock issue button when stock is valid", () => {
      renderCartWithItems();

      expect(
        screen.queryByRole("button", {
          name: /resolve stock issues/i,
        })
      ).not.toBeInTheDocument();
    });

    it("disables checkout when product is out of stock", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          stockQuantity: 0,
        },
      ]);

      expect(
        screen.getByRole("button", {
          name: /resolve stock issues to continue/i,
        })
      ).toBeDisabled();
    });

    it("disables checkout when quantity exceeds available stock", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          quantity: 8,
          stockQuantity: 5,
        },
      ]);

      expect(
        screen.getByRole("button", {
          name: /resolve stock issues to continue/i,
        })
      ).toBeDisabled();
    });

    it("does not render checkout link when stock issues exist", () => {
      renderCartWithItems([
        {
          ...sampleProduct,
          stockQuantity: 0,
        },
      ]);

      expect(
        screen.queryByRole("link", {
          name: /proceed to checkout/i,
        })
      ).not.toBeInTheDocument();
    });

    it("renders the secure checkout information", () => {
      renderCartWithItems();

      expect(
        screen.getByText("Secure checkout experience")
      ).toBeInTheDocument();
    });

    it("renders the payment options section", () => {
      renderCartWithItems();

      expect(
        screen.getByText("Payment options")
      ).toBeInTheDocument();
    });
  });

  describe("Optional StoreContext functions", () => {
    it("does not crash when optional store functions are missing", () => {
      renderCart({
        cart: [sampleProduct],
        wishlist: [],
        removeFromCart: undefined,
        updateQuantity: undefined,
        clearCart: undefined,
        toggleWishlist: undefined,
        setMessage: undefined,
      });

      expect(
        screen.getByRole("heading", {
          name: "Shopping Cart",
        })
      ).toBeInTheDocument();
    });

    it("does not crash when wishlist is null", () => {
      renderCart({
        cart: [sampleProduct],
        wishlist: null,
      });

      expect(
        screen.getByText(sampleProduct.name)
      ).toBeInTheDocument();
    });

    it("does not crash when wishlist is undefined", () => {
      renderCart({
        cart: [sampleProduct],
        wishlist: undefined,
      });

      expect(
        screen.getByText(sampleProduct.name)
      ).toBeInTheDocument();
    });
  });
});


import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import "@testing-library/jest-dom";
import { StoreProvider, useStore } from "./StoreContext";

// Sample products
const product1 = {
  id: 1,
  name: "HP Pavilion Gaming Laptop",
  brand: "HP",
  price: 80000,
};

const product2 = {
  id: 2,
  name: "Dell Inspiron Laptop",
  brand: "Dell",
  price: 65000,
};

// Component to test StoreContext
function TestComponent() {
  const {
    cart,
    wishlist,
    cartCount,
    addToCart,
    toggleWishlist,
    isWishlisted,
    message,
    setMessage,
  } = useStore();

  return (
    <div>
      <p data-testid="cart-count">{cartCount}</p>
      <p data-testid="cart-items">{cart.length}</p>
      <p data-testid="wishlist-items">{wishlist.length}</p>
      <p data-testid="message">{message}</p>

      <p data-testid="wishlisted">
        {isWishlisted(product1.id) ? "Yes" : "No"}
      </p>

      <button onClick={() => addToCart(product1)}>
        Add Product 1
      </button>

      <button onClick={() => addToCart(product2)}>
        Add Product 2
      </button>

      <button onClick={() => toggleWishlist(product1)}>
        Toggle Wishlist
      </button>

      <button onClick={() => setMessage("Test message")}>
        Set Message
      </button>
    </div>
  );
}

function renderStore() {
  return render(
    <StoreProvider>
      <TestComponent />
    </StoreProvider>
  );
}

describe("StoreContext Tests", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  // 1
  it("should render StoreProvider successfully", () => {
    renderStore();
    expect(screen.getByTestId("cart-count")).toBeInTheDocument();
  });

  // 2
  it("should initialize cart as empty", () => {
    renderStore();
    expect(screen.getByTestId("cart-items")).toHaveTextContent("0");
  });

  // 3
  it("should initialize wishlist as empty", () => {
    renderStore();
    expect(screen.getByTestId("wishlist-items")).toHaveTextContent("0");
  });

  // 4
  it("should initialize cart count as zero", () => {
    renderStore();
    expect(screen.getByTestId("cart-count")).toHaveTextContent("0");
  });

  // 5
  it("should add a product to cart", () => {
    renderStore();

    act(() => {
      screen.getByText("Add Product 1").click();
    });

    expect(screen.getByTestId("cart-items")).toHaveTextContent("1");
  });

  // 6
  it("should set product quantity to one when first added", () => {
    renderStore();

    act(() => {
      screen.getByText("Add Product 1").click();
    });

    const savedCart = JSON.parse(localStorage.getItem("laptophub-cart"));
    expect(savedCart[0].quantity).toBe(1);
  });

  // 7
  it("should increase quantity when adding an existing product", () => {
    renderStore();

    act(() => {
      screen.getByText("Add Product 1").click();
    });

    act(() => {
      screen.getByText("Add Product 1").click();
    });

    const savedCart = JSON.parse(localStorage.getItem("laptophub-cart"));
    expect(savedCart[0].quantity).toBe(2);
  });

  // 8
  it("should not create duplicate cart entries for the same product", () => {
    renderStore();

    act(() => {
      screen.getByText("Add Product 1").click();
    });

    act(() => {
      screen.getByText("Add Product 1").click();
    });

    expect(screen.getByTestId("cart-items")).toHaveTextContent("1");
  });

  // 9
  it("should calculate cart count using product quantities", () => {
    renderStore();

    act(() => {
      screen.getByText("Add Product 1").click();
    });

    act(() => {
      screen.getByText("Add Product 1").click();
    });

    act(() => {
      screen.getByText("Add Product 2").click();
    });

    expect(screen.getByTestId("cart-count")).toHaveTextContent("3");
  });

  // 10
  it("should add different products separately", () => {
    renderStore();

    act(() => {
      screen.getByText("Add Product 1").click();
    });

    act(() => {
      screen.getByText("Add Product 2").click();
    });

    expect(screen.getByTestId("cart-items")).toHaveTextContent("2");
  });

  // 11
  it("should display a cart success message", () => {
    renderStore();

    act(() => {
      screen.getByText("Add Product 1").click();
    });

    expect(screen.getByTestId("message")).toHaveTextContent(
      "HP Pavilion Gaming Laptop added to cart"
    );
  });

  // 12
  it("should add a product to wishlist", () => {
    renderStore();

    act(() => {
      screen.getByText("Toggle Wishlist").click();
    });

    expect(screen.getByTestId("wishlist-items")).toHaveTextContent("1");
  });

  // 13
  it("should identify a wishlisted product", () => {
    renderStore();

    act(() => {
      screen.getByText("Toggle Wishlist").click();
    });

    expect(screen.getByTestId("wishlisted")).toHaveTextContent("Yes");
  });

  // 14
  it("should remove a product from wishlist when toggled again", () => {
    renderStore();

    act(() => {
      screen.getByText("Toggle Wishlist").click();
    });

    act(() => {
      screen.getByText("Toggle Wishlist").click();
    });

    expect(screen.getByTestId("wishlist-items")).toHaveTextContent("0");
  });

  // 15 - FIXED
  it("should identify a removed product as not wishlisted", () => {
    renderStore();

    act(() => {
      screen.getByText("Toggle Wishlist").click();
    });

    act(() => {
      screen.getByText("Toggle Wishlist").click();
    });

    expect(screen.getByTestId("wishlisted")).toHaveTextContent("No");
  });

  // 16
  it("should display a wishlist added message", () => {
    renderStore();

    act(() => {
      screen.getByText("Toggle Wishlist").click();
    });

    expect(screen.getByTestId("message")).toHaveTextContent(
      "HP Pavilion Gaming Laptop added to wishlist"
    );
  });

  // 17 - FIXED
  it("should display a wishlist removed message", () => {
    renderStore();

    act(() => {
      screen.getByText("Toggle Wishlist").click();
    });

    act(() => {
      screen.getByText("Toggle Wishlist").click();
    });

    expect(screen.getByTestId("message")).toHaveTextContent(
      "HP Pavilion Gaming Laptop removed from wishlist"
    );
  });

  // 18
  it("should save cart data to localStorage", () => {
    renderStore();

    act(() => {
      screen.getByText("Add Product 1").click();
    });

    const savedCart = JSON.parse(localStorage.getItem("laptophub-cart"));

    expect(savedCart).toHaveLength(1);
    expect(savedCart[0].name).toBe(product1.name);
  });

  // 19
  it("should save wishlist data to localStorage", () => {
    renderStore();

    act(() => {
      screen.getByText("Toggle Wishlist").click();
    });

    const savedWishlist = JSON.parse(
      localStorage.getItem("laptophub-wishlist")
    );

    expect(savedWishlist).toHaveLength(1);
    expect(savedWishlist[0].name).toBe(product1.name);
  });

  // 20
  it("should update message using setMessage", () => {
    renderStore();

    act(() => {
      screen.getByText("Set Message").click();
    });

    expect(screen.getByTestId("message")).toHaveTextContent("Test message");
  });
});


import React from "react";
import {
  render,
  screen,
  fireEvent,
  cleanup,
  waitFor,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from "vitest";
import {
  MemoryRouter,
  Routes,
  Route,
} from "react-router-dom";

import ProductDetailsBuyNow from "./ProductDetailsBuyNow";

// --------------------------------------------------
// Mocks
// --------------------------------------------------

const mocks = vi.hoisted(() => ({
  getProducts: vi.fn(),
  useStore: vi.fn(),
  addToCart: vi.fn(),
  setMessage: vi.fn(),
}));

vi.mock("../../data/products", () => ({
  getProducts: mocks.getProducts,
}));

vi.mock("../../context/StoreContext", () => ({
  useStore: mocks.useStore,
}));

// --------------------------------------------------
// Test Products
// --------------------------------------------------

const sampleProduct = {
  id: 1,
  name: "ASUS TUF Gaming F15",
  price: 74999,
  image: "https://example.com/asus-tuf.jpg",
  stockQuantity: 10,
};

const secondProduct = {
  id: 2,
  name: "HP Pavilion 15",
  price: 59999,
  image: "https://example.com/hp-pavilion.jpg",
  stockQuantity: 5,
};

const outOfStockProduct = {
  id: 3,
  name: "Dell Inspiron 15",
  price: 45999,
  image: "https://example.com/dell-inspiron.jpg",
  stockQuantity: 0,
};

const lowStockProduct = {
  id: 4,
  name: "Lenovo IdeaPad Slim 5",
  price: 65999,
  image: "https://example.com/lenovo.jpg",
  stockQuantity: 1,
};

const noStockInformationProduct = {
  id: 5,
  name: "Acer Aspire 7",
  price: 52999,
  image: "https://example.com/acer.jpg",
};

const minimalProduct = {
  id: 6,
  name: "Basic Laptop",
  price: 30000,
};

// --------------------------------------------------
// Test Helper
// --------------------------------------------------

function CheckoutPage() {
  return <h1>Checkout Page</h1>;
}

function renderBuyNow({
  productId = 1,
  products = [sampleProduct],
} = {}) {
  mocks.getProducts.mockReturnValue(products);

  return render(
    <MemoryRouter initialEntries={[`/products/${productId}`]}>
      <Routes>
        <Route
          path="/products/:id"
          element={<ProductDetailsBuyNow />}
        />

        <Route
          path="/checkout"
          element={<CheckoutPage />}
        />
      </Routes>
    </MemoryRouter>
  );
}

// --------------------------------------------------
// Setup and Cleanup
// --------------------------------------------------

beforeEach(() => {
  vi.clearAllMocks();

  mocks.getProducts.mockReturnValue([sampleProduct]);

  mocks.addToCart.mockImplementation(() => {});
  mocks.setMessage.mockImplementation(() => {});

  mocks.useStore.mockReturnValue({
    addToCart: mocks.addToCart,
    setMessage: mocks.setMessage,
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

// --------------------------------------------------
// 1. Basic Rendering
// --------------------------------------------------

describe("ProductDetailsBuyNow - Basic Rendering", () => {
  it("renders the Buy Now bar", () => {
    renderBuyNow();

    expect(
      document.querySelector(".pd-buy-now-bar")
    ).toBeInTheDocument();
  });

  it("renders the product name", () => {
    renderBuyNow();

    expect(
      screen.getByText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();
  });

  it("renders the product image", () => {
    renderBuyNow();

    const image = screen.getByRole("img", {
      name: "ASUS TUF Gaming F15",
    });

    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute(
      "src",
      "https://example.com/asus-tuf.jpg"
    );
  });

  it("renders the Buy Now button", () => {
    renderBuyNow();

    expect(
      screen.getByRole("button", { name: /buy now/i })
    ).toBeInTheDocument();
  });

  it("renders the lightning icon", () => {
    renderBuyNow();

    expect(
      document.querySelector(".bi-lightning-fill")
    ).toBeInTheDocument();
  });
});

// --------------------------------------------------
// 2. Price Formatting
// --------------------------------------------------

describe("ProductDetailsBuyNow - Price Formatting", () => {
  it("displays the product price in INR format", () => {
    renderBuyNow();

    expect(
      screen.getByText("₹74,999")
    ).toBeInTheDocument();
  });

  it("formats a different product price correctly", () => {
    renderBuyNow({
      productId: 2,
      products: [secondProduct],
    });

    expect(
      screen.getByText("₹59,999")
    ).toBeInTheDocument();
  });

  it("displays zero when the product price is missing", () => {
    const product = {
      id: 7,
      name: "Laptop Without Price",
    };

    renderBuyNow({
      productId: 7,
      products: [product],
    });

    expect(screen.getByText("₹0")).toBeInTheDocument();
  });

  it("handles an invalid product price", () => {
    const product = {
      id: 8,
      name: "Invalid Price Laptop",
      price: "invalid",
    };

    renderBuyNow({
      productId: 8,
      products: [product],
    });

    expect(screen.getByText("₹0")).toBeInTheDocument();
  });
});

// --------------------------------------------------
// 3. Buy Now Functionality
// --------------------------------------------------

describe("ProductDetailsBuyNow - Buy Now Functionality", () => {
  it("adds the product to cart when Buy Now is clicked", () => {
    renderBuyNow();

    fireEvent.click(
      screen.getByRole("button", { name: /buy now/i })
    );

    expect(mocks.addToCart).toHaveBeenCalledWith(
      sampleProduct,
      1
    );
  });

  it("navigates to checkout after clicking Buy Now", async () => {
    renderBuyNow();

    fireEvent.click(
      screen.getByRole("button", { name: /buy now/i })
    );

    expect(
      await screen.findByRole("heading", {
        name: "Checkout Page",
      })
    ).toBeInTheDocument();
  });

  it("adds the correct product when another product is selected", () => {
    renderBuyNow({
      productId: 2,
      products: [sampleProduct, secondProduct],
    });

    fireEvent.click(
      screen.getByRole("button", { name: /buy now/i })
    );

    expect(mocks.addToCart).toHaveBeenCalledWith(
      secondProduct,
      1
    );
  });

  it("adds the product only once when clicked once", () => {
    renderBuyNow();

    fireEvent.click(
      screen.getByRole("button", { name: /buy now/i })
    );

    expect(mocks.addToCart).toHaveBeenCalledTimes(1);
  });

  it("does not call setMessage for an in-stock product", () => {
    renderBuyNow();

    fireEvent.click(
      screen.getByRole("button", { name: /buy now/i })
    );

    expect(mocks.setMessage).not.toHaveBeenCalled();
  });
});

// --------------------------------------------------
// 4. Stock Availability
// --------------------------------------------------

describe("ProductDetailsBuyNow - Stock Availability", () => {
  it("displays Buy Now when the product is in stock", () => {
    renderBuyNow();

    expect(
      screen.getByRole("button", { name: /buy now/i })
    ).toBeEnabled();
  });

  it("displays Out of Stock when stock quantity is zero", () => {
    renderBuyNow({
      productId: 3,
      products: [outOfStockProduct],
    });

    expect(
      screen.getByRole("button", {
        name: /out of stock/i,
      })
    ).toBeInTheDocument();
  });

  it("disables the button when the product is out of stock", () => {
    renderBuyNow({
      productId: 3,
      products: [outOfStockProduct],
    });

    expect(
      screen.getByRole("button", {
        name: /out of stock/i,
      })
    ).toBeDisabled();
  });

  it("does not add an out-of-stock product to cart", () => {
    renderBuyNow({
      productId: 3,
      products: [outOfStockProduct],
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: /out of stock/i,
      })
    );

    expect(mocks.addToCart).not.toHaveBeenCalled();
  });

  it("does not navigate to checkout for an out-of-stock product", () => {
    renderBuyNow({
      productId: 3,
      products: [outOfStockProduct],
    });

    expect(
      screen.queryByRole("heading", {
        name: "Checkout Page",
      })
    ).not.toBeInTheDocument();
  });

  it("keeps the out-of-stock button disabled", () => {
    renderBuyNow({
      productId: 3,
      products: [outOfStockProduct],
    });

    expect(
      screen.getByRole("button", {
        name: /out of stock/i,
      })
    ).toBeDisabled();
  });

  it("allows buying a product with low stock", () => {
    renderBuyNow({
      productId: 4,
      products: [lowStockProduct],
    });

    const button = screen.getByRole("button", {
      name: /buy now/i,
    });

    expect(button).toBeEnabled();

    fireEvent.click(button);

    expect(mocks.addToCart).toHaveBeenCalledWith(
      lowStockProduct,
      1
    );
  });

  it("allows buying a product without stock information", () => {
    renderBuyNow({
      productId: 5,
      products: [noStockInformationProduct],
    });

    const button = screen.getByRole("button", {
      name: /buy now/i,
    });

    expect(button).toBeEnabled();

    fireEvent.click(button);

    expect(mocks.addToCart).toHaveBeenCalledWith(
      noStockInformationProduct,
      1
    );
  });

  it("treats an empty stock quantity as missing stock information", () => {
    const product = {
      ...sampleProduct,
      id: 9,
      stockQuantity: "",
    };

    renderBuyNow({
      productId: 9,
      products: [product],
    });

    expect(
      screen.getByRole("button", { name: /buy now/i })
    ).toBeEnabled();
  });
});

// --------------------------------------------------
// 5. Product Not Found
// --------------------------------------------------

describe("ProductDetailsBuyNow - Product Not Found", () => {
  it("renders nothing when the product does not exist", () => {
    const { container } = renderBuyNow({
      productId: 99,
      products: [sampleProduct],
    });

    expect(container.firstChild).toBeNull();
  });

  it("does not render the Buy Now button when product is missing", () => {
    renderBuyNow({
      productId: 99,
      products: [sampleProduct],
    });

    expect(
      screen.queryByRole("button")
    ).not.toBeInTheDocument();
  });

  it("does not add anything to cart when product is missing", () => {
    renderBuyNow({
      productId: 99,
      products: [sampleProduct],
    });

    expect(mocks.addToCart).not.toHaveBeenCalled();
  });
});

// --------------------------------------------------
// 6. Fallback Image
// --------------------------------------------------

describe("ProductDetailsBuyNow - Fallback Image", () => {
  it("uses the fallback image when product image is missing", () => {
    const product = {
      id: 10,
      name: "Laptop Without Image",
      price: 45000,
      stockQuantity: 5,
    };

    renderBuyNow({
      productId: 10,
      products: [product],
    });

    expect(
      screen.getByRole("img", {
        name: "Laptop Without Image",
      })
    ).toHaveAttribute(
      "src",
      "https://placehold.co/100x100?text=Laptop"
    );
  });

  it("uses Laptop as the image alt text when product name is missing", () => {
    const product = {
      id: 11,
      price: 45000,
      stockQuantity: 5,
    };

    renderBuyNow({
      productId: 11,
      products: [product],
    });

    expect(
      screen.getByRole("img", { name: "Laptop" })
    ).toBeInTheDocument();
  });
});

// --------------------------------------------------
// 7. Product Catalogue Refresh
// --------------------------------------------------

describe("ProductDetailsBuyNow - Product Catalogue Refresh", () => {
  it("refreshes products when laptophub:products-updated is dispatched", async () => {
    let currentProducts = [sampleProduct];

    renderBuyNow();

    // Set the dynamic implementation AFTER renderBuyNow.
    mocks.getProducts.mockImplementation(
      () => currentProducts
    );

    const updatedProduct = {
      ...sampleProduct,
      name: "Updated ASUS TUF Gaming F15",
      price: 79999,
    };

    currentProducts = [updatedProduct];

    fireEvent(
      window,
      new Event("laptophub:products-updated")
    );

    expect(
      await screen.findByText("Updated ASUS TUF Gaming F15")
    ).toBeInTheDocument();

    expect(
      screen.getByText("₹79,999")
    ).toBeInTheDocument();
  });

  it("refreshes products when a storage event is dispatched", async () => {
    let currentProducts = [sampleProduct];

    renderBuyNow();

    mocks.getProducts.mockImplementation(
      () => currentProducts
    );

    const updatedProduct = {
      ...sampleProduct,
      name: "Updated Laptop From Storage",
    };

    currentProducts = [updatedProduct];

    fireEvent(
      window,
      new Event("storage")
    );

    expect(
      await screen.findByText("Updated Laptop From Storage")
    ).toBeInTheDocument();
  });

  it("calls getProducts again when the catalogue is refreshed", () => {
    renderBuyNow();

    const initialCallCount =
      mocks.getProducts.mock.calls.length;

    fireEvent(
      window,
      new Event("laptophub:products-updated")
    );

    expect(mocks.getProducts).toHaveBeenCalledTimes(
      initialCallCount + 1
    );
  });

  it("does not crash when the refreshed product list is empty", async () => {
    renderBuyNow();

    // Return an empty list on the next refresh.
    mocks.getProducts.mockReturnValue([]);

    fireEvent(
      window,
      new Event("laptophub:products-updated")
    );

    await waitFor(() => {
      expect(
        document.querySelector(".pd-buy-now-bar")
      ).not.toBeInTheDocument();
    });
  });

  it("does not display the old product after it is removed", async () => {
    renderBuyNow();

    mocks.getProducts.mockReturnValue([]);

    fireEvent(
      window,
      new Event("laptophub:products-updated")
    );

    await waitFor(() => {
      expect(
        screen.queryByText("ASUS TUF Gaming F15")
      ).not.toBeInTheDocument();
    });
  });
});

// --------------------------------------------------
// 8. Event Listener Cleanup
// --------------------------------------------------

describe("ProductDetailsBuyNow - Event Listener Cleanup", () => {
  it("removes the catalogue update listener on unmount", () => {
    const removeEventListenerSpy = vi.spyOn(
      window,
      "removeEventListener"
    );

    const { unmount } = renderBuyNow();

    unmount();

    expect(removeEventListenerSpy).toHaveBeenCalledWith(
      "laptophub:products-updated",
      expect.any(Function)
    );
  });

  it("removes the storage listener on unmount", () => {
    const removeEventListenerSpy = vi.spyOn(
      window,
      "removeEventListener"
    );

    const { unmount } = renderBuyNow();

    unmount();

    expect(removeEventListenerSpy).toHaveBeenCalledWith(
      "storage",
      expect.any(Function)
    );
  });

  it("does not refresh products after unmount", () => {
    const { unmount } = renderBuyNow();

    unmount();

    const initialCallCount =
      mocks.getProducts.mock.calls.length;

    fireEvent(
      window,
      new Event("laptophub:products-updated")
    );

    expect(mocks.getProducts).toHaveBeenCalledTimes(
      initialCallCount
    );
  });
});

// --------------------------------------------------
// 9. Optional Store Functions
// --------------------------------------------------

describe("ProductDetailsBuyNow - Optional Store Functions", () => {
  it("does not crash when addToCart is unavailable", () => {
    mocks.useStore.mockReturnValue({
      setMessage: mocks.setMessage,
    });

    renderBuyNow();

    expect(
      screen.getByRole("button", { name: /buy now/i })
    ).toBeInTheDocument();
  });

  it("does not crash when setMessage is unavailable", () => {
    mocks.useStore.mockReturnValue({
      addToCart: mocks.addToCart,
    });

    renderBuyNow({
      productId: 3,
      products: [outOfStockProduct],
    });

    expect(
      screen.getByRole("button", {
        name: /out of stock/i,
      })
    ).toBeDisabled();
  });

  it("renders with an empty store object", () => {
    mocks.useStore.mockReturnValue({});

    renderBuyNow();

    expect(
      screen.getByText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();
  });
});

// --------------------------------------------------
// 10. Product Data
// --------------------------------------------------

describe("ProductDetailsBuyNow - Product Data", () => {
  it("loads products when the component initializes", () => {
    renderBuyNow();

    expect(mocks.getProducts).toHaveBeenCalled();
  });

  it("finds a product using its string ID", () => {
    const product = {
      ...sampleProduct,
      id: "1",
    };

    renderBuyNow({
      productId: 1,
      products: [product],
    });

    expect(
      screen.getByText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();
  });

  it("finds a product using a numeric ID", () => {
    renderBuyNow({
      productId: "1",
      products: [sampleProduct],
    });

    expect(
      screen.getByText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();
  });

  it("renders a minimal product without optional fields", () => {
    renderBuyNow({
      productId: 6,
      products: [minimalProduct],
    });

    expect(
      screen.getByText("Basic Laptop")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /buy now/i })
    ).toBeEnabled();
  });
});

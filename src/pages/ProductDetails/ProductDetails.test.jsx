
import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
  act,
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
  useNavigate,
} from "react-router-dom";

import ProductDetails from "./ProductDetails";

/* =========================================================
   MOCKS
========================================================= */

const mocks = vi.hoisted(() => ({
  getProducts: vi.fn(),
  useStore: vi.fn(),
  addToCart: vi.fn(),
  toggleWishlist: vi.fn(),
  toggleCompare: vi.fn(),
  isWishlisted: vi.fn(),
  isCompared: vi.fn(),
}));

vi.mock("../../data/products", () => ({
  getProducts: mocks.getProducts,
}));

vi.mock("../../context/StoreContext", () => ({
  useStore: mocks.useStore,
}));

vi.mock("../../components/ProductCard/ProductCard", () => ({
  default: ({ product }) => (
    <div
      className="mock-product-card"
      data-testid="related-product-card"
    >
      <span>{product.name}</span>
    </div>
  ),
}));

/* =========================================================
   TEST PRODUCTS
========================================================= */

const sampleProduct = {
  id: 1,
  name: "ASUS TUF Gaming F15",
  brand: "ASUS",
  category: "Gaming",
  price: 74999,
  oldPrice: 89999,
  rating: 4.8,
  reviews: 125,
  reviewCount: 125,
  description:
    "Powerful gaming laptop designed for gaming and productivity.",
  image: "https://example.com/asus-main.jpg",
  images: [
    "https://example.com/asus-main.jpg",
    "https://example.com/asus-side.jpg",
    "https://example.com/asus-keyboard.jpg",
    "https://example.com/asus-back.jpg",
  ],
  features: [
    "High performance processor",
    "Dedicated graphics",
    "144Hz display",
  ],
  specs: {
    Processor: "Intel Core i7",
    RAM: "16GB",
    Storage: "512GB SSD",
    Display: "15.6 inch",
    Graphics: "NVIDIA RTX",
  },
  stockQuantity: 10,
};

const secondProduct = {
  id: 2,
  name: "HP Pavilion 15",
  brand: "HP",
  category: "Student",
  price: 59999,
  oldPrice: 67999,
  rating: 4.5,
  reviews: 80,
  reviewCount: 80,
  description: "A laptop suitable for students and everyday work.",
  image: "https://example.com/hp-main.jpg",
  images: [
    "https://example.com/hp-main.jpg",
    "https://example.com/hp-side.jpg",
  ],
  features: [
    "Lightweight design",
    "Fast SSD storage",
  ],
  specs: {
    Processor: "Intel Core i5",
    RAM: "8GB",
    Storage: "512GB SSD",
  },
  stockQuantity: 5,
};

const thirdProduct = {
  id: 3,
  name: "Lenovo IdeaPad Slim 5",
  brand: "Lenovo",
  category: "Student",
  price: 64999,
  oldPrice: 72999,
  rating: 4.6,
  reviews: 95,
  reviewCount: 95,
  description: "A slim laptop for everyday productivity.",
  image: "https://example.com/lenovo-main.jpg",
  images: [
    "https://example.com/lenovo-main.jpg",
  ],
  features: ["Slim design", "Long battery life"],
  specs: {
    Processor: "AMD Ryzen 5",
    RAM: "16GB",
    Storage: "512GB SSD",
  },
  stockQuantity: 8,
};

const outOfStockProduct = {
  id: 4,
  name: "Dell Inspiron 15",
  brand: "Dell",
  category: "Business",
  price: 55999,
  oldPrice: 62999,
  rating: 4.3,
  reviews: 45,
  reviewCount: 45,
  description: "A laptop for everyday office work.",
  image: "https://example.com/dell-main.jpg",
  images: ["https://example.com/dell-main.jpg"],
  features: ["Comfortable keyboard"],
  specs: {
    Processor: "Intel Core i5",
    RAM: "8GB",
  },
  stockQuantity: 0,
};

const lowStockProduct = {
  ...sampleProduct,
  id: 5,
  name: "Low Stock Laptop",
  stockQuantity: 2,
};

const minimalProduct = {
  id: 6,
  name: "Minimal Laptop",
  brand: "Generic",
  category: "Student",
  price: 30000,
  image: "",
  description: "",
  stockQuantity: 5,
};

const noStockFieldProduct = {
  id: 7,
  name: "Laptop Without Stock Field",
  brand: "Generic",
  category: "Student",
  price: 35000,
  image: "https://example.com/no-stock.jpg",
  description: "Laptop with no explicit stock property.",
};

const arraySpecificationProduct = {
  ...sampleProduct,
  id: 8,
  name: "Laptop With Array Specifications",
  specs: [
    "Intel Core i7",
    "16GB RAM",
    "512GB SSD",
  ],
};

const objectFeatureProduct = {
  ...sampleProduct,
  id: 9,
  name: "Laptop With Object Features",
  features: {
    processor: "Intel Core i7",
    memory: "16GB RAM",
  },
};

const defaultProducts = [
  sampleProduct,
  secondProduct,
  thirdProduct,
];

/* =========================================================
   ROUTE HELPERS
========================================================= */

function RouteChanger() {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate("/products/2")}
    >
      Navigate to second product
    </button>
  );
}

function CheckoutPage() {
  return <h1>Checkout Page</h1>;
}

function HomePage() {
  return <h1>Home Page</h1>;
}

function ProductsPage() {
  return <h1>Products Page</h1>;
}

function TestRoutes() {
  return (
    <Routes>
      <Route
        path="/products/:id"
        element={
          <>
            <RouteChanger />
            <ProductDetails />
          </>
        }
      />

      <Route
        path="/checkout"
        element={<CheckoutPage />}
      />

      <Route
        path="/products"
        element={<ProductsPage />}
      />

      <Route
        path="/"
        element={<HomePage />}
      />
    </Routes>
  );
}

/* =========================================================
   RENDER HELPER
========================================================= */

function renderProductDetails({
  productId = 1,
  products = defaultProducts,
} = {}) {
  mocks.getProducts.mockReturnValue(products);

  return render(
    <MemoryRouter
      initialEntries={[`/products/${productId}`]}
    >
      <TestRoutes />
    </MemoryRouter>
  );
}

/* =========================================================
   COMMON SETUP
========================================================= */

beforeEach(() => {
  vi.clearAllMocks();

  mocks.getProducts.mockReturnValue(defaultProducts);

  mocks.addToCart.mockImplementation(() => {});
  mocks.toggleWishlist.mockImplementation(() => {});
  mocks.toggleCompare.mockImplementation(() => {});

  mocks.isWishlisted.mockReturnValue(false);
  mocks.isCompared.mockReturnValue(false);

  mocks.useStore.mockReturnValue({
    addToCart: mocks.addToCart,
    toggleWishlist: mocks.toggleWishlist,
    toggleCompare: mocks.toggleCompare,
    isWishlisted: mocks.isWishlisted,
    isCompared: mocks.isCompared,
    cart: [],
    wishlist: [],
    compare: [],
  });

  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

/* =========================================================
   1. BASIC PRODUCT RENDERING
========================================================= */

describe("ProductDetails - Basic Rendering", () => {
  it("renders the product details page", () => {
    renderProductDetails();

    expect(
      screen.getByRole("heading", {
        name: "ASUS TUF Gaming F15",
      })
    ).toBeInTheDocument();
  });

  it("displays the product name", () => {
    renderProductDetails();

    expect(
      screen.getByRole("heading", {
        name: "ASUS TUF Gaming F15",
      })
    ).toBeInTheDocument();
  });

  it("displays the product description", () => {
    renderProductDetails();

    expect(
      screen.getAllByText(
        /Powerful gaming laptop designed for gaming and productivity/i
      )
    ).toHaveLength(2);
  });

  it("displays the product price", () => {
    renderProductDetails();

    expect(screen.getByText(/74,999/)).toBeInTheDocument();
  });

  it("displays the old price when available", () => {
    renderProductDetails();

    expect(screen.getByText(/89,999/)).toBeInTheDocument();
  });

  it("displays the product image", () => {
    renderProductDetails();

    expect(
      screen.getByAltText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();
  });

  it("displays the product rating", () => {
    renderProductDetails();

    expect(screen.getByText(/4\.8/)).toBeInTheDocument();
  });

  it("displays the product highlights section", () => {
    renderProductDetails();

    expect(screen.getByText(/Key Highlights/i)).toBeInTheDocument();
  });

  it("displays the delivery information section", () => {
    renderProductDetails();

    expect(
      screen.getByText(/Check Delivery Information/i)
    ).toBeInTheDocument();
  });

  it("displays the product features section", () => {
    renderProductDetails();

    expect(screen.getByText(/Features/i)).toBeInTheDocument();
  });
});

/* =========================================================
   2. PRODUCT NOT FOUND
========================================================= */

describe("ProductDetails - Product Not Found", () => {
  it("handles an invalid product ID", () => {
    renderProductDetails({ productId: 999 });

    expect(
      screen.queryByRole("heading", {
        name: "ASUS TUF Gaming F15",
      })
    ).not.toBeInTheDocument();
  });

  it("does not render another product for an invalid ID", () => {
    renderProductDetails({ productId: 999 });

    expect(
      screen.queryByRole("heading", {
        name: "HP Pavilion 15",
      })
    ).not.toBeInTheDocument();
  });
});

/* =========================================================
   3. PRODUCT IMAGE GALLERY
========================================================= */

describe("ProductDetails - Image Gallery", () => {
  it("renders the main product image", () => {
    renderProductDetails();

    expect(
      screen.getByAltText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();
  });

  it("renders the image zoom button", () => {
    renderProductDetails();

    expect(
      screen.getByRole("button", {
        name: /Zoom product image/i,
      })
    ).toBeInTheDocument();
  });

  it("renders product image thumbnails", () => {
    renderProductDetails();

    expect(
      screen.getByRole("button", {
        name: /View product image 1/i,
      })
    ).toBeInTheDocument();
  });

  it("renders multiple thumbnails when multiple images exist", () => {
    renderProductDetails();

    expect(
      screen.getByRole("button", {
        name: /View product image 2/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: /View product image 3/i,
      })
    ).toBeInTheDocument();
  });

  it("changes the main image when a thumbnail is selected", () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("button", {
        name: /View product image 2/i,
      })
    );

    expect(
      screen.getByAltText("ASUS TUF Gaming F15")
    ).toHaveAttribute(
      "src",
      "https://example.com/asus-side.jpg"
    );
  });

  it("opens the image zoom view", () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Zoom product image/i,
      })
    );

    expect(
      screen.getByRole("button", {
        name: /Close image zoom/i,
      })
    ).toBeInTheDocument();
  });

  it("closes the image zoom view using Escape", async () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Zoom product image/i,
      })
    );

    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() => {
      expect(
        screen.queryByRole("button", {
          name: /Close image zoom/i,
        })
      ).not.toBeInTheDocument();
    });
  });
});

/* =========================================================
   4. QUANTITY CONTROLS
========================================================= */

describe("ProductDetails - Quantity Controls", () => {
  it("renders the decrease quantity button", () => {
    renderProductDetails();

    expect(
      screen.getByRole("button", {
        name: /Decrease quantity/i,
      })
    ).toBeInTheDocument();
  });

  it("renders the increase quantity button", () => {
    renderProductDetails();

    expect(
      screen.getByRole("button", {
        name: /Increase quantity/i,
      })
    ).toBeInTheDocument();
  });

  it("starts with quantity one", () => {
    renderProductDetails();

    expect(
      screen.getByText("1", { selector: "span" })
    ).toBeInTheDocument();
  });

  it("increases the quantity", () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Increase quantity/i,
      })
    );

    expect(
      screen.getByText("2", { selector: "span" })
    ).toBeInTheDocument();
  });

  it("decreases the quantity", () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Increase quantity/i,
      })
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /Decrease quantity/i,
      })
    );

    expect(
      screen.getByText("1", { selector: "span" })
    ).toBeInTheDocument();
  });

  it("does not allow quantity below one", () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Decrease quantity/i,
      })
    );

    expect(
      screen.getByText("1", { selector: "span" })
    ).toBeInTheDocument();
  });

  it("does not allow quantity to exceed available stock", () => {
    renderProductDetails({
      productId: 5,
      products: [lowStockProduct],
    });

    const increaseButton = screen.getByRole("button", {
      name: /Increase quantity/i,
    });

    fireEvent.click(increaseButton);
    fireEvent.click(increaseButton);
    fireEvent.click(increaseButton);

    expect(
      screen.getByText("2", { selector: "span" })
    ).toBeInTheDocument();
  });
});

/* =========================================================
   5. STOCK AVAILABILITY
========================================================= */

describe("ProductDetails - Stock Availability", () => {
  it("renders an available product", () => {
    renderProductDetails();

    expect(
      screen.getByRole("button", {
        name: /Add to Cart/i,
      })
    ).toBeEnabled();
  });

  it("renders the out-of-stock product details", () => {
    renderProductDetails({
      productId: 4,
      products: [outOfStockProduct],
    });

    expect(
      screen.getByRole("heading", {
        name: "Dell Inspiron 15",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Currently Out of Stock/i)
    ).toBeInTheDocument();
  });

  it("does not allow adding an out-of-stock product to cart", () => {
    renderProductDetails({
      productId: 4,
      products: [outOfStockProduct],
    });

    expect(
      screen.getByRole("button", {
        name: /Out of Stock/i,
      })
    ).toBeDisabled();
  });

  it("does not allow buying an out-of-stock product", () => {
    renderProductDetails({
      productId: 4,
      products: [outOfStockProduct],
    });

    expect(
      screen.getByRole("button", {
        name: /Unavailable/i,
      })
    ).toBeDisabled();
  });

  it("displays the low-stock message", () => {
    renderProductDetails({
      productId: 5,
      products: [lowStockProduct],
    });

    expect(
      screen.getByText(/Only 2 left in stock/i)
    ).toBeInTheDocument();
  });
});

/* =========================================================
   6. ADD TO CART
========================================================= */

describe("ProductDetails - Add to Cart", () => {
  it("renders the Add to Cart button", () => {
    renderProductDetails();

    expect(
      screen.getByRole("button", {
        name: /Add to Cart/i,
      })
    ).toBeInTheDocument();
  });

  it("calls addToCart when clicked", () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Add to Cart/i,
      })
    );

    expect(mocks.addToCart).toHaveBeenCalled();
  });

  it("passes the selected product to addToCart", () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Add to Cart/i,
      })
    );

    expect(mocks.addToCart).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 1,
        name: "ASUS TUF Gaming F15",
      }),
      1
    );
  });

  it("adds the selected quantity to cart", () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Increase quantity/i,
      })
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /Add to Cart/i,
      })
    );

    expect(mocks.addToCart).toHaveBeenCalledWith(
      expect.objectContaining({ id: 1 }),
      2
    );
  });

  it("does not add an out-of-stock product to cart", () => {
    renderProductDetails({
      productId: 4,
      products: [outOfStockProduct],
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: /Out of Stock/i,
      })
    );

    expect(mocks.addToCart).not.toHaveBeenCalled();
  });
});

/* =========================================================
   7. BUY NOW
========================================================= */

describe("ProductDetails - Buy Now", () => {
  it("renders the Buy Now button", () => {
    renderProductDetails();

    expect(
      screen.getByRole("button", {
        name: /Buy Now/i,
      })
    ).toBeInTheDocument();
  });

  it("navigates to checkout when Buy Now is clicked", async () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Buy Now/i,
      })
    );

    expect(
      await screen.findByRole("heading", {
        name: "Checkout Page",
      })
    ).toBeInTheDocument();
  });

  it("adds the product to cart before navigating to checkout", async () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Buy Now/i,
      })
    );

    expect(mocks.addToCart).toHaveBeenCalledWith(
      expect.objectContaining({ id: 1 }),
      1
    );

    expect(
      await screen.findByRole("heading", {
        name: "Checkout Page",
      })
    ).toBeInTheDocument();
  });
});

/* =========================================================
   8. WISHLIST
========================================================= */

describe("ProductDetails - Wishlist", () => {
  it("renders the wishlist button", () => {
    renderProductDetails();

    expect(
      screen.getByRole("button", {
        name: /Add to wishlist/i,
      })
    ).toBeInTheDocument();
  });

  it("calls toggleWishlist when clicked", () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Add to wishlist/i,
      })
    );

    expect(mocks.toggleWishlist).toHaveBeenCalled();
  });

  it("passes the selected product to toggleWishlist", () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Add to wishlist/i,
      })
    );

    expect(mocks.toggleWishlist).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 1,
        name: "ASUS TUF Gaming F15",
      })
    );
  });

  it("shows the remove-from-wishlist label when already wishlisted", () => {
    mocks.isWishlisted.mockReturnValue(true);

    renderProductDetails();

    expect(
      screen.getByRole("button", {
        name: /Remove from wishlist/i,
      })
    ).toBeInTheDocument();
  });

  it("sets aria-pressed when the product is wishlisted", () => {
    mocks.isWishlisted.mockReturnValue(true);

    renderProductDetails();

    expect(
      screen.getByRole("button", {
        name: /Remove from wishlist/i,
      })
    ).toHaveAttribute("aria-pressed", "true");
  });
});

/* =========================================================
   9. PRODUCT COMPARISON
========================================================= */

describe("ProductDetails - Compare", () => {
  it("renders the compare button", () => {
    renderProductDetails();

    expect(
      screen.getByRole("button", {
        name: /Add to compare/i,
      })
    ).toBeInTheDocument();
  });

  it("calls toggleCompare when clicked", () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Add to compare/i,
      })
    );

    expect(mocks.toggleCompare).toHaveBeenCalled();
  });

  it("passes the selected product to toggleCompare", () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Add to compare/i,
      })
    );

    expect(mocks.toggleCompare).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 1,
        name: "ASUS TUF Gaming F15",
      })
    );
  });
});

/* =========================================================
   10. DELIVERY PIN CODE
========================================================= */

describe("ProductDetails - Delivery PIN Code", () => {
  it("renders the delivery PIN input", () => {
    renderProductDetails();

    expect(
      screen.getByRole("textbox", {
        name: /Delivery PIN code/i,
      })
    ).toBeInTheDocument();
  });

  it("allows entering a PIN code", () => {
    renderProductDetails();

    const pinInput = screen.getByRole("textbox", {
      name: /Delivery PIN code/i,
    });

    fireEvent.change(pinInput, {
      target: { value: "500001" },
    });

    expect(pinInput).toHaveValue("500001");
  });

  it("renders the delivery check button", () => {
    renderProductDetails();

    expect(
      screen.getByRole("button", {
        name: /^Check$/i,
      })
    ).toBeInTheDocument();
  });

  it("shows an error for a short PIN code", () => {
    renderProductDetails();

    fireEvent.change(
      screen.getByRole("textbox", {
        name: /Delivery PIN code/i,
      }),
      {
        target: { value: "123" },
      }
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /^Check$/i,
      })
    );

    expect(
      screen.getByRole("status")
    ).toHaveTextContent(
      "Enter a valid 6-digit Indian PIN code."
    );
  });

  it("shows an error for a PIN code starting with zero", () => {
    renderProductDetails();

    fireEvent.change(
      screen.getByRole("textbox", {
        name: /Delivery PIN code/i,
      }),
      {
        target: { value: "012345" },
      }
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /^Check$/i,
      })
    );

    expect(
      screen.getByRole("status")
    ).toHaveTextContent(
      "Enter a valid 6-digit Indian PIN code."
    );
  });

  it("accepts a valid six-digit PIN code", () => {
    renderProductDetails();

    fireEvent.change(
      screen.getByRole("textbox", {
        name: /Delivery PIN code/i,
      }),
      {
        target: { value: "500001" },
      }
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /^Check$/i,
      })
    );

    expect(
      screen.getByRole("status")
    ).toHaveTextContent(
      "PIN code accepted. Final delivery availability and estimate will be confirmed at checkout."
    );
  });

  it("does not accept alphabetic PIN characters", () => {
    renderProductDetails();

    const pinInput = screen.getByRole("textbox", {
      name: /Delivery PIN code/i,
    });

    fireEvent.change(pinInput, {
      target: { value: "ABCDEF" },
    });

    expect(pinInput).toHaveValue("");
  });

  it("clears the delivery message when the PIN changes", () => {
    renderProductDetails();

    const pinInput = screen.getByRole("textbox", {
      name: /Delivery PIN code/i,
    });

    fireEvent.change(pinInput, {
      target: { value: "500001" },
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: /^Check$/i,
      })
    );

    expect(screen.getByRole("status")).toBeInTheDocument();

    fireEvent.change(pinInput, {
      target: { value: "500002" },
    });

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});

/* =========================================================
   11. PRODUCT TABS
========================================================= */

describe("ProductDetails - Product Tabs", () => {
  it("renders the Description tab", () => {
    renderProductDetails();

    expect(
      screen.getByRole("tab", {
        name: /Description/i,
      })
    ).toBeInTheDocument();
  });

  it("renders the Specifications tab", () => {
    renderProductDetails();

    expect(
      screen.getByRole("tab", {
        name: /Specifications/i,
      })
    ).toBeInTheDocument();
  });

  it("renders the Reviews tab", () => {
    renderProductDetails();

    expect(
      screen.getByRole("tab", {
        name: /Reviews/i,
      })
    ).toBeInTheDocument();
  });

  it("opens the Specifications tab", () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("tab", {
        name: /Specifications/i,
      })
    );

    expect(
      screen.getByRole("heading", {
        name: "Technical Specifications",
      })
    ).toBeInTheDocument();
  });

  it("opens the Reviews tab", () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("tab", {
        name: /Reviews/i,
      })
    );

    expect(
      screen.getByRole("heading", {
        name: "Customer Reviews",
      })
    ).toBeInTheDocument();
  });

  it("returns to the Description tab", () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("tab", {
        name: /Specifications/i,
      })
    );

    fireEvent.click(
      screen.getByRole("tab", {
        name: /Description/i,
      })
    );

    expect(
      screen.getByText(/About ASUS TUF Gaming F15/i)
    ).toBeInTheDocument();
  });

  it("updates the selected tab accessibility state", () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("tab", {
        name: /Reviews/i,
      })
    );

    expect(
      screen.getByRole("tab", {
        name: /Reviews/i,
      })
    ).toHaveAttribute("aria-selected", "true");
  });
});

/* =========================================================
   12. PRODUCT SPECIFICATIONS
========================================================= */

describe("ProductDetails - Specifications", () => {
  it("displays processor information", () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("tab", {
        name: /Specifications/i,
      })
    );

    expect(
      screen.getByText("Intel Core i7")
    ).toBeInTheDocument();
  });

  it("displays RAM information", () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("tab", {
        name: /Specifications/i,
      })
    );

    expect(screen.getByText("16GB")).toBeInTheDocument();
  });

  it("displays storage information", () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("tab", {
        name: /Specifications/i,
      })
    );

    expect(
      screen.getByText("512GB SSD")
    ).toBeInTheDocument();
  });

  it("renders a product with array specifications without crashing", () => {
    renderProductDetails({
      productId: 8,
      products: [arraySpecificationProduct],
    });

    expect(
      screen.getByRole("heading", {
        name: "Laptop With Array Specifications",
      })
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("tab", {
        name: /Specifications/i,
      })
    );

    expect(
      screen.getByText("Intel Core i7")
    ).toBeInTheDocument();
  });

  it("renders the empty specifications message when specifications are missing", () => {
    renderProductDetails({
      productId: 7,
      products: [noStockFieldProduct],
    });

    fireEvent.click(
      screen.getByRole("tab", {
        name: /Specifications/i,
      })
    );

    expect(
      screen.getByText(/Specifications will be updated soon/i)
    ).toBeInTheDocument();
  });
});

/* =========================================================
   13. PRODUCT FEATURES
========================================================= */

describe("ProductDetails - Features", () => {
  it("displays the first product feature", () => {
    renderProductDetails();

    expect(
      screen.getByText("High performance processor")
    ).toBeInTheDocument();
  });

  it("displays the second product feature", () => {
    renderProductDetails();

    expect(
      screen.getByText("Dedicated graphics")
    ).toBeInTheDocument();
  });

  it("displays the third product feature", () => {
    renderProductDetails();

    expect(
      screen.getByText("144Hz display")
    ).toBeInTheDocument();
  });

  it("renders a product with object features without crashing", () => {
    renderProductDetails({
      productId: 9,
      products: [objectFeatureProduct],
    });

    expect(
      screen.getByRole("heading", {
        name: "Laptop With Object Features",
      })
    ).toBeInTheDocument();
  });
});

/* =========================================================
   14. RELATED PRODUCTS
========================================================= */

describe("ProductDetails - Related Products", () => {
  it("renders the related products section", () => {
    renderProductDetails();

    expect(
      screen.getByText(/Related Products/i)
    ).toBeInTheDocument();
  });

  it("renders related product cards", () => {
    renderProductDetails();

    expect(
      screen.getAllByTestId("related-product-card").length
    ).toBeGreaterThan(0);
  });

  it("does not include the current product as a related product", () => {
    renderProductDetails();

    const relatedCards = screen.getAllByTestId(
      "related-product-card"
    );

    const relatedNames = relatedCards.map(
      (card) => card.textContent
    );

    expect(relatedNames).not.toContain(
      "ASUS TUF Gaming F15"
    );
  });

  it("displays another available product in related products", () => {
    renderProductDetails();

    expect(
      screen.getByText("HP Pavilion 15")
    ).toBeInTheDocument();
  });

  it("does not render related products when no other products exist", () => {
    renderProductDetails({
      products: [sampleProduct],
    });

    expect(
      screen.queryByText(/Related Products/i)
    ).not.toBeInTheDocument();
  });
});

/* =========================================================
   15. PRODUCT CATALOGUE REFRESH
========================================================= */

describe("ProductDetails - Product Catalogue Refresh", () => {
  it("refreshes products when the custom update event fires", async () => {
    let currentProducts = [
      sampleProduct,
      secondProduct,
      thirdProduct,
    ];

    renderProductDetails({
      products: currentProducts,
    });

    mocks.getProducts.mockImplementation(
      () => currentProducts
    );

    currentProducts = [
      {
        ...sampleProduct,
        name: "Updated ASUS Gaming Laptop",
      },
      secondProduct,
      thirdProduct,
    ];

    act(() => {
      window.dispatchEvent(
        new Event("laptophub:products-updated")
      );
    });

    expect(
      await screen.findByRole("heading", {
        name: "Updated ASUS Gaming Laptop",
      })
    ).toBeInTheDocument();
  });

  it("updates the displayed product description after catalogue refresh", async () => {
    let currentProducts = [
      sampleProduct,
      secondProduct,
      thirdProduct,
    ];

    renderProductDetails({
      products: currentProducts,
    });

    mocks.getProducts.mockImplementation(
      () => currentProducts
    );

    currentProducts = [
      {
        ...sampleProduct,
        description: "Updated laptop description.",
      },
      secondProduct,
      thirdProduct,
    ];

    act(() => {
      window.dispatchEvent(
        new Event("laptophub:products-updated")
      );
    });

    await waitFor(() => {
      expect(
        screen.getAllByText("Updated laptop description.")
      ).toHaveLength(2);
    });
  });

  it("refreshes products when a storage event fires", async () => {
    let currentProducts = [
      sampleProduct,
      secondProduct,
      thirdProduct,
    ];

    renderProductDetails({
      products: currentProducts,
    });

    mocks.getProducts.mockImplementation(
      () => currentProducts
    );

    currentProducts = [
      {
        ...sampleProduct,
        name: "Updated Laptop From Storage",
      },
      secondProduct,
      thirdProduct,
    ];

    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "laptophub-products",
        })
      );
    });

    expect(
      await screen.findByRole("heading", {
        name: "Updated Laptop From Storage",
      })
    ).toBeInTheDocument();
  });
});

/* =========================================================
   16. PRODUCT CHANGE / ROUTE CHANGE
========================================================= */

describe("ProductDetails - Product Change", () => {
  it("loads the second product after route navigation", async () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Navigate to second product/i,
      })
    );

    expect(
      await screen.findByRole("heading", {
        name: "HP Pavilion 15",
      })
    ).toBeInTheDocument();
  });

  it("does not display the previous product after route navigation", async () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Navigate to second product/i,
      })
    );

    await waitFor(() => {
      expect(
        screen.queryByRole("heading", {
          name: "ASUS TUF Gaming F15",
        })
      ).not.toBeInTheDocument();
    });
  });

  it("resets quantity when the product ID changes", async () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Increase quantity/i,
      })
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /Navigate to second product/i,
      })
    );

    await screen.findByRole("heading", {
      name: "HP Pavilion 15",
    });

    expect(
      screen.getByText("1", { selector: "span" })
    ).toBeInTheDocument();
  });

  it("resets the delivery PIN when the product ID changes", async () => {
    renderProductDetails();

    fireEvent.change(
      screen.getByRole("textbox", {
        name: /Delivery PIN code/i,
      }),
      {
        target: { value: "500001" },
      }
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /Navigate to second product/i,
      })
    );

    await screen.findByRole("heading", {
      name: "HP Pavilion 15",
    });

    expect(
      screen.getByRole("textbox", {
        name: /Delivery PIN code/i,
      })
    ).toHaveValue("");
  });

  it("resets the active tab when the product ID changes", async () => {
    renderProductDetails();

    fireEvent.click(
      screen.getByRole("tab", {
        name: /Reviews/i,
      })
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /Navigate to second product/i,
      })
    );

    await screen.findByRole("heading", {
      name: "HP Pavilion 15",
    });

    expect(
      screen.getByRole("tab", {
        name: /Description/i,
      })
    ).toHaveAttribute("aria-selected", "true");
  });
});

/* =========================================================
   17. OPTIONAL PRODUCT DATA
========================================================= */

describe("ProductDetails - Optional Product Data", () => {
  it("renders a product with minimal information", () => {
    renderProductDetails({
      productId: 6,
      products: [minimalProduct],
    });

    expect(
      screen.getByRole("heading", {
        name: "Minimal Laptop",
      })
    ).toBeInTheDocument();
  });

  it("does not crash when the product image is empty", () => {
    renderProductDetails({
      productId: 6,
      products: [minimalProduct],
    });

    expect(
      screen.getByAltText("Minimal Laptop")
    ).toBeInTheDocument();
  });

  it("does not crash when optional product data is missing", () => {
    renderProductDetails({
      productId: 7,
      products: [noStockFieldProduct],
    });

    expect(
      screen.getByRole("heading", {
        name: "Laptop Without Stock Field",
      })
    ).toBeInTheDocument();
  });

  it("does not display a stock warning when stock information is missing", () => {
    renderProductDetails({
      productId: 7,
      products: [noStockFieldProduct],
    });

    expect(
      screen.getByText(/Stock availability not specified/i)
    ).toBeInTheDocument();
  });
});

/* =========================================================
   18. BREADCRUMB AND NAVIGATION
========================================================= */

describe("ProductDetails - Navigation", () => {
  it("renders the Home breadcrumb", () => {
    renderProductDetails();

    expect(
      screen.getByRole("link", {
        name: "Home",
      })
    ).toHaveAttribute("href", "/");
  });

  it("renders the Laptops breadcrumb", () => {
    renderProductDetails();

    expect(
      screen.getByRole("link", {
        name: "Laptops",
      })
    ).toHaveAttribute("href", "/products");
  });

  it("renders the product name in the breadcrumb", () => {
    renderProductDetails();

    expect(
      screen.getByLabelText("Breadcrumb")
    ).toHaveTextContent("ASUS TUF Gaming F15");
  });

  it("renders the product details page without navigating away on initial load", () => {
    renderProductDetails();

    expect(
      screen.getByRole("heading", {
        name: "ASUS TUF Gaming F15",
      })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: "Checkout Page",
      })
    ).not.toBeInTheDocument();
  });

  it("renders the Browse All Laptops link for an invalid product", () => {
    renderProductDetails({ productId: 999 });

    expect(
      screen.getByRole("link", {
        name: /Browse All Laptops/i,
      })
    ).toHaveAttribute("href", "/products");
  });
});

/* =========================================================
   19. STORE CONTEXT
========================================================= */

describe("ProductDetails - Store Context", () => {
  it("renders when the store has an empty cart", () => {
    mocks.useStore.mockReturnValue({
      addToCart: mocks.addToCart,
      toggleWishlist: mocks.toggleWishlist,
      toggleCompare: mocks.toggleCompare,
      isWishlisted: mocks.isWishlisted,
      isCompared: mocks.isCompared,
      cart: [],
      wishlist: [],
      compare: [],
    });

    renderProductDetails();

    expect(
      screen.getByRole("heading", {
        name: "ASUS TUF Gaming F15",
      })
    ).toBeInTheDocument();
  });

  it("renders when the store contains existing cart items", () => {
    mocks.useStore.mockReturnValue({
      addToCart: mocks.addToCart,
      toggleWishlist: mocks.toggleWishlist,
      toggleCompare: mocks.toggleCompare,
      isWishlisted: mocks.isWishlisted,
      isCompared: mocks.isCompared,
      cart: [
        {
          ...secondProduct,
          quantity: 1,
        },
      ],
      wishlist: [],
      compare: [],
    });

    renderProductDetails();

    expect(
      screen.getByRole("heading", {
        name: "ASUS TUF Gaming F15",
      })
    ).toBeInTheDocument();
  });

  it("renders when optional store methods are missing", () => {
    mocks.useStore.mockReturnValue({
      cart: [],
      wishlist: [],
      compare: [],
    });

    renderProductDetails();

    expect(
      screen.getByRole("heading", {
        name: "ASUS TUF Gaming F15",
      })
    ).toBeInTheDocument();
  });
});

/* =========================================================
   20. PAGE SCROLL
========================================================= */

describe("ProductDetails - Page Scroll", () => {
  it("does not crash when the page is rendered", () => {
    expect(() => renderProductDetails()).not.toThrow();
  });

  it("uses the browser scroll function when the component loads", () => {
    renderProductDetails();

    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  });
});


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
  useLocation,
} from "react-router-dom";

import Products from "./Products";

// --------------------------------------------------
// Mocks
// --------------------------------------------------

const mocks = vi.hoisted(() => ({
  useProducts: vi.fn(),
  useStore: vi.fn(),
  setMessage: vi.fn(),
}));

vi.mock("../../hooks/useProducts", () => ({
  default: mocks.useProducts,
}));

vi.mock("../../context/StoreContext", () => ({
  useStore: mocks.useStore,
}));

vi.mock("../../components/ProductCard/ProductCard", () => ({
  default: ({ product }) => (
    <article
      data-testid="product-card"
      data-product-id={product.id}
    >
      <span>{product.name}</span>
      <span>{product.price}</span>
    </article>
  ),
}));

vi.mock("../../components/Loader/Loader", () => ({
  default: () => (
    <div data-testid="loader">
      Loading products...
    </div>
  ),
}));

// --------------------------------------------------
// Product Fixtures
// --------------------------------------------------

const products = [
  {
    id: 1,
    name: "ASUS TUF Gaming F15",
    brand: "ASUS",
    category: "Gaming",
    price: 75000,
    oldPrice: 90000,
    rating: 4.8,
    description: "Powerful gaming laptop",
    specs: {
      processor: "Intel Core i7",
      ram: "16GB",
    },
    features: ["RGB Keyboard", "Dedicated Graphics"],
  },
  {
    id: 2,
    name: "HP Pavilion 15",
    brand: "HP",
    category: "Student",
    price: 55000,
    oldPrice: 65000,
    rating: 4.5,
    description: "Laptop for students",
    specs: {
      processor: "Intel Core i5",
      ram: "8GB",
    },
    features: ["Lightweight", "Long Battery"],
  },
  {
    id: 3,
    name: "Dell Inspiron 15",
    brand: "Dell",
    category: "Business",
    price: 65000,
    oldPrice: 75000,
    rating: 4.2,
    description: "Professional business laptop",
    specs: {
      processor: "Intel Core i5",
      ram: "16GB",
    },
    features: ["Fingerprint Reader"],
  },
  {
    id: 4,
    name: "Apple MacBook Air M3",
    brand: "Apple",
    category: "MacBook",
    price: 110000,
    oldPrice: 120000,
    rating: 4.9,
    description: "Apple laptop for productivity",
    specs: {
      processor: "Apple M3",
      ram: "16GB",
    },
    features: ["Retina Display"],
  },
  {
    id: 5,
    name: "Lenovo Yoga Slim 7",
    brand: "Lenovo",
    category: "Ultrabook",
    price: 85000,
    oldPrice: 95000,
    rating: 4.6,
    description: "Thin and lightweight laptop",
    specs: {
      processor: "AMD Ryzen 7",
      ram: "16GB",
    },
    features: ["Touchscreen"],
  },
  {
    id: 6,
    name: "Acer Aspire 7",
    brand: "Acer",
    category: "Gaming",
    price: 45000,
    oldPrice: 60000,
    rating: 4.1,
    description: "Affordable gaming laptop",
    specs: {
      processor: "AMD Ryzen 5",
      ram: "8GB",
    },
    features: ["Dedicated Graphics"],
  },
  {
    id: 7,
    name: "MSI Katana 15",
    brand: "MSI",
    category: "Gaming Laptop",
    price: 95000,
    oldPrice: 115000,
    rating: 4.7,
    description: "High performance gaming machine",
    specs: {
      processor: "Intel Core i9",
      ram: "32GB",
    },
    features: ["RGB Keyboard"],
  },
  {
    id: 8,
    name: "Samsung Galaxy Book",
    brand: "Samsung",
    category: "Student",
    price: 70000,
    oldPrice: 80000,
    rating: 4.3,
    description: "Portable laptop for everyday work",
    specs: {
      processor: "Intel Core i7",
      ram: "16GB",
    },
    features: ["AMOLED Display"],
  },
];

// --------------------------------------------------
// Router Helper
// --------------------------------------------------

function LocationDisplay() {
  const location = useLocation();

  return (
    <div data-testid="current-search">
      {location.search}
    </div>
  );
}

function TestRoutes() {
  return (
    <>
      <Routes>
        <Route path="/products" element={<Products />} />
      </Routes>

      <LocationDisplay />
    </>
  );
}

// --------------------------------------------------
// Render Helpers
// --------------------------------------------------

function renderProducts({
  productList = products,
  initialEntries = ["/products"],
  message = "",
} = {}) {
  mocks.useProducts.mockReturnValue(productList);

  mocks.useStore.mockReturnValue({
    message,
    setMessage: mocks.setMessage,
  });

  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <TestRoutes />
    </MemoryRouter>
  );
}

async function renderProductsAndWait(options = {}) {
  const result = renderProducts(options);

  await waitFor(() => {
    expect(
      screen.queryByTestId("loader")
    ).not.toBeInTheDocument();
  });

  return result;
}

function getProductNames() {
  return screen
    .getAllByTestId("product-card")
    .map((card) => card.textContent);
}

// --------------------------------------------------
// Setup and Cleanup
// --------------------------------------------------

beforeEach(() => {
  vi.clearAllMocks();

  mocks.useProducts.mockReturnValue(products);
  mocks.setMessage.mockImplementation(() => {});

  mocks.useStore.mockReturnValue({
    message: "",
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

describe("Products - Basic Rendering", () => {
  it("renders the Products page", async () => {
    await renderProductsAndWait();

    expect(
      document.querySelector(".products-page")
    ).toBeInTheDocument();
  });

  it("renders the Home breadcrumb link", async () => {
    await renderProductsAndWait();

    expect(
      screen.getByRole("link", { name: "Home" })
    ).toHaveAttribute("href", "/");
  });

  it("renders the Laptops breadcrumb", async () => {
    await renderProductsAndWait();

    expect(
      screen.getByText("Laptops")
    ).toBeInTheDocument();
  });

  it("renders the main heading", async () => {
    await renderProductsAndWait();

    expect(
      screen.getByRole("heading", {
        name: "Find Your Perfect Laptop",
      })
    ).toBeInTheDocument();
  });

  it("renders the collection eyebrow text", async () => {
    await renderProductsAndWait();

    expect(
      screen.getByText("EXPLORE OUR COLLECTION")
    ).toBeInTheDocument();
  });

  it("renders the page description", async () => {
    await renderProductsAndWait();

    expect(
      screen.getByText(
        /Compare specifications, discover deals and choose/
      )
    ).toBeInTheDocument();
  });

  it("displays the correct product count", async () => {
    await renderProductsAndWait();

    expect(
      screen.getByText("8 Products")
    ).toBeInTheDocument();
  });

  it("renders the filter sidebar", async () => {
    await renderProductsAndWait();

    expect(
      screen.getByRole("heading", {
        name: "Filters",
      })
    ).toBeInTheDocument();
  });

  it("renders the product search input", async () => {
    await renderProductsAndWait();

    expect(
      screen.getByRole("searchbox", {
        name: "Search laptops or brands",
      })
    ).toBeInTheDocument();
  });

  it("renders the sorting dropdown", async () => {
    await renderProductsAndWait();

    expect(
      screen.getByRole("combobox", {
        name: "Sort products",
      })
    ).toBeInTheDocument();
  });
});

// --------------------------------------------------
// 2. Loading
// --------------------------------------------------

describe("Products - Loading", () => {
  it("displays the loader initially", () => {
    renderProducts();

    expect(
      screen.getByTestId("loader")
    ).toBeInTheDocument();
  });

  it("hides the loader after the loading delay", async () => {
    await renderProductsAndWait();

    expect(
      screen.queryByTestId("loader")
    ).not.toBeInTheDocument();
  });

  it("displays products after loading completes", async () => {
    await renderProductsAndWait();

    expect(
      screen.getAllByTestId("product-card")
    ).toHaveLength(6);
  });
});

// --------------------------------------------------
// 3. Product Rendering
// --------------------------------------------------

describe("Products - Product Rendering", () => {
  it("renders the first six products on the first page", async () => {
    await renderProductsAndWait();

    expect(
      screen.getAllByTestId("product-card")
    ).toHaveLength(6);
  });

  it("renders the correct first product", async () => {
    await renderProductsAndWait();

    expect(
      screen.getByText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();
  });

  it("does not render products from the next page initially", async () => {
    await renderProductsAndWait();

    expect(
      screen.queryByText("MSI Katana 15")
    ).not.toBeInTheDocument();
  });

  it("renders the correct products on the second page", async () => {
    await renderProductsAndWait();

    fireEvent.click(
      screen.getByRole("button", { name: "2" })
    );

    expect(
      screen.getByText("MSI Katana 15")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Samsung Galaxy Book")
    ).toBeInTheDocument();
  });

  it("renders ProductCard for every visible product", async () => {
    await renderProductsAndWait();

    expect(
      screen.getAllByTestId("product-card")
    ).toHaveLength(6);
  });
});

// --------------------------------------------------
// 4. Search
// --------------------------------------------------

describe("Products - Search", () => {
  it("filters products by product name", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search laptops or brands",
      }),
      {
        target: { value: "ASUS" },
      }
    );

    expect(
      screen.getByText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("HP Pavilion 15")
    ).not.toBeInTheDocument();
  });

  it("searches without case sensitivity", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search laptops or brands",
      }),
      {
        target: { value: "asus" },
      }
    );

    expect(
      screen.getByText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();
  });

  it("searches by brand", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search laptops or brands",
      }),
      {
        target: { value: "Lenovo" },
      }
    );

    expect(
      screen.getByText("Lenovo Yoga Slim 7")
    ).toBeInTheDocument();
  });

  it("searches by category", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search laptops or brands",
      }),
      {
        target: { value: "Business" },
      }
    );

    expect(
      screen.getByText("Dell Inspiron 15")
    ).toBeInTheDocument();
  });

  it("searches by description", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search laptops or brands",
      }),
      {
        target: { value: "professional business" },
      }
    );

    expect(
      screen.getByText("Dell Inspiron 15")
    ).toBeInTheDocument();
  });

  it("searches by specifications", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search laptops or brands",
      }),
      {
        target: { value: "Intel Core i9" },
      }
    );

    expect(
      screen.getByText("MSI Katana 15")
    ).toBeInTheDocument();
  });

  it("searches by product features", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search laptops or brands",
      }),
      {
        target: { value: "AMOLED Display" },
      }
    );

    expect(
      screen.getByText("Samsung Galaxy Book")
    ).toBeInTheDocument();
  });

  it("displays no results for an unmatched search", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search laptops or brands",
      }),
      {
        target: { value: "NonExistingLaptop" },
      }
    );

    expect(
      screen.getByRole("heading", {
        name: "No Products Found",
      })
    ).toBeInTheDocument();
  });

  it("displays the clear search button when search has a value", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search laptops or brands",
      }),
      {
        target: { value: "ASUS" },
      }
    );

    expect(
      screen.getByRole("button", {
        name: "Clear search",
      })
    ).toBeInTheDocument();
  });

  it("clears the search when clear search is clicked", async () => {
    await renderProductsAndWait();

    const searchInput = screen.getByRole("searchbox", {
      name: "Search laptops or brands",
    });

    fireEvent.change(searchInput, {
      target: { value: "ASUS" },
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: "Clear search",
      })
    );

    expect(searchInput).toHaveValue("");

    expect(
      screen.getAllByTestId("product-card")
    ).toHaveLength(6);
  });
});

// --------------------------------------------------
// 5. Category Filters
// --------------------------------------------------

describe("Products - Category Filters", () => {
  it("renders all category filters", async () => {
    await renderProductsAndWait();

    [
      "All Laptops",
      "Gaming Laptops",
      "Student Laptops",
      "Business Laptops",
      "MacBook Laptops",
      "Ultrabook Laptops",
    ].forEach((category) => {
      expect(
        screen.getByRole("button", {
          name: new RegExp(category),
        })
      ).toBeInTheDocument();
    });
  });

  it("filters Gaming laptops", async () => {
    await renderProductsAndWait();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Gaming Laptops/,
      })
    );

    expect(
      screen.getByText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Acer Aspire 7")
    ).toBeInTheDocument();

    expect(
      screen.getByText("MSI Katana 15")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("HP Pavilion 15")
    ).not.toBeInTheDocument();
  });

  it("filters Student laptops", async () => {
    await renderProductsAndWait();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Student Laptops/,
      })
    );

    expect(
      screen.getByText("HP Pavilion 15")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Samsung Galaxy Book")
    ).toBeInTheDocument();
  });

  it("filters Business laptops", async () => {
    await renderProductsAndWait();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Business Laptops/,
      })
    );

    expect(
      screen.getByText("Dell Inspiron 15")
    ).toBeInTheDocument();
  });

  it("filters MacBook laptops", async () => {
    await renderProductsAndWait();

    fireEvent.click(
      screen.getByRole("button", {
        name: /MacBook Laptops/,
      })
    );

    expect(
      screen.getByText("Apple MacBook Air M3")
    ).toBeInTheDocument();
  });

  it("filters Ultrabook laptops", async () => {
    await renderProductsAndWait();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Ultrabook Laptops/,
      })
    );

    expect(
      screen.getByText("Lenovo Yoga Slim 7")
    ).toBeInTheDocument();
  });

  it("returns all products when All Laptops is selected", async () => {
    await renderProductsAndWait();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Gaming Laptops/,
      })
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /All Laptops/,
      })
    );

    expect(
      screen.getByText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();

    expect(
      screen.getByText("HP Pavilion 15")
    ).toBeInTheDocument();
  });

  it("handles categories with Laptop suffix", async () => {
    await renderProductsAndWait();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Gaming Laptops/,
      })
    );

    expect(
      screen.getByText("MSI Katana 15")
    ).toBeInTheDocument();
  });
});

// --------------------------------------------------
// 6. Brand Filters
// --------------------------------------------------

describe("Products - Brand Filters", () => {
  it("renders available brands dynamically", async () => {
    await renderProductsAndWait();

    [
      "ASUS",
      "HP",
      "Dell",
      "Apple",
      "Lenovo",
      "Acer",
      "MSI",
      "Samsung",
    ].forEach((brand) => {
      expect(
        screen.getByLabelText(brand)
      ).toBeInTheDocument();
    });
  });

  it("filters products by ASUS brand", async () => {
    await renderProductsAndWait();

    fireEvent.click(
      screen.getByLabelText("ASUS")
    );

    expect(
      screen.getByText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("HP Pavilion 15")
    ).not.toBeInTheDocument();
  });

  it("filters products by HP brand", async () => {
    await renderProductsAndWait();

    fireEvent.click(
      screen.getByLabelText("HP")
    );

    expect(
      screen.getByText("HP Pavilion 15")
    ).toBeInTheDocument();
  });

  it("returns all brands when All Brands is selected", async () => {
    await renderProductsAndWait();

    fireEvent.click(screen.getByLabelText("ASUS"));

    fireEvent.click(
      screen.getByLabelText("All Brands")
    );

    expect(
      screen.getByText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();

    expect(
      screen.getByText("HP Pavilion 15")
    ).toBeInTheDocument();
  });
});

// --------------------------------------------------
// 7. Rating Filters
// --------------------------------------------------

describe("Products - Rating Filters", () => {
  it("renders the rating filter", async () => {
    await renderProductsAndWait();

    expect(
      screen.getByRole("combobox", {
        name: "Filter by minimum rating",
      })
    ).toBeInTheDocument();
  });

  it("filters products with rating 4 and above", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Filter by minimum rating",
      }),
      {
        target: { value: "4" },
      }
    );

    expect(
      screen.getByText("Showing 8 results")
    ).toBeInTheDocument();

    // Eight products match, but only six are shown per page.
    expect(
      screen.getAllByTestId("product-card")
    ).toHaveLength(6);

    fireEvent.click(
      screen.getByRole("button", { name: "Next" })
    );

    expect(
      screen.getAllByTestId("product-card")
    ).toHaveLength(2);
  });

  it("filters products with rating 4.5 and above", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Filter by minimum rating",
      }),
      {
        target: { value: "4.5" },
      }
    );

    expect(
      screen.getAllByTestId("product-card").length
    ).toBe(5);
  });

  it("filters products with rating 4.8 and above", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Filter by minimum rating",
      }),
      {
        target: { value: "4.8" },
      }
    );

    expect(
      getProductNames()
    ).toHaveLength(2);

    expect(
      screen.getByText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Apple MacBook Air M3")
    ).toBeInTheDocument();
  });

  it("returns all ratings when All Ratings is selected", async () => {
    await renderProductsAndWait();

    const ratingSelect = screen.getByRole("combobox", {
      name: "Filter by minimum rating",
    });

    fireEvent.change(ratingSelect, {
      target: { value: "4.8" },
    });

    fireEvent.change(ratingSelect, {
      target: { value: "all" },
    });

    expect(
      screen.getAllByTestId("product-card")
    ).toHaveLength(6);
  });
});

// --------------------------------------------------
// 8. Sorting
// --------------------------------------------------

describe("Products - Sorting", () => {
  it("sorts products by price from low to high", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Sort products",
      }),
      {
        target: { value: "low" },
      }
    );

    expect(getProductNames()[0]).toContain(
      "Acer Aspire 7"
    );
  });

  it("sorts products by price from high to low", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Sort products",
      }),
      {
        target: { value: "high" },
      }
    );

    expect(getProductNames()[0]).toContain(
      "Apple MacBook Air M3"
    );
  });

  it("sorts products by highest rating", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Sort products",
      }),
      {
        target: { value: "rating" },
      }
    );

    expect(getProductNames()[0]).toContain(
      "Apple MacBook Air M3"
    );
  });

  it("sorts products by best deals", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Sort products",
      }),
      {
        target: { value: "deals" },
      }
    );

    // MSI has the highest discount: ₹20,000.
    expect(getProductNames()[0]).toContain(
      "MSI Katana 15"
    );
  });

  it("supports the recommended sorting option", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Sort products",
      }),
      {
        target: { value: "default" },
      }
    );

    expect(getProductNames()[0]).toContain(
      "ASUS TUF Gaming F15"
    );
  });
});

// --------------------------------------------------
// 9. Price Range
// --------------------------------------------------

describe("Products - Price Range", () => {
  it("renders the minimum price slider", async () => {
    await renderProductsAndWait();

    expect(
      screen.getByLabelText("Minimum price")
    ).toBeInTheDocument();
  });

  it("renders the maximum price slider", async () => {
    await renderProductsAndWait();

    expect(
      screen.getByLabelText("Maximum price")
    ).toBeInTheDocument();
  });

  it("displays the initial minimum and maximum prices", async () => {
    await renderProductsAndWait();

    expect(
      screen.getByText("₹45,000")
    ).toBeInTheDocument();

    expect(
      screen.getByText("₹1,10,000")
    ).toBeInTheDocument();
  });

  it("filters products using the minimum price slider", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByLabelText("Minimum price"),
      {
        target: { value: "75000" },
      }
    );

    expect(
      screen.queryByText("Acer Aspire 7")
    ).not.toBeInTheDocument();

    expect(
      screen.getByText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();
  });

  it("filters products using the maximum price slider", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByLabelText("Maximum price"),
      {
        target: { value: "65000" },
      }
    );

    expect(
      screen.getByText("Acer Aspire 7")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Apple MacBook Air M3")
    ).not.toBeInTheDocument();
  });

  it("resets the price range", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByLabelText("Minimum price"),
      {
        target: { value: "75000" },
      }
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Reset price range",
      })
    );

    expect(
      screen.getAllByTestId("product-card")
    ).toHaveLength(6);
  });

  it("keeps the minimum price below the maximum price", async () => {
    await renderProductsAndWait({
      initialEntries: [
        "/products?minPrice=100000&maxPrice=105000",
      ],
    });

    fireEvent.change(
      screen.getByLabelText("Minimum price"),
      {
        target: { value: "110000" },
      }
    );

    expect(
      screen.getByLabelText("Minimum price")
    ).toHaveValue("105000");

    expect(
      screen.getByLabelText("Maximum price")
    ).toHaveValue("110000");
  });

  it("keeps the maximum price above the minimum price", async () => {
    await renderProductsAndWait({
      initialEntries: [
        "/products?minPrice=50000&maxPrice=60000",
      ],
    });

    fireEvent.change(
      screen.getByLabelText("Maximum price"),
      {
        target: { value: "45000" },
      }
    );

    expect(
      screen.getByLabelText("Minimum price")
    ).toHaveValue("45000");

    expect(
      screen.getByLabelText("Maximum price")
    ).toHaveValue("50000");
  });
});

// --------------------------------------------------
// 10. Pagination
// --------------------------------------------------

describe("Products - Pagination", () => {
  it("renders pagination when multiple pages exist", async () => {
    await renderProductsAndWait();

    expect(
      screen.getByRole("button", { name: "Next" })
    ).toBeInTheDocument();
  });

  it("does not render pagination for a single page", async () => {
    await renderProductsAndWait({
      productList: products.slice(0, 3),
    });

    expect(
      screen.queryByRole("button", { name: "Next" })
    ).not.toBeInTheDocument();
  });

  it("disables Previous on the first page", async () => {
    await renderProductsAndWait();

    expect(
      screen.getByRole("button", { name: /Previous/ })
    ).toBeDisabled();
  });

  it("enables Previous after moving to the second page", async () => {
    await renderProductsAndWait();

    fireEvent.click(
      screen.getByRole("button", { name: "Next" })
    );

    expect(
      screen.getByRole("button", { name: /Previous/ })
    ).toBeEnabled();
  });

  it("moves to the next page", async () => {
    await renderProductsAndWait();

    fireEvent.click(
      screen.getByRole("button", { name: "Next" })
    );

    expect(
      screen.getByText("MSI Katana 15")
    ).toBeInTheDocument();
  });

  it("moves to the previous page", async () => {
    await renderProductsAndWait();

    fireEvent.click(
      screen.getByRole("button", { name: "Next" })
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Previous/ })
    );

    expect(
      screen.getByText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();
  });

  it("disables Next on the last page", async () => {
    await renderProductsAndWait();

    fireEvent.click(
      screen.getByRole("button", { name: "Next" })
    );

    expect(
      screen.getByRole("button", { name: "Next" })
    ).toBeDisabled();
  });

  it("resets pagination after changing the search filter", async () => {
    await renderProductsAndWait();

    fireEvent.click(
      screen.getByRole("button", { name: "Next" })
    );

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search laptops or brands",
      }),
      {
        target: { value: "ASUS" },
      }
    );

    expect(
      screen.getByText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();
  });
});

// --------------------------------------------------
// 11. URL Synchronization
// --------------------------------------------------

describe("Products - URL Synchronization", () => {
  it("initializes search from URL parameters", async () => {
    await renderProductsAndWait({
      initialEntries: ["/products?search=ASUS"],
    });

    expect(
      screen.getByRole("searchbox", {
        name: "Search laptops or brands",
      })
    ).toHaveValue("ASUS");

    expect(
      screen.getByText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();
  });

  it("initializes category from URL parameters", async () => {
    await renderProductsAndWait({
      initialEntries: ["/products?category=Gaming"],
    });

    expect(
      screen.getByText("ASUS TUF Gaming F15")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("HP Pavilion 15")
    ).not.toBeInTheDocument();
  });

  it("initializes sorting from URL parameters", async () => {
    await renderProductsAndWait({
      initialEntries: ["/products?sort=low"],
    });

    expect(
      screen.getByRole("combobox", {
        name: "Sort products",
      })
    ).toHaveValue("low");

    expect(getProductNames()[0]).toContain(
      "Acer Aspire 7"
    );
  });

  it("initializes brand from URL parameters", async () => {
    await renderProductsAndWait({
      initialEntries: ["/products?brand=HP"],
    });

    expect(
      screen.getByText("HP Pavilion 15")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("ASUS TUF Gaming F15")
    ).not.toBeInTheDocument();
  });

  it("initializes rating from URL parameters", async () => {
    await renderProductsAndWait({
      initialEntries: ["/products?rating=4.8"],
    });

    expect(
      screen.getByRole("combobox", {
        name: "Filter by minimum rating",
      })
    ).toHaveValue("4.8");

    expect(
      screen.getByText("Apple MacBook Air M3")
    ).toBeInTheDocument();
  });

  it("updates URL when search changes", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search laptops or brands",
      }),
      {
        target: { value: "ASUS" },
      }
    );

    await waitFor(() => {
      expect(
        screen.getByTestId("current-search")
      ).toHaveTextContent("search=ASUS");
    });
  });

  it("updates URL when category changes", async () => {
    await renderProductsAndWait();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Gaming Laptops/,
      })
    );

    await waitFor(() => {
      expect(
        screen.getByTestId("current-search")
      ).toHaveTextContent("category=Gaming");
    });
  });

  it("updates URL when sorting changes", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("combobox", {
        name: "Sort products",
      }),
      {
        target: { value: "low" },
      }
    );

    await waitFor(() => {
      expect(
        screen.getByTestId("current-search")
      ).toHaveTextContent("sort=low");
    });
  });

  it("removes default filters from URL", async () => {
    await renderProductsAndWait({
      initialEntries: [
        "/products?category=Gaming&sort=low",
      ],
    });

    fireEvent.click(
      screen.getByRole("button", {
        name: /All Laptops/,
      })
    );

    await waitFor(() => {
      expect(
        screen.getByTestId("current-search")
      ).not.toHaveTextContent("category=Gaming");
    });
  });
});

// --------------------------------------------------
// 12. Clear Filters
// --------------------------------------------------

describe("Products - Clear Filters", () => {
  it("displays Reset when filters are active", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search laptops or brands",
      }),
      {
        target: { value: "ASUS" },
      }
    );

    expect(
      screen.getByRole("button", {
        name: "Reset",
      })
    ).toBeInTheDocument();
  });

  it("clears all selected filters", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search laptops or brands",
      }),
      {
        target: { value: "ASUS" },
      }
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Reset",
      })
    );

    expect(
      screen.getByRole("searchbox", {
        name: "Search laptops or brands",
      })
    ).toHaveValue("");

    expect(
      screen.getAllByTestId("product-card")
    ).toHaveLength(6);
  });

  it("clears URL parameters when filters are reset", async () => {
    await renderProductsAndWait();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Gaming Laptops/,
      })
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Reset",
      })
    );

    await waitFor(() => {
      expect(
        screen.getByTestId("current-search")
      ).toHaveTextContent("");
    });
  });

  it("displays Clear Filters in the empty state", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search laptops or brands",
      }),
      {
        target: { value: "Unknown Laptop" },
      }
    );

    expect(
      screen.getByRole("button", {
        name: "Clear Filters",
      })
    ).toBeInTheDocument();
  });

  it("clears filters from the empty state", async () => {
    await renderProductsAndWait();

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search laptops or brands",
      }),
      {
        target: { value: "Unknown Laptop" },
      }
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Clear Filters",
      })
    );

    expect(
      screen.getAllByTestId("product-card")
    ).toHaveLength(6);
  });
});

// --------------------------------------------------
// 13. Empty Products
// --------------------------------------------------

describe("Products - Empty Products", () => {
  it("displays the empty state when there are no products", async () => {
    await renderProductsAndWait({
      productList: [],
    });

    expect(
      screen.getByRole("heading", {
        name: "No Products Found",
      })
    ).toBeInTheDocument();
  });

  it("does not render product cards when the catalogue is empty", async () => {
    await renderProductsAndWait({
      productList: [],
    });

    expect(
      screen.queryByTestId("product-card")
    ).not.toBeInTheDocument();
  });

  it("displays zero products when the catalogue is empty", async () => {
    await renderProductsAndWait({
      productList: [],
    });

    expect(
      screen.getByText("0 Products")
    ).toBeInTheDocument();
  });
});

// --------------------------------------------------
// 14. Store Notification
// --------------------------------------------------

describe("Products - Store Notification", () => {
  it("displays the store message", async () => {
    await renderProductsAndWait({
      message: "Laptop added to cart successfully",
    });

    expect(
      screen.getByText("Laptop added to cart successfully")
    ).toBeInTheDocument();
  });

  it("renders the notification icon", async () => {
    await renderProductsAndWait({
      message: "Laptop added to cart successfully",
    });

    expect(
      document.querySelector(
        ".products-toast .bi-check-circle-fill"
      )
    ).toBeInTheDocument();
  });

  it("does not display a notification when the message is empty", async () => {
    await renderProductsAndWait({
      message: "",
    });

    expect(
      document.querySelector(".products-toast")
    ).not.toBeInTheDocument();
  });

  it("clears the notification after 2.5 seconds", async () => {
    vi.useFakeTimers();

    const { unmount } = renderProducts({
      message: "Laptop added to cart successfully",
    });

    expect(
      screen.getByText("Laptop added to cart successfully")
    ).toBeInTheDocument();

    vi.advanceTimersByTime(2500);

    expect(mocks.setMessage).toHaveBeenCalledWith("");

    unmount();

    vi.useRealTimers();
  });
});

// --------------------------------------------------
// 15. Missing and Optional Product Data
// --------------------------------------------------

describe("Products - Optional Product Data", () => {
  it("handles products without a brand", async () => {
    const customProducts = [
      {
        id: 20,
        name: "Generic Laptop",
        category: "Student",
        price: 50000,
        rating: 4.5,
      },
    ];

    await renderProductsAndWait({
      productList: customProducts,
    });

    expect(
      screen.getByText("Generic Laptop")
    ).toBeInTheDocument();
  });

  it("handles products without specifications", async () => {
    const customProducts = [
      {
        id: 21,
        name: "Laptop Without Specs",
        brand: "Generic",
        category: "Student",
        price: 50000,
        rating: 4.5,
      },
    ];

    await renderProductsAndWait({
      productList: customProducts,
    });

    expect(
      screen.getByText("Laptop Without Specs")
    ).toBeInTheDocument();
  });

  it("handles products with features stored as a string", async () => {
    const customProducts = [
      {
        id: 22,
        name: "Laptop With String Features",
        brand: "Generic",
        category: "Student",
        price: 50000,
        rating: 4.5,
        features: "Backlit Keyboard",
      },
    ];

    await renderProductsAndWait({
      productList: customProducts,
    });

    fireEvent.change(
      screen.getByRole("searchbox", {
        name: "Search laptops or brands",
      }),
      {
        target: { value: "Backlit Keyboard" },
      }
    );

    expect(
      screen.getByText("Laptop With String Features")
    ).toBeInTheDocument();
  });

  it("excludes products with no valid prices", async () => {
    const customProducts = [
      {
        id: 23,
        name: "Laptop Without Valid Price",
        brand: "Generic",
        category: "Student",
        price: "invalid",
        rating: 4.5,
      },
    ];

    await renderProductsAndWait({
      productList: customProducts,
    });

    expect(
      screen.queryByText("Laptop Without Valid Price")
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        name: "No Products Found",
      })
    ).toBeInTheDocument();
  });
});

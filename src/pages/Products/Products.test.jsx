
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  act,
  cleanup,
} from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter, useLocation } from "react-router-dom";

import Products from "./Products";

const mockStore = vi.hoisted(() => ({
  message: "",
  setMessage: vi.fn(),
}));

vi.mock("../../context/StoreContext", () => ({
  useStore: () => ({
    message: mockStore.message,
    setMessage: mockStore.setMessage,
  }),
}));

vi.mock("../../components/Loader/Loader", () => ({
  default: () => <div data-testid="loader">Loading...</div>,
}));

vi.mock("../../components/ProductCard/ProductCard", () => ({
  default: ({ product }) => (
    <article data-testid="product-card">
      <h3>{product.name}</h3>
      <span>{product.price}</span>
    </article>
  ),
}));

vi.mock("../../data/products", () => ({
  default: [
    {
      id: 1,
      name: "ASUS Gaming Laptop",
      brand: "ASUS",
      category: "Gaming",
      price: 50000,
      oldPrice: 60000,
      rating: 4.5,
    },
    {
      id: 2,
      name: "HP Pavilion Laptop",
      brand: "HP",
      category: "Student",
      price: 40000,
      oldPrice: 45000,
      rating: 4.2,
    },
    {
      id: 3,
      name: "Dell Inspiron Laptop",
      brand: "Dell",
      category: "Business",
      price: 60000,
      oldPrice: 70000,
      rating: 4.8,
    },
    {
      id: 4,
      name: "Lenovo ThinkPad",
      brand: "Lenovo",
      category: "Business",
      price: 55000,
      oldPrice: 65000,
      rating: 4.6,
    },
    {
      id: 5,
      name: "Apple MacBook Air",
      brand: "Apple",
      category: "MacBook",
      price: 90000,
      oldPrice: 100000,
      rating: 4.9,
    },
    {
      id: 6,
      name: "Acer Aspire Laptop",
      brand: "Acer",
      category: "Student",
      price: 35000,
      oldPrice: 40000,
      rating: 4.1,
    },
    {
      id: 7,
      name: "MSI Gaming Laptop",
      brand: "MSI",
      category: "Gaming",
      price: 80000,
      oldPrice: 95000,
      rating: 4.7,
    },
    {
      id: 8,
      name: "Apple MacBook Pro",
      brand: "Apple",
      category: "MacBook",
      price: 150000,
      oldPrice: 160000,
      rating: 5,
    },
  ],
}));

function LocationDisplay() {
  const location = useLocation();

  return (
    <div data-testid="current-url">
      {location.pathname}
      {location.search}
    </div>
  );
}

function renderProducts(initialEntry = "/products") {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Products />
      <LocationDisplay />
    </MemoryRouter>
  );
}

async function finishLoading() {
  await act(async () => {
    vi.advanceTimersByTime(500);
  });
}

describe("Products Component Tests", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockStore.message = "";
    mockStore.setMessage.mockClear();
  });

  afterEach(() => {
    cleanup();
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  // Rendering tests

  it("should render Products component successfully", () => {
    renderProducts();
    expect(
      screen.getByRole("heading", { name: "Find Your Perfect Laptop" })
    ).toBeInTheDocument();
  });

  it("should display the breadcrumb navigation", () => {
    renderProducts();
    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(screen.getByText("Laptops")).toBeInTheDocument();
  });

  it("should display the products heading", () => {
    renderProducts();
    expect(
      screen.getByText("Find Your Perfect Laptop")
    ).toBeInTheDocument();
  });

  it("should display the product description", () => {
    renderProducts();
    expect(
      screen.getByText(
        "Compare specifications, discover deals and choose your laptop."
      )
    ).toBeInTheDocument();
  });

  it("should display the total product count", () => {
    renderProducts();
    expect(screen.getByText("8 Products")).toBeInTheDocument();
  });

  it("should render the products page container", () => {
    const { container } = renderProducts();
    expect(container.querySelector(".products-page")).toBeInTheDocument();
  });

  it("should render the products sidebar", () => {
    const { container } = renderProducts();
    expect(container.querySelector(".products-sidebar")).toBeInTheDocument();
  });

  it("should render the products main section", () => {
    const { container } = renderProducts();
    expect(container.querySelector(".products-main")).toBeInTheDocument();
  });

  // Loading tests

  it("should display the loader initially", () => {
    renderProducts();
    expect(screen.getByTestId("loader")).toBeInTheDocument();
  });

  it("should hide the loader after 500 milliseconds", async () => {
    renderProducts();

    await finishLoading();

    expect(screen.queryByTestId("loader")).not.toBeInTheDocument();
  });

  // Product display tests

  it("should display products after loading", async () => {
    renderProducts();

    await finishLoading();

    expect(screen.getAllByTestId("product-card")).toHaveLength(6);
  });

  it("should display the first product", async () => {
    renderProducts();

    await finishLoading();

    expect(screen.getByText("ASUS Gaming Laptop")).toBeInTheDocument();
  });

  it("should display the search input", () => {
    renderProducts();

    expect(
      screen.getByPlaceholderText("Search laptops or brands...")
    ).toBeInTheDocument();
  });

  // Category filter tests

  it("should display all category buttons", () => {
    renderProducts();

    expect(screen.getByRole("button", { name: /All Laptops/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Gaming Laptops/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Student Laptops/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Business Laptops/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /MacBook Laptops/ })).toBeInTheDocument();
  });

  it("should filter products by Gaming category", async () => {
    renderProducts();

    await finishLoading();

    fireEvent.click(screen.getByRole("button", { name: /Gaming Laptops/ }));

    expect(screen.getByText("ASUS Gaming Laptop")).toBeInTheDocument();
    expect(screen.queryByText("HP Pavilion Laptop")).not.toBeInTheDocument();
    expect(screen.getByText("2 Products")).toBeInTheDocument();
  });

  it("should filter products by Student category", async () => {
    renderProducts();

    await finishLoading();

    fireEvent.click(screen.getByRole("button", { name: /Student Laptops/ }));

    expect(screen.getByText("HP Pavilion Laptop")).toBeInTheDocument();
    expect(screen.getByText("Acer Aspire Laptop")).toBeInTheDocument();
    expect(screen.getByText("2 Products")).toBeInTheDocument();
  });

  it("should filter products by Business category", async () => {
    renderProducts();

    await finishLoading();

    fireEvent.click(screen.getByRole("button", { name: /Business Laptops/ }));

    expect(screen.getByText("Dell Inspiron Laptop")).toBeInTheDocument();
    expect(screen.getByText("Lenovo ThinkPad")).toBeInTheDocument();
    expect(screen.getByText("2 Products")).toBeInTheDocument();
  });

  it("should filter products by MacBook category", async () => {
    renderProducts();

    await finishLoading();

    fireEvent.click(screen.getByRole("button", { name: /MacBook Laptops/ }));

    expect(screen.getByText("Apple MacBook Air")).toBeInTheDocument();
    expect(screen.getByText("Apple MacBook Pro")).toBeInTheDocument();
  });

  // Search tests

  it("should filter products by product name", async () => {
    renderProducts();

    await finishLoading();

    fireEvent.change(
      screen.getByPlaceholderText("Search laptops or brands..."),
      { target: { value: "ASUS" } }
    );

    expect(screen.getByText("ASUS Gaming Laptop")).toBeInTheDocument();
    expect(screen.getByText("1 Products")).toBeInTheDocument();
  });

  it("should filter products by brand name", async () => {
    renderProducts();

    await finishLoading();

    fireEvent.change(
      screen.getByPlaceholderText("Search laptops or brands..."),
      { target: { value: "Apple" } }
    );

    expect(screen.getByText("Apple MacBook Air")).toBeInTheDocument();
    expect(screen.getByText("Apple MacBook Pro")).toBeInTheDocument();
  });

  it("should display no products for an unmatched search", async () => {
    renderProducts();

    await finishLoading();

    fireEvent.change(
      screen.getByPlaceholderText("Search laptops or brands..."),
      { target: { value: "UnknownLaptop" } }
    );

    expect(screen.getByText("No Products Found")).toBeInTheDocument();
  });

  it("should search without case sensitivity", async () => {
    renderProducts();

    await finishLoading();

    fireEvent.change(
      screen.getByPlaceholderText("Search laptops or brands..."),
      { target: { value: "asus" } }
    );

    expect(screen.getByText("ASUS Gaming Laptop")).toBeInTheDocument();
  });

  // Sorting tests

  it("should display the sorting dropdown", () => {
    renderProducts();

    expect(
      screen.getByRole("combobox", { name: "Sort products" })
    ).toBeInTheDocument();
  });

  it("should sort products by price from low to high", async () => {
    renderProducts();

    await finishLoading();

    fireEvent.change(screen.getByRole("combobox", { name: "Sort products" }), {
      target: { value: "low" },
    });

    const cards = screen.getAllByTestId("product-card");

    expect(cards[0]).toHaveTextContent("Acer Aspire Laptop");
  });

  it("should sort products by price from high to low", async () => {
    renderProducts();

    await finishLoading();

    fireEvent.change(screen.getByRole("combobox", { name: "Sort products" }), {
      target: { value: "high" },
    });

    const cards = screen.getAllByTestId("product-card");

    expect(cards[0]).toHaveTextContent("Apple MacBook Pro");
  });

  it("should sort products by highest rating", async () => {
    renderProducts();

    await finishLoading();

    fireEvent.change(screen.getByRole("combobox", { name: "Sort products" }), {
      target: { value: "rating" },
    });

    const cards = screen.getAllByTestId("product-card");

    expect(cards[0]).toHaveTextContent("Apple MacBook Pro");
  });

  it("should sort products by best deals", async () => {
    renderProducts();

    await finishLoading();

    fireEvent.change(screen.getByRole("combobox", { name: "Sort products" }), {
      target: { value: "deals" },
    });

    const cards = screen.getAllByTestId("product-card");

    expect(cards[0]).toHaveTextContent("MSI Gaming Laptop");
  });

  // Pagination tests

  it("should display pagination when more than six products exist", async () => {
    renderProducts();

    await finishLoading();

    expect(screen.getByRole("button", { name: "2" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Next/ })).toBeInTheDocument();
  });

  it("should navigate to the next product page", async () => {
    renderProducts();

    await finishLoading();

    fireEvent.click(screen.getByRole("button", { name: /Next/ }));

    expect(screen.getByText("MSI Gaming Laptop")).toBeInTheDocument();
    expect(screen.getByText("Apple MacBook Pro")).toBeInTheDocument();
    expect(screen.queryByText("ASUS Gaming Laptop")).not.toBeInTheDocument();
  });

  it("should navigate back to the previous product page", async () => {
    renderProducts();

    await finishLoading();

    fireEvent.click(screen.getByRole("button", { name: /Next/ }));
    fireEvent.click(screen.getByRole("button", { name: /Previous/ }));

    expect(screen.getByText("ASUS Gaming Laptop")).toBeInTheDocument();
  });

  it("should disable the Previous button on the first page", async () => {
    renderProducts();

    await finishLoading();

    expect(
      screen.getByRole("button", { name: /Previous/ })
    ).toBeDisabled();
  });

  // URL parameter tests

  it("should initialize the search from URL parameters", async () => {
    renderProducts("/products?search=ASUS");

    await finishLoading();

    expect(screen.getByText("ASUS Gaming Laptop")).toBeInTheDocument();
    expect(screen.getByText("1 Products")).toBeInTheDocument();
  });

  it("should initialize the category from URL parameters", async () => {
    renderProducts("/products?category=Gaming");

    await finishLoading();

    expect(screen.getByText("ASUS Gaming Laptop")).toBeInTheDocument();
    expect(screen.getByText("2 Products")).toBeInTheDocument();
  });

  it("should initialize sorting from URL parameters", async () => {
    renderProducts("/products?sort=low");

    await finishLoading();

    const cards = screen.getAllByTestId("product-card");

    expect(cards[0]).toHaveTextContent("Acer Aspire Laptop");
  });

  it("should update the URL when searching", async () => {
    renderProducts();

    await finishLoading();

    fireEvent.change(
      screen.getByPlaceholderText("Search laptops or brands..."),
      { target: { value: "ASUS" } }
    );

    expect(screen.getByTestId("current-url")).toHaveTextContent(
      "/products?search=ASUS"
    );
  });

  // Clear filters tests

  it("should display Clear all filters when filters are active", async () => {
    renderProducts();

    await finishLoading();

    fireEvent.click(screen.getByRole("button", { name: /Gaming Laptops/ }));

    expect(
      screen.getByRole("button", { name: /Clear all filters/ })
    ).toBeInTheDocument();
  });

  it("should clear all active filters", async () => {
    renderProducts("/products?search=ASUS&category=Gaming&sort=low");

    await finishLoading();

    fireEvent.click(screen.getByRole("button", { name: /Clear all filters/ }));

    expect(
      screen.getByPlaceholderText("Search laptops or brands...")
    ).toHaveValue("");

    expect(screen.getByText("8 Products")).toBeInTheDocument();
    expect(screen.getByTestId("current-url")).toHaveTextContent("/products");
  });

  it("should display Clear Filters in the empty state", async () => {
    renderProducts("/products?search=UnknownLaptop");

    await finishLoading();

    expect(
      screen.getByRole("button", { name: "Clear Filters" })
    ).toBeInTheDocument();
  });

  // Empty state tests

  it("should display the empty state message", async () => {
    renderProducts("/products?search=UnknownLaptop");

    await finishLoading();

    expect(screen.getByText("No Products Found")).toBeInTheDocument();
    expect(
      screen.getByText(/We couldn't find laptops matching your search/)
    ).toBeInTheDocument();
  });

  it("should clear filters from the empty state", async () => {
    renderProducts("/products?search=UnknownLaptop");

    await finishLoading();

    fireEvent.click(screen.getByRole("button", { name: "Clear Filters" }));

    expect(screen.getByText("8 Products")).toBeInTheDocument();
  });

  // Toast tests

  it("should display the store message toast when a message exists", async () => {
    mockStore.message = "Product added successfully";

    renderProducts();

    expect(
      screen.getByText("Product added successfully")
    ).toBeInTheDocument();
  });

  it("should clear the store message after 2500 milliseconds", async () => {
    mockStore.message = "Product added successfully";

    renderProducts();

    expect(
      screen.getByText("Product added successfully")
    ).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(2500);
    });

    expect(mockStore.setMessage).toHaveBeenCalledWith("");
  });
});
